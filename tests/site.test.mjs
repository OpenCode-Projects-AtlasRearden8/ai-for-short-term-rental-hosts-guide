import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const docsDir = path.join(root, "docs");
const siteDir = path.join(root, "site");

const PAGES = [
  { source: "docs/index.md", out: "site/index.html" },
  { source: "docs/midnight-guest-messages.md", out: "site/docs/midnight-guest-messages.html" },
  { source: "docs/turnover-checklists.md", out: "site/docs/turnover-checklists.html" },
  { source: "docs/listing-copy-and-audit.md", out: "site/docs/listing-copy-and-audit.html" },
  { source: "docs/local-rules-and-privacy.md", out: "site/docs/local-rules-and-privacy.html" },
  { source: "docs/review-responses.md", out: "site/docs/review-responses.html" },
];

const CHAPTERS = PAGES.slice(1);

const PRINTABLES = [
  "site/print/turnover-checklist.html",
  "site/print/restock-sheet.html",
  "site/print/listing-audit.html",
  "site/print/midnight-quick-card.html",
];

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

function exists(relPath) {
  return fs.existsSync(path.join(root, relPath));
}

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else {
      files.push(full);
    }
  }
  return files;
}

function stripFences(markdown) {
  return String(markdown).replace(/```[\s\S]*?```/g, " ");
}

function countWords(markdown) {
  const text = stripFences(markdown)
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[|#>*_`~-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text ? text.split(" ").length : 0;
}

function markdownLinks(markdown) {
  const links = [];
  const pattern = /\[[^\]]+\]\(([^)\s]+)\)/g;
  let match;
  while ((match = pattern.exec(stripFences(markdown))) !== null) {
    links.push(match[1]);
  }
  return links;
}

function localTarget(baseFile, href) {
  if (!href || /^(https?:|mailto:|tel:|data:|javascript:|#)/i.test(href)) {
    return null;
  }
  const pathPart = href.split("#")[0];
  if (!pathPart || pathPart.startsWith("/")) {
    return null;
  }
  return path.resolve(path.dirname(baseFile), decodeURIComponent(pathPart));
}

test("guide has five substantive chapters and more than 3,000 words", () => {
  const chapterFiles = fs.readdirSync(docsDir).filter((file) => file.endsWith(".md"));
  assert.ok(chapterFiles.length >= 6, "expected a start page plus at least five chapters");

  let total = 0;
  for (const chapter of CHAPTERS) {
    assert.ok(exists(chapter.source), `missing chapter source: ${chapter.source}`);
    const words = countWords(read(chapter.source));
    assert.ok(words >= 700, `${chapter.source} has only ${words} prose words`);
    total += words;
  }

  assert.ok(total >= 3000, `chapters total only ${total} words`);
});

test("local Markdown links resolve on disk", () => {
  const sources = [
    ...fs.readdirSync(docsDir).filter((file) => file.endsWith(".md")).map((file) => path.join(docsDir, file)),
    path.join(root, "README.md"),
  ];

  for (const source of sources) {
    const markdown = fs.readFileSync(source, "utf8");
    for (const href of markdownLinks(markdown)) {
      const target = localTarget(source, href);
      if (!target) continue;
      assert.ok(fs.existsSync(target), `${path.relative(root, source)} links to missing ${href}`);
    }
  }
});

test("static site build contains every expected page and no Markdown links", () => {
  for (const page of PAGES) {
    const outFile = path.join(root, page.out);
    assert.ok(fs.existsSync(outFile), `missing generated page: ${page.out}`);
    const html = fs.readFileSync(outFile, "utf8");

    assert.match(html, /^<!doctype html>/i);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /name="viewport"/);
    assert.match(html, /<main id="main"/);
    assert.match(html, /class="site-header"/);
    assert.match(html, /class="site-footer"/);
    assert.match(html, /<h1[ >]/);
    assert.match(html, /href="[^"]*assets\/style\.css"/);
    assert.doesNotMatch(html, /href="[^"]*\.md(?:[#"]|$)/, `${page.out} still links to Markdown`);
  }
});

test("every local href and src in the generated site resolves, including anchors", () => {
  const htmlFiles = walk(siteDir).filter((file) => file.endsWith(".html"));
  assert.ok(htmlFiles.length >= 10, "expected at least six guide pages and four printables");

  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    const attributePattern = /(?:href|src)="([^"]+)"/g;
    let match;

    while ((match = attributePattern.exec(html)) !== null) {
      const raw = match[1].replace(/&amp;/g, "&");
      if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(raw)) continue;
      if (!raw.trim()) continue;

      const hashIndex = raw.indexOf("#");
      const pathPart = hashIndex >= 0 ? raw.slice(0, hashIndex) : raw;
      const hash = hashIndex >= 0 ? decodeURIComponent(raw.slice(hashIndex + 1)) : "";

      let targetFile = file;
      if (pathPart) {
        targetFile = path.resolve(path.dirname(file), decodeURIComponent(pathPart));
      }

      assert.ok(fs.existsSync(targetFile), `${path.relative(root, file)} links to missing ${raw}`);

      if (hash) {
        assert.ok(fs.statSync(targetFile).isFile(), `${path.relative(root, file)} anchors to a non-file: ${raw}`);
        const targetHtml = fs.readFileSync(targetFile, "utf8");
        const ids = new Set(
          [...targetHtml.matchAll(/\bid="([^"]+)"/g)].map((idMatch) => idMatch[1]),
        );
        assert.ok(ids.has(hash), `${path.relative(root, file)} links to missing anchor #${hash}`);
      }
    }
  }
});

test("printables are complete and have enough working checkboxes", () => {
  for (const printable of PRINTABLES) {
    assert.ok(exists(printable), `missing printable: ${printable}`);
    const html = read(printable);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /name="viewport"/);
    assert.match(html, /data-print/);
    assert.match(html, /href="\.\.\/assets\/style\.css"/);
    assert.match(html, /restock-sheet\.html/);
  }

  const turnover = read("site/print/turnover-checklist.html");
  const turnoverBoxes = (turnover.match(/type="checkbox"/g) || []).length;
  assert.ok(turnoverBoxes >= 50, `turnover checklist has only ${turnoverBoxes} checkboxes`);
  assert.match(turnover, /Restock to par/);
  assert.match(turnover, /Final walk-through/);
  assert.match(turnover, /Smoke and carbon monoxide/);

  const restock = read("site/print/restock-sheet.html");
  const restockBoxes = (restock.match(/type="checkbox"/g) || []).length;
  assert.ok(restockBoxes >= 30, `restock sheet has only ${restockBoxes} checkboxes`);
  assert.match(restock, /Restock and par sheet/);
  assert.match(restock, /Guest consumables/);
  assert.match(restock, /Linens and soft goods/);
  assert.match(restock, /Reorder log/);
  assert.ok((restock.match(/<tr>/g) || []).length >= 30, "restock sheet is missing table rows");

  const audit = read("site/print/listing-audit.html");
  const auditBoxes = (audit.match(/type="checkbox"/g) || []).length;
  assert.ok(auditBoxes >= 75, `listing audit has only ${auditBoxes} score boxes`);
  assert.match(audit, /25-point listing audit/);
  assert.match(audit, /Fix-first planner/);
  assert.match(audit, /90–100/);
  assert.equal((audit.match(/aria-label="Score 0 for /g) || []).length, 25);
  assert.doesNotMatch(audit, /aria-label="Score [024]"/);

  const card = read("site/print/midnight-quick-card.html");
  assert.match(card, /First 60 seconds/);
  assert.match(card, /Never say at midnight/);
  assert.match(card, /Protect guest privacy/);
  assert.ok((card.match(/<tr>/g) || []).length >= 10, "quick card table is missing rows");
});

test("README has copy-paste usage commands and credits the LLC", () => {
  const readme = read("README.md");
  assert.match(readme, /^## Usage$/m);
  assert.match(readme, /npm test/);
  assert.match(readme, /npm run build/);
  assert.match(readme, /python3 -m http\.server 8080 --directory site/);
  assert.match(readme, /restock-sheet\.html/);
  assert.match(readme, /Asdale Dynamics, LLC/);
  assert.match(readme, /\[LICENSE\]\(LICENSE\)/);
  assert.match(readme, /No package installation is needed/);
});

test("MIT license contains the exact required copyright line", () => {
  const license = read("LICENSE");
  assert.match(license, /^MIT License$/m);
  assert.match(license, /^Copyright \(c\) 2026 Asdale Dynamics, LLC$/m);
  assert.match(license, /Permission is hereby granted/);
});

test("no unfinished markers or placeholder content in shipped files", () => {
  const files = [
    ...fs.readdirSync(docsDir).filter((file) => file.endsWith(".md")).map((file) => path.join(docsDir, file)),
    ...walk(siteDir).filter((file) => /\.(html|css|js)$/.test(file)),
    path.join(root, "README.md"),
    path.join(root, "LICENSE"),
    path.join(root, "scripts/build.mjs"),
  ];

  const patterns = [
    /\bTODO\b/i,
    /\bFIXME\b/i,
    /\bTBD\b/i,
    /lorem ipsum/i,
    /\bplaceholder\b/i,
    /\bcoming soon\b/i,
    /\bstub\b/i,
    /\[insert\b/i,
  ];

  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    for (const pattern of patterns) {
      assert.doesNotMatch(text, pattern, `${path.relative(root, file)} contains ${pattern}`);
    }
  }
});

test("no secrets, environment files, or workflow files", () => {
  const files = walk(root).filter(
    (file) => !file.includes(`${path.sep}.git${path.sep}`) && !file.includes("node_modules"),
  );

  const secretPatterns = [
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /\bAKIA[0-9A-Z]{16}\b/,
    /\bsk-[A-Za-z0-9]{20,}\b/,
    /(?:api[_-]?key|secret[_-]?key|access[_-]?token)\s*[:=]\s*["'][A-Za-z0-9_\-]{16,}["']/i,
  ];

  for (const file of files) {
    const base = path.basename(file);
    assert.ok(!base.startsWith(".env"), `environment file present: ${path.relative(root, file)}`);
    if (!/\.(md|html|css|js|mjs|json|txt|yml|yaml)$/.test(file)) continue;
    const text = fs.readFileSync(file, "utf8");
    for (const pattern of secretPatterns) {
      assert.doesNotMatch(text, pattern, `${path.relative(root, file)} looks like it contains a secret`);
    }
  }

  assert.ok(!fs.existsSync(path.join(root, ".github/workflows")), "workflow files are not allowed");
});

test("site is fully local and the package has no dependencies", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.type, "module");
  assert.equal(pkg.license, "MIT");
  assert.match(pkg.scripts.test, /node --test/);
  assert.ok(pkg.scripts.build);
  assert.ok(!pkg.dependencies || Object.keys(pkg.dependencies).length === 0);

  const css = read("site/assets/style.css");
  assert.match(css, /@media print/);
  assert.match(css, /\.audit-item/);
  assert.doesNotMatch(css, /@import\s+url\(\s*["']?https?:/i);

  const js = read("site/assets/app.js");
  assert.match(js, /window\.print\(\)/);
  assert.match(js, /data-copy/);
  assert.doesNotMatch(js, /\bfetch\s*\(/);

  for (const page of PAGES) {
    const html = read(page.out);
    assert.doesNotMatch(html, /<(?:script|link)[^>]+(?:src|href)="https?:/i);
  }
});
