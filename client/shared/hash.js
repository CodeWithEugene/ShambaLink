// @ts-check
// Canonical JSON and SHA-256, the same in every browser and in Node.

/**
 * Write a value as JSON with object keys sorted, so equal data gives equal text.
 *
 * @param {unknown} value Plain JSON data.
 * @returns {string} The canonical JSON text.
 */
export function canonicalJson(value) {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalJson).join(",")}]`;
  }
  if (value !== null && typeof value === "object") {
    const record = /** @type {Record<string, unknown>} */ (value);
    const keys = Object.keys(record)
      .filter((key) => record[key] !== undefined)
      .sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

/**
 * Hash text with SHA-256.
 *
 * @param {string} text The text to hash.
 * @returns {Promise<string>} The lowercase hex digest.
 */
export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
