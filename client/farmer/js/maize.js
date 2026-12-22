// @ts-check
// What a quote costs in bags of maize, the money most of these farmers actually earn. The
// price comes from Mzigo Price Oracle, another team's open agentic website. The assistant
// asks its agent after the farmer agrees, and the page checks the figure against the file
// that site publishes, as it checks every dealer's quote.

export const ORACLE = {
  name: "Mzigo Price Oracle",
  origin: "https://mzigo-oracle.pages.dev",
  data: "https://mzigo-oracle.pages.dev/data/counties_summary.json",
};

/** The counties the partner covers. */
export const MAIZE_COUNTIES = [
  "Baringo",
  "Embu",
  "Garissa",
  "Isiolo",
  "Kajiado",
  "Kilifi",
  "Kisumu",
  "Kitui",
  "Kwale",
  "Lamu",
  "Machakos",
  "Makueni",
  "Mandera",
  "Marsabit",
  "Meru",
  "Mombasa",
  "Nairobi",
  "Nakuru",
  "Nyeri",
  "Samburu",
  "Taita Taveta",
  "Tana River",
  "Tharaka Nithi",
  "Turkana",
  "Uasin Gishu",
  "Wajir",
  "West Pokot",
];

const BAG_KG = 90;
const MAX_AGE_DAYS = 180;

/**
 * @typedef {object} MaizePrice
 * @property {string} county The county.
 * @property {number} ksh_per_kg The county's median market price.
 * @property {string} date The month it is for, as its first day.
 */

/**
 * @param {unknown} value A stored or published price.
 * @param {string} today Today, YYYY-MM-DD.
 * @returns {MaizePrice | null} It, or null when it is not a sane and recent price.
 */
export function checkMaizePrice(value, today) {
  const price = /** @type {Partial<MaizePrice> | null} */ (value && typeof value === "object" ? value : null);
  if (
    !price ||
    typeof price.county !== "string" ||
    !MAIZE_COUNTIES.includes(price.county) ||
    typeof price.ksh_per_kg !== "number" ||
    !(price.ksh_per_kg >= 5 && price.ksh_per_kg <= 1000) ||
    typeof price.date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(price.date)
  ) {
    return null;
  }
  const age = (Date.parse(today) - Date.parse(price.date)) / 86_400_000;
  return age >= 0 && age <= MAX_AGE_DAYS ? { county: price.county, ksh_per_kg: price.ksh_per_kg, date: price.date } : null;
}

/**
 * @param {unknown} data The partner's published county file.
 * @param {string} county The county.
 * @param {string} today Today, YYYY-MM-DD.
 * @returns {MaizePrice | null} That county's price, or null.
 */
export function readMaizePrice(data, county, today) {
  const row = Array.isArray(data) ? data.find((item) => item?.county === county) : null;
  return checkMaizePrice({ county, ksh_per_kg: row?.commodities?.maize_fao?.medianCloseKes, date: row?.latestDate }, today);
}

/**
 * @param {number} totalKsh An amount.
 * @param {number} kshPerKg The maize price.
 * @returns {number} The 90 kg bags that sell for it, rounded up to a tenth.
 */
export function bagsOfMaize(totalKsh, kshPerKg) {
  // The small step back keeps an exact number of bags from rounding up on a floating point tail.
  return Math.ceil((totalKsh / (kshPerKg * BAG_KG)) * 10 - 1e-9) / 10;
}
