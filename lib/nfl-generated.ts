// Item 103. Historical edition shape only. No runtime import or default data.
type HeldEdition = typeof import("../data/rights-hold/nfl-history.ts").default;

function unavailable(): HeldEdition {
  throw new Error("Item 103: mixed NFL edition unavailable. Historical records are for offline verification only.");
}

export default unavailable();
