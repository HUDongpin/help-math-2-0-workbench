/** Shared by the browser and the server; keep free of other imports. */
export const NOVA_REQUEST_LIMITS = Object.freeze({
  messageCharacters: 1_200,
  pageTextCharacters: 1_500,
  historyMessages: 8,
  historyMessageCharacters: 800,
  historyTotalCharacters: 4_800,
  frameBytes: 18 * 1024,
  frameDataUrlCharacters: 25_000,
});
