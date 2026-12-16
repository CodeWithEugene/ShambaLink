// Finds text that looks like a credential, so no key reaches a published file.

const PATTERNS = [
  ["OpenAI style key", /\bsk-(?:proj-|or-v1-|ant-)?[A-Za-z0-9_-]{20,}/],
  ["Otari key", /\botk_[A-Za-z0-9_]{16,}/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{30,}/],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["GitHub token", /\bgh[pousr]_[A-Za-z0-9]{30,}/],
  ["Cloudflare token", /\bcf[a-z]*_[A-Za-z0-9]{30,}/],
  ["Private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["Bearer token", /Bearer\s+[A-Za-z0-9._-]{24,}/],
];

/**
 * @param {string} text Any text.
 * @returns {string[]} The kinds of secret it seems to hold.
 */
export function scanForSecrets(text) {
  return PATTERNS.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
}
