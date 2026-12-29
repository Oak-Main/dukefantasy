/** Wait briefly for a deployed revision to reach the requested route. Only
 * retry stale identity headers on the expected HTTP status. */
export async function fetchReleaseResponse(url, {
  version, revision, sourceCommit, expectedStatus = 200, attempts = 16, delayMs = 2_000,
  request = fetch, wait = ms => new Promise(resolve => setTimeout(resolve, ms)),
}) {
  if (!Number.isInteger(attempts) || attempts < 1 || attempts > 16) throw new RangeError("Release response attempts must be an integer from 1 to 16");
  if (typeof sourceCommit !== "string" || !/^[a-f0-9]{40}$/.test(sourceCommit)) throw new TypeError("An exact source commit is required");
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const response = await request(url, { signal: AbortSignal.timeout(30_000), redirect: "manual" });
    // An unexpected status still fails immediately in the verifier's assertion.
    if (response.status !== expectedStatus) return response;
    // Editorial changes can ship without a new dataset. Check all three on the same response.
    const date = response.headers.get("x-content-version");
    const publication = response.headers.get("x-content-revision");
    const build = response.headers.get("x-source-revision");
    if (date === version && publication === revision && build === sourceCommit) return response;
    const observed = `${date}/${publication}/${build}`;
    await response.body?.cancel();
    if (attempt === attempts) throw new Error(`${url}: release did not converge after ${attempts} requests; expected ${version}/${revision}/${sourceCommit}, observed ${observed}`);
    await wait(delayMs);
  }
  throw new Error("Release response requires at least one attempt");
}
