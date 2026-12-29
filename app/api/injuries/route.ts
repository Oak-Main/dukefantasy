// Supplemental feed only. Never read an older provider snapshot during the hold.
export const revalidate = 0;

export async function GET() {
  return Response.json(
    {
      status: "unavailable", source: "none", degraded: true, asOf: null,
      detail: "Supplemental injury reports unavailable pending data permission.",
      entries: [], count: 0, checkedAt: null, buildSnapshotAsOf: null, fetchedAt: null,
    },
    { status: 503, headers: { "Cache-Control": "no-store, max-age=0", "CDN-Cache-Control": "no-store" } },
  );
}
