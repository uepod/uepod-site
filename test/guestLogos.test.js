const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");

function parseObject(js, name) {
  const token = `export const ${name} = `;
  const start = js.indexOf(token);
  assert.ok(start >= 0, `missing export ${name}`);
  let i = start + token.length;
  let depth = 0;
  let inStr = false;
  for (; i < js.length; i++) {
    const ch = js[i];
    if (inStr) {
      if (ch === "\\") {
        i++;
        continue;
      }
      if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === "{" || ch === "[") depth += 1;
    else if (ch === "}" || ch === "]") depth -= 1;
    else if (ch === ";" && depth === 0) break;
  }
  const json = js.slice(start + token.length, i).replace(/,(\s*[}\]])/g, "$1");
  return JSON.parse(json);
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      if (field.endsWith("\r")) field = field.slice(0, -1);
      row.push(field);
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length || row.length) {
    if (field.endsWith("\r")) field = field.slice(0, -1);
    row.push(field);
    if (row.length > 1 || row[0] !== "") rows.push(row);
  }
  const header = rows[0];
  return rows.slice(1).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]])));
}

const js = fs.readFileSync(path.join(root, "src/lib/guestLogos.js"), "utf8");
const GUEST_LOGOS = parseObject(js, "GUEST_LOGOS");
const MARQUEE_SLUGS = parseObject(js, "MARQUEE_SLUGS");

const SMEAR = "smearcase-joe-rotondo";
const MAPLE = "maple-craft-foods-dave-ackert";

test("Smearcase has a guest logo entry sized like the approved optical pass", () => {
  const logo = GUEST_LOGOS[SMEAR];
  assert.ok(logo, "smearcase-joe-rotondo must be in GUEST_LOGOS");
  assert.equal(logo.brand, "Smearcase");
  assert.equal(logo.w, 97.9);
  assert.equal(logo.h, 40.0);
  assert.equal(logo.src, undefined);
});

test("Smearcase SVG and 4x PNG exist under public/logos/guests", () => {
  const svg = path.join(root, "public/logos/guests", `${SMEAR}.svg`);
  const png = path.join(root, "public/logos/guests/png", `${SMEAR}.png`);
  assert.ok(fs.existsSync(svg), svg);
  assert.ok(fs.existsSync(png), png);
  const svgText = fs.readFileSync(svg, "utf8");
  assert.match(svgText, /aria-label="Smearcase"/);
  assert.match(svgText, /fill="#fff"/);
});

test("Smearcase is not on the homepage guest-logo carousel", () => {
  assert.ok(Array.isArray(MARQUEE_SLUGS) && MARQUEE_SLUGS.length > 0);
  assert.ok(!MARQUEE_SLUGS.includes(SMEAR));
  // Maple Craft is also row-only, which is the model for this addition.
  assert.ok(!MARQUEE_SLUGS.includes(MAPLE));
});

test("manifest has a traced Smearcase row that stays off the carousel list", () => {
  const csvPath = path.join(root, "data/guest-logos-manifest.csv");
  const raw = fs.readFileSync(csvPath);
  assert.ok(raw.includes(Buffer.from("\r\n")), "manifest must keep CRLF line endings");
  const rows = parseCsv(raw.toString("utf8"));
  const row = rows.find((r) => r.episode_slug === SMEAR);
  assert.ok(row, "manifest row");
  assert.equal(row.brand, "Smearcase");
  assert.equal(row.website, "https://smearcase.com");
  assert.equal(
    row.source_url,
    "https://smearcase.com/cdn/shop/files/smearcase_graphics-02.png"
  );
  assert.equal(row.type, "traced");
  assert.equal(row.norm_w_px, "97.9");
  assert.equal(row.norm_h_px, "40.0");
  assert.match(row.notes, /mono rule: nonwhite/);
  assert.match(row.notes, /episode row only/);
});

test("every GUEST_LOGOS slug has an SVG, and the episode page does not render logos", () => {
  for (const [slug, logo] of Object.entries(GUEST_LOGOS)) {
    const src = logo.src || `/logos/guests/${slug}.svg`;
    const file = path.join(root, "public", src.replace(/^\//, ""));
    assert.ok(fs.existsSync(file), `missing ${file}`);
  }
  const episodePage = fs.readFileSync(
    path.join(root, "pages/episodes/[slug].js"),
    "utf8"
  );
  assert.doesNotMatch(episodePage, /EpisodeLogo|guestLogo/);
  assert.match(episodePage, /related-list/);
});
