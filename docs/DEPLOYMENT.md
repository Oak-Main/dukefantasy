# Duke Fantasy deployment

The production target is Cloudflare Worker `dukefantasy`. `wrangler.deploy.jsonc` deploys `dist/server/index.js` and `dist/client` to `dukefantasy.com` and `www.dukefantasy.com`. The Worker redirects www to the apex with HTTP 308, preserving path and query.

The owner explicitly authorized this October 20, 2026 content release and deployment. Preserve existing runtime flags and secret bindings. This release does not activate odds, advertising, affiliate integrations or email sending.

## Historical October 20 release sequence

1. Import reviewed research and select its immutable snapshot in `data/content-refresh/current.json`.
2. Run `npm ci`, `npm run verify`, and `npm run dataset:verify`. The latter is a fresh ESPN comparison, not a second publisher; the committed register records NFL/ESPN corroboration.
3. Run `npm run cf:types` and `npm run deploy:dry-run`.
4. Record the previous production version with `wrangler deployments list --config wrangler.deploy.jsonc`. Commit and push the exact checked source.
5. Deploy with `wrangler deploy --config wrangler.deploy.jsonc`. `npm run deploy:production` additionally repeats the full verification suite.
6. Verify apex/www, health/readiness/scoreboard APIs, robots, sitemap, source dates, Week 7 games, fantasy boards, injury/practice reports, transactions, leaders, canonical metadata, assets and security headers.

`X-Content-Version: 2026-10-20` and the health endpoint identify the edition. Module freshness uses source age. A healthy Worker does not imply current research; inspect module freshness and coverage.

## Historical October 20 rollback

Before this release the active version was `f21bbb99-b2ce-4cc1-b7d7-a9d6b33c8f31` (October 3, 2026). Use `wrangler rollback <version-id> --config wrangler.deploy.jsonc` if release smoke checks fail. Verify both hostnames again. The previous edition is stale, so rollback is a temporary recovery action.

## Data failures

Builds materialize reviewed data without network mutations. Invalid snapshot/report inputs abort before writing `lib/nfl-generated.ts`. Explicit `--live` pulls write only after retrieval and schedule validation; failed injury retrieval aborts instead of shipping an empty feed. Never treat the build clock as a source timestamp.

Final Week 7 designations, inactives and weather require subsequent verified updates. Planned review slots are not automatic jobs or evidence an update occurred. No future job was created by this release.


## Current manual release and Tuesday drafts

**December 28 release-bound Markdown:** the production workflow now renders and compiles CITABLE mirrors from the checked Worker, installs hash-locked AEO Python dependencies, packages only seven site assets, verifies canonical/alias/negotiated bytes, and passes `--var AEO_RELEASE_MIRRORS:true` only to the prepared deployment. The flag is never set in the base Wrangler config, so an unpackaged diagnostic or historic raw deployment does not turn existing shared-KV mirrors into 503s. Do not use a raw Wrangler upload for a current production release. Use the Actions workflow, or after installing `python -m pip install --require-hashes --only-binary=:all: -r requirements-aeo.txt`, the existing guarded `npm run deploy:production` command. The legacy `npm run week7:deploy` command has the same locked Python prerequisite; use it only for the historical Week 7 procedure. No shared KV writes or new credential scopes are required. A prepared release fails closed for missing packaged mirrors.

From Actions, select **Release DukeFantasy Worker** on `main` and enter the full reviewed SHA. The manual job rejects a different ref or SHA, runs the production gates, checks main again, records the prior Worker deployment, publishes to the configured Worker, and checks the public content revision and build SHA. Only the Wrangler step receives the two existing Cloudflare secrets.

The separate Tuesday job verifies the data and pushes only the dated `automation/weekly-edition-YYYY-MM-DD` branch. The repository's locked Actions policy prevents the default token from opening a new pull request. A maintainer can pre-open a draft on that branch with an empty commit or a single `docs/releases/YYYY-MM-DD-draft.md` review note. The job then fills that draft. When a draft does not exist, the job provides a compare link. A closed or review-ready PR, a reserved branch with other changes, or a previously generated draft with conflicting facts stops the job. Review the branch before reopening or converting the PR to a draft. Preserve any maintainer edits, reconcile conflicting data, and rerun after review. The job has no deployment step.

The publish step now gates the credential itself: `scripts/verify-cloudflare-deploy-access.mjs` runs between the account assertion and the Wrangler calls, verifying an active deployment token whose issuer-reported expiry is at least 90 minutes ahead, the exact account, and a readable existing `dukefantasy` deployment. The token's ownership kind comes from `DUKEFANTASY_CLOUDFLARE_TOKEN_KIND`, stored as a repository Actions secret (not a variable) because the Dell integration tokens lack the Variables permission; a missing or unknown kind still fails the job closed before upload. The checker performs read-only GET requests only, prints no credential material, and the same script and policy are the gate for any future Codex Wrangler path. Updating the repository secret does not update the Codex environment and vice versa; each destination is provisioned separately through its own secure settings.

## Restore the normal homepage

The 49ers–Giants homepage cover is enabled by the Worker variable `DUKEFANTASY_HOMEPAGE_FEATURE=401873095`, set in `wrangler.deploy.jsonc` and released on December 6, 2026 with the feature page's own illustration. On the owner's signal, remove that variable from `wrangler.deploy.jsonc` and release the reviewed main revision through **Release DukeFantasy Worker**. A missing or unrecognized value serves the regular marquee, and so does a matching flag whose fixture no longer matches the verified dateline or whose feature edition is missing. Verify the homepage and both game routes signed out on the custom domain.

For immediate recovery from a failed cover release, use the prior Worker version recorded by the production workflow and verify the live source revision. The production baseline before this change was Worker version `d29d0553-5e41-43c9-ae1c-f4bc5304a00c` at source `12e5ac88456153dcee0db6b3ee73bf753f500243`, recorded in [release run 47207893580](https://github.com/Oak-Main/dukefantasy/actions/runs/47207893580). The December 6, 2026 homepage cover release rolls back to Worker version `0e87f38a-6dbf-42b9-a042-e1a0395a34a3` at source `bfe67e28caf6a182a5325a76ab961c8afe3d9be7`, the tied-rank correction published at 15:31Z the same day.

## Game-day editorial editions

For an explicit current Pacific-date game-day review, run `npm run edition:refresh -- --week=<week> --game-day-review`, adding `--revise-current` to revise an existing same-date edition and `--inactives-file=<reviewed team-list JSON>` when importing complete corroborated inactives. The atomic compile updates the applicable module date from the observation, preserves earlier lists and finals, and permits an already-started nonfinal fixture to retain its kickoff fields without baking a live clock or score. Final disagreement still blocks the compile. Late-game reports and clinches can be collected during overlapping games; the live scoreboard remains authoritative for running scores.

Dispatch **Release DukeFantasy Worker** with the full current reviewed revision and `game_day_review=true` only when the current edition review explicitly records that mode. The normal release path remains strict. Both paths require the existing pinned evidence, fresh ESPN schedule/results/standings comparison, browser acceptance, security and credential gates. If another final appears during verification, refresh and review the next complete snapshot before retrying. Confirmed playoff claims in `current-editorial.json` cite their official announcement and corroborating sources, checked time and completed triggering fixture IDs. Publish after actual confirmation.
