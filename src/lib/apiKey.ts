/**
 * BYOK（Bring Your Own Key）共用設定
 * 使用者的 OpenAI API Key 只存在自己瀏覽器的 localStorage，
 * 每次呼叫 /api/interview 時放在這個 header 裡帶給伺服器。
 */

/** 前端傳 API Key 給後端用的 HTTP header 名稱 */
export const API_KEY_HEADER = "x-openai-api-key";

/** localStorage 中存放 API Key 的欄位名稱 */
export const API_KEY_STORAGE = "mockmate:openai-api-key";

/** 遮蔽 key，只顯示頭尾，例如 sk-proj…a1B2 */
export function maskKey(key: string) {
  if (key.length <= 12) return "••••••••";
  return `${key.slice(0, 7)}…${key.slice(-4)}`;
}
