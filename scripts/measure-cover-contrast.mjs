// Measure the contrast of every piece of text on the Monday mirror cover against
// the pixels actually behind it.
//
// Nothing gates this route's cover contrast: the release spec's route list omits
// /games/401873108, and axe reports "incomplete" over gradients rather than a
// pass or a failure. This measures it instead. The cover's text is made
// transparent, the cover is screenshotted, and the lightest pixel inside each
// text box is compared with that text's own colour — the worst pixel is the
// worst case for light-on-dark text. The stage animates, so the cover is
// sampled at four points across the sheen cycle.
//
// Usage: node scripts/measure-cover-contrast.mjs
//   MEASURE_BASE  origin to measure (default http://127.0.0.1:8796)
//   MEASURE_OUT   directory for contrast.json (default outputs/cover-contrast)
//
// Exits 1 when any text box falls below its floor, so it can be run as a check.
import { mkdirSync, writeFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { chromium } from "playwright";

const BASE = process.env.MEASURE_BASE ?? "http://127.0.0.1:8796";
const ROUTE = "/games/401873108";
const OUT = process.env.MEASURE_OUT ?? "outputs/cover-contrast";
const SAMPLE_WAITS_MS = [0, 3000, 6000, 9000];

/* ------------------------------------------------------------------- png */

function decodePng(buffer) {
  let offset = 8;
  let width = 0;
  let height = 0;
  let colorType = 0;
  const idat = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString("ascii", offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
      if (data[12] !== 0) throw new Error("interlaced png");
    } else if (type === "IDAT") {
      idat.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + length;
  }
  if (colorType !== 2 && colorType !== 6) throw new Error(`unsupported png colour type ${colorType}`);
  const channels = colorType === 6 ? 4 : 3;
  const stride = width * channels;
  const raw = inflateSync(Buffer.concat(idat));
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const rowStart = y * (stride + 1) + 1;
    const outStart = y * stride;
    for (let x = 0; x < stride; x += 1) {
      const left = x >= channels ? pixels[outStart + x - channels] : 0;
      const up = y > 0 ? pixels[outStart + x - stride] : 0;
      const upLeft = y > 0 && x >= channels ? pixels[outStart + x - stride - channels] : 0;
      let value = raw[rowStart + x];
      if (filter === 1) value += left;
      else if (filter === 2) value += up;
      else if (filter === 3) value += Math.floor((left + up) / 2);
      else if (filter === 4) {
        const p = left + up - upLeft;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - upLeft);
        value += pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
      }
      pixels[outStart + x] = value & 0xff;
    }
  }
  return { width, height, channels, pixels };
}

function pixelAt(image, x, y) {
  const index = (y * image.width + x) * image.channels;
  return [image.pixels[index], image.pixels[index + 1], image.pixels[index + 2]];
}

function channelToLinear(value) {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance([r, g, b]) {
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b);
}

function parseColor(value) {
  const match = value.match(/rgba?\(([^)]+)\)/);
  if (!match) return [255, 255, 255];
  const parts = match[1].split(/[,\s/]+/).filter(Boolean).map(Number);
  return [parts[0], parts[1], parts[2]];
}

function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const [light, dark] = la > lb ? [la, lb] : [lb, la];
  return (light + 0.05) / (dark + 0.05);
}

/* ---------------------------------------------------------------- measure */

function collectText() {
  const cover = document.querySelector(".feature-cover");
  if (!cover) return { error: "no .feature-cover on the page" };
  const coverRect = cover.getBoundingClientRect();
  const nodes = [];
  const walker = document.createTreeWalker(cover, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.nodeValue.trim()) continue;
    const element = node.parentElement;
    if (!element || element.closest("script, style")) continue;
    const style = getComputedStyle(element);
    if (style.visibility === "hidden" || style.display === "none") continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) continue;
    nodes.push({
      text: node.nodeValue.trim().slice(0, 48),
      selector: typeof element.className === "string" && element.className ? element.className : element.tagName.toLowerCase(),
      color: style.color,
      fontSize: Number.parseFloat(style.fontSize),
      fontWeight: Number.parseInt(style.fontWeight, 10) || 400,
      rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
    });
  }
  return {
    coverRect: { x: coverRect.x, y: coverRect.y, width: coverRect.width, height: coverRect.height },
    nodes,
  };
}

function hideText() {
  const style = document.createElement("style");
  style.id = "measure-hide-text";
  style.textContent =
    ".feature-cover, .feature-cover * { color: transparent !important; text-shadow: none !important; }";
  document.head.append(style);
}

function showText() {
  document.getElementById("measure-hide-text")?.remove();
}

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  args: ["--force-color-profile=srgb"],
});

const viewports = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "mobile-390", width: 390, height: 844 },
];

const report = { base: BASE, route: ROUTE, sampleWaitsMs: SAMPLE_WAITS_MS, viewports: [] };

for (const viewport of viewports) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  const response = await page.goto(`${BASE}${ROUTE}`, { waitUntil: "load", timeout: 90_000 });
  await page.waitForTimeout(600);

  const geometry = await page.evaluate(collectText);
  if (geometry.error) throw new Error(geometry.error);

  const samples = [];
  for (const wait of SAMPLE_WAITS_MS) {
    if (wait) await page.waitForTimeout(wait);
    await page.evaluate(hideText);
    const clip = {
      x: Math.max(0, Math.floor(geometry.coverRect.x)),
      y: Math.max(0, Math.floor(geometry.coverRect.y)),
      width: Math.ceil(geometry.coverRect.width),
      height: Math.ceil(geometry.coverRect.height),
    };
    const buffer = await page.screenshot({ clip, type: "png" });
    await page.evaluate(showText);
    samples.push(decodePng(buffer));
  }

  const rows = geometry.nodes.map((node) => {
    const textColor = parseColor(node.color);
    let worst = Number.POSITIVE_INFINITY;
    let worstPixel = null;
    for (const image of samples) {
      const x0 = Math.max(0, Math.floor(node.rect.x - geometry.coverRect.x));
      const y0 = Math.max(0, Math.floor(node.rect.y - geometry.coverRect.y));
      const x1 = Math.min(image.width - 1, Math.ceil(node.rect.x + node.rect.width - geometry.coverRect.x));
      const y1 = Math.min(image.height - 1, Math.ceil(node.rect.y + node.rect.height - geometry.coverRect.y));
      for (let y = y0; y <= y1; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const pixel = pixelAt(image, x, y);
          const ratio = contrastRatio(textColor, pixel);
          if (ratio < worst) {
            worst = ratio;
            worstPixel = pixel;
          }
        }
      }
    }
    const large = node.fontSize >= 24 || (node.fontSize >= 18.66 && node.fontWeight >= 700);
    return {
      text: node.text,
      selector: node.selector,
      fontSize: node.fontSize,
      fontWeight: node.fontWeight,
      color: node.color,
      threshold: large ? 3 : 4.5,
      contrast: Number(worst.toFixed(2)),
      passes: worst >= (large ? 3 : 4.5),
      worstBackground: worstPixel ? `rgb(${worstPixel.join(", ")})` : null,
    };
  });

  rows.sort((a, b) => a.contrast - b.contrast);
  report.viewports.push({
    name: viewport.name,
    status: response?.status() ?? null,
    textNodes: rows.length,
    failing: rows.filter((row) => !row.passes),
    worst: rows.slice(0, 8),
    all: rows,
  });

  await context.close();
}

await browser.close();
mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/contrast.json`, `${JSON.stringify(report, null, 2)}\n`, "utf8");

let failed = false;
for (const viewport of report.viewports) {
  if (viewport.failing.length > 0) failed = true;
  console.log(
    JSON.stringify({
      viewport: viewport.name,
      status: viewport.status,
      textNodes: viewport.textNodes,
      failing: viewport.failing.map((row) => `${row.contrast}:1 ${row.selector} "${row.text}"`),
      worst: viewport.worst.slice(0, 5).map((row) => `${row.contrast}:1 (floor ${row.threshold}) ${row.selector} "${row.text}"`),
    }),
  );
}

process.exit(failed ? 1 : 0);
