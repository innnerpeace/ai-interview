/**
 * /api/interview —— AI 面試官 API
 *
 * 這支 API 是「無狀態」的：伺服器不記住任何對話。
 * 前端每次呼叫都把「職缺描述 + 題數 + 目前為止的完整對話」整包送過來，
 * 伺服器根據「應徵者已經回答了幾題」決定這次要做什麼：
 *   - 還沒答完 → 請 AI 出下一題（或針對上一題追問）
 *   - 已經答完 → 請 AI 給總評分、每題點評與參考解答
 */

// 引入 OpenAI 官方 SDK，用來呼叫 OpenAI 的 API
import OpenAI from "openai";

// ===== 常數設定 =====

// 前端沒傳題數（或傳了無效值）時，預設問 3 題
const DEFAULT_QUESTIONS = 3;
// 題數下限：至少 1 題
const MIN_QUESTIONS = 1;
// 題數上限：最多 10 題（避免對話太長、花太多 token）
const MAX_QUESTIONS = 10;
// 使用的模型：優先讀環境變數 OPENAI_MODEL，沒設定就用 gpt-4o-mini
// `??` 是「左邊是 null 或 undefined 時，才用右邊的值」
const MODEL = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

// ===== 型別定義 =====

// 一則對話訊息：role 是誰說的（面試官 / 應徵者），content 是內容
type ChatMessage = { role: "interviewer" | "candidate"; content: string };

// 單一題目的檢討結果（export 出去讓前端 page.tsx 也能用同一個型別）
export type QuestionReview = {
  question: string; // 面試官問的題目
  answer: string; // 應徵者的回答
  feedback: string; // AI 對這題回答的點評
  modelAnswer: string; // AI 示範的參考解答
};

// 面試結束後的完整評分結果
export type Evaluation = {
  score: number; // 總分 0–100
  summary: string; // 整體評語
  strengths: string[]; // 優點清單
  improvements: string[]; // 改進建議清單
  questions: QuestionReview[]; // 逐題解析
};

// ===== 建立 OpenAI 客戶端 =====
// API key 從環境變數讀取（Next.js 會自動載入 .env.local）
// 這段程式只在伺服器端執行，所以 key 不會外洩到瀏覽器
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ===== 工具函式 =====

/**
 * 產生「系統提示詞」（system prompt）
 * 用來設定 AI 的角色與規則：它是面試官、要面試哪個職缺、總共問幾題、輸出格式限制等。
 * 每次呼叫 OpenAI 都會放在最前面，讓 AI 每一輪都記得自己的身分。
 */
function systemPrompt(jobDescription: string, total: number) {
  return `你是一位專業、友善但嚴謹的面試官，正在用繁體中文面試一位應徵者。
職缺描述如下：
"""
${jobDescription}
"""
規則：
- 整場面試總共只問 ${total} 題。每次只問一題，題目要針對職缺需要的能力。
- 應徵者回答後，你可以針對回答追問（追問也算一題），或換一個新主題出題。
- 只輸出你要對應徵者說的話，不要加上「面試官：」之類的前綴，不要評分。`;
}

/**
 * 把我們自己的訊息格式，轉成 OpenAI 看得懂的格式
 *   interviewer（面試官，也就是 AI 自己說過的話） → "assistant"
 *   candidate（應徵者，也就是使用者說的話）       → "user"
 * `as const` 是讓 TypeScript 把型別鎖定成字面值 "assistant"/"user"，
 * 而不是一般的 string，才符合 OpenAI SDK 要求的型別。
 */
function toOpenAIMessages(messages: ChatMessage[]) {
  return messages.map((m) => ({
    role: m.role === "interviewer" ? ("assistant" as const) : ("user" as const),
    content: m.content,
  }));
}

/**
 * 把對話整理成 [題目, 回答] 配對
 * 對話順序一定是：面試官問 → 應徵者答 → 面試官問 → 應徵者答 …
 * 所以：
 *   - 遇到面試官的訊息 → 開一個新的配對，回答先留空
 *   - 遇到應徵者的訊息 → 填進「最後一個配對」的回答欄位
 * 例：[問1, 答1, 問2, 答2] → [{問1, 答1}, {問2, 答2}]
 */
function pairQuestions(messages: ChatMessage[]) {
  const pairs: { question: string; answer: string }[] = [];
  for (const m of messages) {
    if (m.role === "interviewer") pairs.push({ question: m.content, answer: "" });
    // pairs.length > 0 是保險：避免對話一開頭就是應徵者的話時出錯
    else if (pairs.length > 0) pairs[pairs.length - 1].answer = m.content;
  }
  return pairs;
}

// ===== API 主程式 =====

/**
 * 處理 POST /api/interview
 * 在 App Router 中，route.ts 匯出名為 POST 的函式，就代表處理 POST 請求。
 *
 * 前端送來的 body 格式：
 *   {
 *     jobDescription: string,     // 職缺描述
 *     totalQuestions: number,     // 總題數
 *     messages: ChatMessage[]     // 目前為止的對話紀錄
 *   }
 *
 * 回傳兩種結果之一：
 *   出題時： { done: false, question, questionNumber, totalQuestions }
 *   結束時： { done: true, evaluation }
 */
export async function POST(request: Request) {
  // --- 步驟 1：確認伺服器有設定 API key，沒有就直接回錯誤 ---
  if (!process.env.OPENAI_API_KEY) {
    return Response.json({ error: "伺服器未設定 OPENAI_API_KEY" }, { status: 500 });
  }

  // --- 步驟 2：解析請求內容（JSON） ---
  // 先把每個欄位型別設成 unknown，代表「還沒驗證過，不信任」
  let body: { jobDescription?: unknown; messages?: unknown; totalQuestions?: unknown };
  try {
    body = await request.json();
  } catch {
    // 前端送來的不是合法 JSON
    return Response.json({ error: "請求格式錯誤" }, { status: 400 });
  }

  // --- 步驟 3：驗證並整理每個欄位 ---

  // 職缺描述：必須是字串，並去掉前後空白；不是字串就當成空字串
  const jobDescription =
    typeof body.jobDescription === "string" ? body.jobDescription.trim() : "";

  // 對話紀錄：必須是陣列，不是就當成空陣列（代表面試剛開始）
  const messages = Array.isArray(body.messages) ? (body.messages as ChatMessage[]) : [];

  // 題數：轉成數字並四捨五入
  const requested = Math.round(Number(body.totalQuestions));
  // 如果是有效數字，就限制在 1~10 之間；否則用預設的 3 題
  // （Number.isFinite 會排除 NaN、Infinity 這類無效值）
  const total = Number.isFinite(requested)
    ? Math.min(MAX_QUESTIONS, Math.max(MIN_QUESTIONS, requested))
    : DEFAULT_QUESTIONS;

  // 沒有職缺描述就無法面試，回 400 錯誤
  if (!jobDescription) {
    return Response.json({ error: "請輸入職缺描述" }, { status: 400 });
  }

  // --- 步驟 4：計算應徵者已經回答了幾題 ---
  // 這是整支 API 最關鍵的判斷依據：數一數對話裡有幾則是應徵者說的
  const answered = messages.filter((m) => m.role === "candidate").length;

  try {
    // =====================================================
    // 情況 A：已經回答完所有題目 → 評分、逐題點評、參考解答
    // =====================================================
    if (answered >= total) {
      // 把對話整理成 [題目, 回答] 配對，只取前 total 題（保險起見）
      const pairs = pairQuestions(messages).slice(0, total);

      // 把配對組成一段純文字的面試紀錄，讓 AI 好閱讀，例如：
      //   第 1 題
      //   題目：……
      //   應徵者回答：……
      const transcript = pairs
        .map((p, i) => `第 ${i + 1} 題\n題目：${p.question}\n應徵者回答：${p.answer}`)
        .join("\n\n");

      // 呼叫 OpenAI，請它以 JSON 格式回傳評分結果
      const completion = await client.chat.completions.create({
        model: MODEL,
        // 強制 AI 輸出合法的 JSON 物件，方便程式解析
        response_format: { type: "json_object" },
        messages: [
          // 先給角色設定
          { role: "system", content: systemPrompt(jobDescription, total) },
          // 再給面試紀錄，並清楚描述要回傳的 JSON 欄位
          {
            role: "user",
            content: `面試已結束，以下是完整紀錄：

${transcript}

請以 JSON 回覆評分與建議，格式：
{
  "score": 0-100 的整數,
  "summary": "整體評語",
  "strengths": ["優點", ...],
  "improvements": ["具體改進建議", ...],
  "questions": [
    {
      "feedback": "針對這題回答的點評：哪裡好、缺了什麼",
      "modelAnswer": "這題比較好的參考回答，以應徵者第一人稱示範，結構清楚（例如 STAR：情境、任務、行動、結果），內容具體、貼合職缺"
    }
  ]
}
"questions" 必須剛好 ${pairs.length} 個，依題目順序排列。全部使用繁體中文。`,
          },
        ],
      });

      // 取出 AI 回覆的文字（JSON 字串）；萬一沒有內容就用空物件 "{}"
      const raw = completion.choices[0]?.message?.content ?? "{}";

      // 把 JSON 字串轉成物件
      // 欄位一樣先標成 unknown，因為 AI 的輸出不一定完全照格式，下面要再檢查
      const parsed = JSON.parse(raw) as {
        score?: unknown;
        summary?: unknown;
        strengths?: unknown;
        improvements?: unknown;
        questions?: { feedback?: unknown; modelAnswer?: unknown }[];
      };

      // 逐題點評：確認是陣列，否則當成空陣列
      const reviews = Array.isArray(parsed.questions) ? parsed.questions : [];

      // 組出最終要回傳給前端的評分結果，每個欄位都做防呆處理
      const evaluation: Evaluation = {
        // 分數：轉數字 → 四捨五入 → 限制在 0~100；轉不出數字就給 0
        score: Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0))),
        // 整體評語：轉成字串，沒有就空字串
        summary: String(parsed.summary ?? ""),
        // 優點、改進建議：確認是陣列，並把每一項都轉成字串
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths.map(String) : [],
        improvements: Array.isArray(parsed.improvements)
          ? parsed.improvements.map(String)
          : [],
        // 逐題解析：題目和回答用「我們自己的對話紀錄」（最可靠），
        // 只有點評和參考解答取自 AI 的回覆。
        // 這樣就算 AI 少回了某一題，題目和回答也不會錯位或消失。
        questions: pairs.map((p, i) => ({
          question: p.question,
          answer: p.answer,
          feedback: String(reviews[i]?.feedback ?? ""),
          modelAnswer: String(reviews[i]?.modelAnswer ?? ""),
        })),
      };

      // 回傳 done: true，前端看到就知道面試結束、要顯示評分畫面
      return Response.json({ done: true, evaluation });
    }

    // =====================================================
    // 情況 B：還沒答完 → 出下一題（或針對上一個回答追問）
    // =====================================================
    const completion = await client.chat.completions.create({
      model: MODEL,
      messages: [
        // 1. 角色設定
        { role: "system", content: systemPrompt(jobDescription, total) },
        // 2. 目前為止的完整對話（讓 AI 知道問過什麼、應徵者答了什麼，才能追問）
        ...toOpenAIMessages(messages),
        // 3. 這一輪的具體指示：告訴 AI 現在是第幾題
        {
          role: "system",
          content:
            answered === 0
              ? // 剛開始：打招呼 + 第 1 題
                `請簡短打招呼並提出第 1 題（共 ${total} 題）。`
              : // 進行中：出第 answered + 1 題，可以追問或換新題
                `應徵者已回答 ${answered} 題。請提出第 ${answered + 1} 題（共 ${total} 題），可以是針對上一個回答的追問或新題目。`,
        },
      ],
    });

    // 取出 AI 產生的題目文字，去掉前後空白
    const question = completion.choices[0]?.message?.content?.trim() ?? "";

    // 回傳 done: false，並附上題號資訊讓前端顯示進度條
    return Response.json({
      done: false,
      question,
      questionNumber: answered + 1, // 這是第幾題
      totalQuestions: total, // 總共幾題
    });
  } catch (err) {
    // 呼叫 OpenAI 失敗（網路問題、key 無效、額度用完等），或 AI 回的 JSON 壞掉
    // 詳細錯誤只印在伺服器終端機，不傳給前端（避免洩漏內部資訊）
    console.error("[/api/interview]", err);
    // 502 = 上游服務（OpenAI）出問題
    return Response.json({ error: "AI 服務暫時無法使用，請稍後再試" }, { status: 502 });
  }
}
