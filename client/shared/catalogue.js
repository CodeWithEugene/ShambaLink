// @ts-check
// The shared ShambaLink catalogue. Every dealer price book prices items from this list,
// so a farmer's need means the same thing at every dealer.

/**
 * @typedef {object} CatalogueItem
 * @property {string} sku Stable product code.
 * @property {string} name English name, with the pack size.
 * @property {string} name_sw Kiswahili name, with the pack size.
 * @property {string} unit What one quantity is, such as a bag.
 * @property {string} use What a farmer uses it for, in plain English.
 */

/** @type {readonly CatalogueItem[]} */
export const CATALOGUE = Object.freeze([
  {
    sku: "maize-seed-h614-10kg",
    name: "Maize seed H614, 10 kg bag",
    name_sw: "Mbegu ya mahindi H614, mfuko wa kilo 10",
    unit: "bag",
    use: "Highland maize seed. About 10 kg plants one acre.",
  },
  {
    sku: "maize-seed-dk8031-2kg",
    name: "Maize seed DK8031, 2 kg pack",
    name_sw: "Mbegu ya mahindi DK8031, pakiti ya kilo 2",
    unit: "pack",
    use: "Early maturing maize seed for drier areas. About 5 packs plant one acre.",
  },
  {
    sku: "bean-seed-rosecoco-2kg",
    name: "Bean seed Rosecoco, 2 kg pack",
    name_sw: "Mbegu ya maharagwe Rosecoco, pakiti ya kilo 2",
    unit: "pack",
    use: "Bean seed for intercropping with maize.",
  },
  {
    sku: "fert-dap-50kg",
    name: "DAP planting fertiliser, 50 kg bag",
    name_sw: "Mbolea ya kupandia DAP, mfuko wa kilo 50",
    unit: "bag",
    use: "Planting fertiliser. About one bag per acre at planting.",
  },
  {
    sku: "fert-can-50kg",
    name: "CAN top dressing fertiliser, 50 kg bag",
    name_sw: "Mbolea ya kukuzia CAN, mfuko wa kilo 50",
    unit: "bag",
    use: "Top dressing fertiliser. About one bag per acre when maize is knee high.",
  },
  {
    sku: "fert-npk-23-23-0-50kg",
    name: "NPK 23:23:0 fertiliser, 50 kg bag",
    name_sw: "Mbolea ya NPK 23:23:0, mfuko wa kilo 50",
    unit: "bag",
    use: "Planting fertiliser for soils low in phosphorus and nitrogen.",
  },
  {
    sku: "fert-urea-50kg",
    name: "Urea fertiliser, 50 kg bag",
    name_sw: "Mbolea ya Urea, mfuko wa kilo 50",
    unit: "bag",
    use: "Nitrogen top dressing.",
  },
  {
    sku: "feed-dairy-meal-70kg",
    name: "Dairy meal, 70 kg bag",
    name_sw: "Chakula cha ng'ombe wa maziwa, mfuko wa kilo 70",
    unit: "bag",
    use: "Feed for milking cows.",
  },
]);

/** Every product code, for schema enums. */
export const SKUS = Object.freeze(CATALOGUE.map((item) => item.sku));

/**
 * Find a catalogue item by its code.
 *
 * @param {string} sku The product code.
 * @returns {CatalogueItem | undefined} The item, or undefined when the code is unknown.
 */
export function catalogueItem(sku) {
  return CATALOGUE.find((item) => item.sku === sku);
}
