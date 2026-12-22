// The one action our page uses from Mzigo Price Oracle, with the same name and result fields.

/** @param {{register: (definition: object) => void}} actions The bridge's registry. */
export function registerActions(actions) {
  actions.register({
    name: "get_market_benchmark",
    description: "Get the latest KES price and county median for a Kenyan market or county.",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["marketOrCounty"],
      properties: { marketOrCounty: { type: "string" }, commodity: { type: "string", enum: ["maize_fao"] } },
    },
    execute: async (/** @type {{marketOrCounty: string}} */ args) => {
      const counties = await (await fetch(new URL("../data/counties_summary.json", import.meta.url))).json();
      const row = counties.find((/** @type {any} */ item) => item.county === args.marketOrCounty);
      return row
        ? { ok: true, county: row.county, latestDate: row.latestDate, countyMedianKes: row.commodities.maize_fao.medianCloseKes }
        : { ok: false, reason: `No Kenyan market or county matched '${args.marketOrCounty}'.` };
    },
  });
}
