import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const [shell, gamePage, portalBoard, searchPage, stadiumPages, css, broadcastHeader] = await Promise.all([
  readFile(new URL("../components/hub-shell.tsx", import.meta.url), "utf8"),
  readFile(new URL("../components/game-page.tsx", import.meta.url), "utf8"),
  readFile(new URL("../components/transfer-portal-board.tsx", import.meta.url), "utf8"),
  readFile(new URL("../components/site-search-page.tsx", import.meta.url), "utf8"),
  readFile(new URL("../components/stadium-pages.tsx", import.meta.url), "utf8"),
  readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  readFile(new URL("../components/broadcast/header.tsx", import.meta.url), "utf8"),
]);

test("global shell includes accessibility foundations", () => {
  assert.match(broadcastHeader, /className="skip-link"/);
  assert.match(shell, /<main id="main-content" className="route-frame"/);
  assert.match(shell, /aria-modal="true"/);
  assert.match(portalBoard, /className="db-table-wrap db-desktop-data-table"/);
  assert.match(portalBoard, /<MobileDataCardStack label="Transfer portal records">/);
  assert.match(searchPage, /event\.key === "ArrowDown"/);
  assert.match(searchPage, /aria-activedescendant=\{activeResultId\}/);
  assert.match(stadiumPages, /htmlFor="stadium-filter"/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /forced-colors/);
});

test("visual metrics have accessible names or text equivalents", () => {
  assert.match(gamePage, /role="img"/);
  assert.match(gamePage, /aria-label=\{`/);
  assert.match(gamePage, /Line movement from/);
});
