import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const docsDir = path.join(root, "docs");
const siteDir = path.join(root, "site");

const DOCS = [
  {
    slug: "index",
    source: "docs/index.md",
    out: "site/index.html",
    nav: "Start here",
    eyebrow: "Start here",
  },
  {
    slug: "midnight-guest-messages",
    source: "docs/midnight-guest-messages.md",
    out: "site/docs/midnight-guest-messages.html",
    nav: "Midnight messages",
    eyebrow: "Chapter 1",
  },
  {
    slug: "turnover-checklists",
    source: "docs/turnover-checklists.md",
    out: "site/docs/turnover-checklists.html",
    nav: "Turnovers",
    eyebrow: "Chapter 2",
  },
  {
    slug: "listing-copy-and-audit",
    source: "docs/listing-copy-and-audit.md",
    out: "site/docs/listing-copy-and-audit.html",
    nav: "Listing copy",
    eyebrow: "Chapter 3",
  },
  {
    slug: "local-rules-and-privacy",
    source: "docs/local-rules-and-privacy.md",
    out: "site/docs/local-rules-and-privacy.html",
    nav: "Rules + privacy",
    eyebrow: "Chapter 4",
  },
  {
    slug: "review-responses",
    source: "docs/review-responses.md",
    out: "site/docs/review-responses.html",
    nav: "Reviews",
    eyebrow: "Chapter 5",
  },
];

const PRINTABLES = [
  { label: "Turnover checklist", file: "site/print/turnover-checklist.html" },
  { label: "Restock and par sheet", file: "site/print/restock-sheet.html" },
  { label: "Listing audit", file: "site/print/listing-audit.html" },
  { label: "Midnight quick card", file: "site/print/midnight-quick-card.html" },
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/"/g, "&quot;");
}

function stripInline(value) {
  return String(value)
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function relLink(fromFile, toFile) {
  if (path.resolve(fromFile) === path.resolve(toFile)) {
    return path.basename(toFile);
  }
  return path
    .relative(path.dirname(fromFile), toFile)
    .split(path.sep)
    .join("/");
}

function slugify(text) {
  return stripInline(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function inline(raw, rewriteHref) {
  const codes = [];
  const links = [];
  let text = String(raw);

  text = text.replace(/`([^`]+)`/g, (match, code) => {
    codes.push(code);
    return `\u0001C${codes.length - 1}\u0001`;
  });

  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, href) => {
    links.push({ label, href });
    return `\u0001L${links.length - 1}\u0001`;
  });

  text = escapeHtml(text);
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");

  text = text.replace(/\u0001L(\d+)\u0001/g, (match, index) => {
    const link = links[Number(index)];
    const label = escapeHtml(link.label)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    const href = rewriteHref ? rewriteHref(link.href) : link.href;
    return `<a href="${escapeAttr(href)}">${label}</a>`;
  });

  text = text.replace(/\u0001C(\d+)\u0001/g, (match, index) => {
    return `<code>${escapeHtml(codes[Number(index)])}</code>`;
  });

  return text;
}

function isTableSeparator(line) {
  return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
}

function splitRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isBlockStart(line) {
  return (
    /^#{1,4}\s+/.test(line) ||
    /^```/.test(line) ||
    /^>\s?/.test(line) ||
    /^\s*([-*]|\d+\.)\s+/.test(line) ||
    /^(-{3,}|\*{3,})\s*$/.test(line)
  );
}

function parseMarkdown(markdown) {
  const lines = String(markdown).replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    const fence = line.match(/^```(\w*)\s*$/);
    if (fence) {
      const language = fence[1];
      const buffer = [];
      i += 1;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        buffer.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: "code", language, text: buffer.join("\n") });
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      blocks.push({
        type: "heading",
        level: heading[1].length,
        text: heading[2].trim(),
      });
      i += 1;
      continue;
    }

    if (/^(-{3,}|\*{3,})\s*$/.test(line)) {
      blocks.push({ type: "hr" });
      i += 1;
      continue;
    }

    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = splitRow(line);
      const rows = [];
      i += 2;
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        rows.push(splitRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    if (/^>\s?/.test(line)) {
      const buffer = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buffer.push(lines[i].replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push({ type: "quote", text: buffer.join(" ") });
      continue;
    }

    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const items = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, "").trim());
        i += 1;
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }

    const buffer = [line.trim()];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !isBlockStart(lines[i]) &&
      !(lines[i].includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      buffer.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: "paragraph", text: buffer.join(" ") });
  }

  return blocks;
}

function assignHeadingIds(blocks) {
  const used = new Map();
  for (const block of blocks) {
    if (block.type !== "heading") continue;
    const base = slugify(block.text) || "section";
    const count = used.get(base) || 0;
    used.set(base, count + 1);
    block.id = count === 0 ? base : `${base}-${count + 1}`;
  }
  return blocks;
}

function renderBlocks(blocks, rewriteHref, outputFile) {
  return blocks
    .map((block) => {
      if (block.type === "heading") {
        const level = Math.min(block.level, 4);
        return `<h${level} id="${escapeAttr(block.id)}">${inline(
          block.text,
          rewriteHref,
        )}</h${level}>`;
      }

      if (block.type === "paragraph") {
        return `<p>${inline(block.text, rewriteHref)}</p>`;
      }

      if (block.type === "code") {
        const language = block.language ? escapeAttr(block.language) : "text";
        const languageClass = block.language
          ? ` class="language-${escapeAttr(block.language)}"`
          : "";
        return `<div class="code-card">
  <div class="code-head"><span>${language}</span><button class="copy-button" type="button" data-copy>Copy</button></div>
  <pre><code${languageClass}>${escapeHtml(block.text)}</code></pre>
</div>`;
      }

      if (block.type === "quote") {
        return `<blockquote><p>${inline(block.text, rewriteHref)}</p></blockquote>`;
      }

      if (block.type === "list") {
        const tag = block.ordered ? "ol" : "ul";
        const items = block.items
          .map((item) => `<li>${inline(item, rewriteHref)}</li>`)
          .join("\n");
        return `<${tag}>\n${items}\n</${tag}>`;
      }

      if (block.type === "table") {
        const headers = block.headers
          .map((cell) => `<th scope="col">${inline(cell, rewriteHref)}</th>`)
          .join("");
        const rows = block.rows
          .map((row) => {
            const cells = row
              .map((cell) => `<td>${inline(cell, rewriteHref)}</td>`)
              .join("");
            return `<tr>${cells}</tr>`;
          })
          .join("\n");
        return `<div class="table-wrap"><table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table></div>`;
      }

      if (block.type === "hr") {
        return "<hr>";
      }

      return "";
    })
    .join("\n\n");
}

function countWords(markdown) {
  const text = String(markdown)
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[|#>*_`~-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text ? text.split(" ").length : 0;
}

function pageDescription(title) {
  return `${title} — a plain-English, local-first guide for small Airbnb and Vrbo hosts.`;
}

function renderNav(activeOut, outFile) {
  return DOCS.map((doc) => {
    const target = path.join(root, doc.out);
    const href = relLink(outFile, target);
    const current =
      path.resolve(target) === path.resolve(outFile)
        ? ' aria-current="page" class="is-active"'
        : "";
    return `<a href="${escapeAttr(href)}"${current}>${escapeHtml(doc.nav)}</a>`;
  }).join("\n        ");
}

function renderToc(blocks, outFile) {
  const headings = blocks.filter(
    (block) => block.type === "heading" && (block.level === 2 || block.level === 3),
  );

  const items = headings
    .map((block) => {
      const sub = block.level === 3 ? ' class="toc-sub"' : "";
      return `<li${sub}><a href="#${escapeAttr(block.id)}">${escapeHtml(
        stripInline(block.text),
      )}</a></li>`;
    })
    .join("\n");

  const printables = PRINTABLES.map((item) => {
    const href = relLink(outFile, path.join(root, item.file));
    return `<li><a href="${escapeAttr(href)}">${escapeHtml(item.label)}</a></li>`;
  }).join("\n");

  const tocNav =
    headings.length >= 2
      ? `<div class="toc-card">
      <p class="toc-title">On this page</p>
      <nav aria-label="On this page"><ol>${items}</ol></nav>
    </div>`
      : "";

  return `<aside class="toc" aria-label="Page tools">
    ${tocNav}
    <div class="toc-card toc-print">
      <p class="toc-title">Printables</p>
      <ul>${printables}</ul>
      <p class="toc-note">Open, print, and keep a copy in your cleaning bin.</p>
    </div>
  </aside>`;
}

function renderDoc(doc, markdown) {
  const sourceFile = path.join(root, doc.source);
  const outFile = path.join(root, doc.out);
  const blocks = assignHeadingIds(parseMarkdown(markdown));

  const rewriteHref = (href) => {
    if (!href || /^(https?:|mailto:|tel:|#|\/)/i.test(href)) return href;
    const hashIndex = href.indexOf("#");
    const pathPart = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
    const hash = hashIndex >= 0 ? href.slice(hashIndex) : "";
    if (!pathPart) return href;

    const targetAbs = path.resolve(path.dirname(sourceFile), pathPart);
    let targetOut = null;

    if (
      targetAbs.endsWith(".md") &&
      (targetAbs === docsDir || targetAbs.startsWith(docsDir + path.sep))
    ) {
      const base = path.basename(targetAbs, ".md");
      targetOut =
        base === "index"
          ? path.join(siteDir, "index.html")
          : path.join(siteDir, "docs", `${base}.html`);
    } else if (
      targetAbs.startsWith(path.join(siteDir, "print") + path.sep) &&
      targetAbs.endsWith(".html")
    ) {
      targetOut = targetAbs;
    }

    if (!targetOut) return href;
    return relLink(outFile, targetOut) + hash;
  };

  const h1 = blocks.find((block) => block.type === "heading" && block.level === 1);
  const title = h1 ? stripInline(h1.text) : doc.nav;
  const content = renderBlocks(blocks, rewriteHref, outFile);
  const words = countWords(markdown);
  const minutes = Math.max(1, Math.round(words / 220));
  const homeHref = relLink(outFile, path.join(siteDir, "index.html"));
  const styleHref = relLink(outFile, path.join(siteDir, "assets/style.css"));
  const scriptHref = relLink(outFile, path.join(siteDir, "assets/app.js"));
  const nav = renderNav(doc.out, outFile);
  const toc = renderToc(blocks, outFile);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} | Midnight Host Manual</title>
  <meta name="description" content="${escapeAttr(pageDescription(title))}">
  <meta name="theme-color" content="#123c3a">
  <link rel="stylesheet" href="${escapeAttr(styleHref)}">
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="${escapeAttr(homeHref)}">
        <span class="brand-mark" aria-hidden="true">MH</span>
        <span class="brand-text"><strong>Midnight Host Manual</strong><small>Calm answers, clean turnovers</small></span>
      </a>
      <nav class="site-nav" aria-label="Main">
        ${nav}
      </nav>
    </div>
  </header>
  <main id="main" class="wrap page">
    <div class="page-grid${toc ? " with-toc" : ""}">
      <article class="prose">
        <p class="eyebrow">${escapeHtml(doc.eyebrow)} · ${words.toLocaleString("en-US")} words · about ${minutes} min</p>
        ${content}
      </article>
      ${toc}
    </div>
  </main>
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <p><strong>Midnight Host Manual</strong> — plain-English help for small Airbnb and Vrbo hosts.</p>
      <p class="footer-links">${PRINTABLES.map((item) => {
        const href = relLink(outFile, path.join(root, item.file));
        return `<a href="${escapeAttr(href)}">${escapeHtml(item.label)}</a>`;
      }).join(" · ")}</p>
      <p class="footer-note">Educational content only — not legal, tax, insurance, or safety advice. Verify local rules with official sources. Built by Asdale Dynamics, LLC. Content © 2026 Asdale Dynamics, LLC; site code is MIT licensed.</p>
    </div>
  </footer>
  <script src="${escapeAttr(scriptHref)}" defer></script>
</body>
</html>
`;
}

function main() {
  const siteDocsDir = path.join(siteDir, "docs");
  fs.mkdirSync(siteDocsDir, { recursive: true });

  for (const doc of DOCS) {
    const sourceFile = path.join(root, doc.source);
    if (!fs.existsSync(sourceFile)) {
      throw new Error(`Missing source document: ${doc.source}`);
    }
    const markdown = fs.readFileSync(sourceFile, "utf8");
    const html = renderDoc(doc, markdown);
    const outFile = path.join(root, doc.out);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, html);
    console.log(`built ${doc.out} (${countWords(markdown)} words)`);
  }

  for (const item of PRINTABLES) {
    if (!fs.existsSync(path.join(root, item.file))) {
      throw new Error(`Missing printable: ${item.file}`);
    }
  }

  console.log(`done: ${DOCS.length} guide pages and ${PRINTABLES.length} printables`);
}

main();
