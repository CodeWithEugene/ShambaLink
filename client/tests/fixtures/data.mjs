// Shared test data: the seeded price books, a fixed clock and in-memory storage.

import { readFileSync } from "node:fs";

/** @param {string} id A dealer id. */
export function priceBook(id) {
  return JSON.parse(readFileSync(new URL(`../../dealers/${id}/price-book.json`, import.meta.url), "utf8"));
}

/** 10:00 in Nairobi on 16 December 2026. */
export const NOW = new Date("2026-12-16T07:00:00Z");
export const TODAY = "2026-12-16";

/** A Storage stand-in. */
export class MemoryStorage {
  constructor() {
    /** @type {Map<string, string>} */
    this.map = new Map();
  }
  getItem(/** @type {string} */ key) {
    return this.map.has(key) ? /** @type {string} */ (this.map.get(key)) : null;
  }
  setItem(/** @type {string} */ key, /** @type {string} */ value) {
    this.map.set(key, String(value));
  }
  removeItem(/** @type {string} */ key) {
    this.map.delete(key);
  }
  clear() {
    this.map.clear();
  }
  get length() {
    return this.map.size;
  }
  key(/** @type {number} */ index) {
    return [...this.map.keys()][index] ?? null;
  }
}

/** The demonstration need: two bags of seed and two of CAN by 23 December. */
export const NEED = {
  items: [
    { sku: "maize-seed-h614-10kg", quantity: 2 },
    { sku: "fert-can-50kg", quantity: 2 },
  ],
  delivery_by: "2026-12-23",
};
