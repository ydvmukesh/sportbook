/**
 * CSS variable integrity + design-token hygiene (TOKEN-002).
 * Static analysis only — not a full CSS compiler.
 *
 * Errors (exit 1): legacy patterns from pre-TOKEN-002 checks.
 * Warnings (exit 0): unresolved @theme targets, raw paint in components (TOKEN-001 input).
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const SELF_TEST = process.argv.includes("--self-test");

/** @type {import('node:fs').Dirent[]} */
function listFilesRecursive(dir, pred) {
  /** @type {string[]} */
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (!["node_modules", ".next"].includes(ent.name)) {
        out.push(...listFilesRecursive(p, pred));
      }
    } else if (pred(ent.name)) out.push(p);
  }
  return out;
}

function lineAt(text, index) {
  return text.slice(0, index).split("\n").length;
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

/**
 * @param {string} css
 * @returns {Map<string, { value: string, line: number }>}
 */
function parseCustomPropertyDefs(css, fileRel) {
  const cleaned = stripCssComments(css);
  const map = new Map();
  const re = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;{}]+)\s*;/g;
  let m;
  while ((m = re.exec(cleaned)) !== null) {
    const name = m[1];
    const value = m[2].trim();
    const line = lineAt(css, m.index);
    if (!map.has(name)) map.set(name, { value, line, file: fileRel });
  }
  return map;
}

/** Variables set at runtime or by frameworks — not errors if referenced with fallback. */
const EXTERNAL_THEME_VARS = new Set([
  "--font-roboto",
  "--site-header-actual-height",
]);

/**
 * @param {string} value
 * @returns {{ name: string, fallback: string | null }[]}
 */
function extractVarCalls(value) {
  const out = [];
  const re = /var\(\s*(--[a-zA-Z0-9_-]+)\s*(?:,\s*([^)]+))?\)/g;
  let m;
  while ((m = re.exec(value)) !== null) {
    out.push({ name: m[1], fallback: m[2]?.trim() ?? null });
  }
  return out;
}

/**
 * @param {string} name
 * @param {Map<string, { value: string }>} defs
 * @param {Set<string>} visiting
 * @returns {'resolved' | 'unresolved' | 'external'}
 */
function resolveCustomProp(name, defs, visiting) {
  if (EXTERNAL_THEME_VARS.has(name)) return "external";
  if (!defs.has(name)) return "unresolved";
  if (visiting.has(name)) return "resolved";
  visiting.add(name);
  const value = defs.get(name).value;
  const inner = extractVarCalls(value);
  if (inner.length === 0) {
    visiting.delete(name);
    return "resolved";
  }
  for (const { name: innerName, fallback } of inner) {
    const innerStatus = resolveCustomProp(innerName, defs, visiting);
    if (innerStatus === "unresolved") {
      if (fallback && !fallback.startsWith("var(")) {
        visiting.delete(name);
        return "resolved";
      }
      if (fallback) {
        const fbInner = extractVarCalls(fallback);
        let fbOk = true;
        for (const fb of fbInner) {
          if (resolveCustomProp(fb.name, defs, visiting) === "unresolved" && !fb.fallback) {
            fbOk = false;
          }
        }
        if (fbOk) {
          visiting.delete(name);
          return "resolved";
        }
      }
      visiting.delete(name);
      return "unresolved";
    }
  }
  visiting.delete(name);
  return "resolved";
}

/**
 * @param {string} globalsCss
 * @param {Map<string, { value: string }>} defs
 */
function auditThemeInline(globalsCss, defs) {
  /** @type {import('./check-css-vars.types.js')[]} */
  const findings = [];
  const themeMatch = globalsCss.match(/@theme\s+inline\s*\{([\s\S]*?)\}/);
  if (!themeMatch) {
    findings.push({
      rule: "THEME_BLOCK",
      severity: "error",
      file: "src/app/globals.css",
      line: 1,
      value: "@theme inline",
      classification: "missing-block",
      reason: "@theme inline block not found — cannot verify mappings",
    });
    return findings;
  }
  const block = themeMatch[1];
  const blockStart = globalsCss.indexOf(block);
  const cleaned = stripCssComments(block);
  const declRe = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g;
  let m;
  while ((m = declRe.exec(cleaned)) !== null) {
    const themeKey = m[1];
    const rhs = m[2].trim();
    const line = lineAt(globalsCss, blockStart + m.index);
    const vars = extractVarCalls(rhs);
    if (vars.length === 0) continue;
    for (const { name, fallback } of vars) {
      const status = resolveCustomProp(name, defs, new Set());
      if (status === "external") {
        findings.push({
          rule: "THEME_VAR_EXTERNAL",
          severity: "warning",
          file: "src/app/globals.css",
          line,
          value: `${themeKey} → var(${name}${fallback ? `, ${fallback}` : ""})`,
          classification: "manual-verification",
          reason: `${name} is runtime/framework-owned; confirm fallback covers static builds`,
        });
        continue;
      }
      if (status === "unresolved") {
        if (fallback) {
          const fbStatus =
            fallback.startsWith("var(") ?
              extractVarCalls(fallback).every(
                (fb) => resolveCustomProp(fb.name, defs, new Set()) !== "unresolved",
              )
            : true;
          if (fbStatus) {
            findings.push({
              rule: "THEME_VAR_FALLBACK",
              severity: "warning",
              file: "src/app/globals.css",
              line,
              value: `${themeKey} → var(${name}, …)`,
              classification: "fallback",
              reason: `Primary ${name} not in primitives/tokens; non-var() fallback present`,
            });
            continue;
          }
        }
        findings.push({
          rule: "THEME_VAR_UNDEFINED",
          severity: "warning",
          file: "src/app/globals.css",
          line,
          value: `${themeKey}: var(${name})`,
          classification: "undefined-reference",
          reason: `${name} not declared in src/styles/primitives.css or tokens.css (static trace)`,
        });
      }
    }
  }
  return findings;
}

/** Strip // and block comments outside strings (approximate). */
function stripTsComments(text) {
  let out = "";
  let i = 0;
  let mode = "code";
  let quote = "";
  while (i < text.length) {
    const ch = text[i];
    const next = text[i + 1];
    if (mode === "code") {
      if (ch === "'" || ch === '"' || ch === "`") {
        mode = "string";
        quote = ch;
        out += ch;
        i++;
        continue;
      }
      if (ch === "/" && next === "/") {
        mode = "linecomment";
        i += 2;
        continue;
      }
      if (ch === "/" && next === "*") {
        mode = "blockcomment";
        i += 2;
        continue;
      }
      out += ch;
      i++;
      continue;
    }
    if (mode === "string") {
      out += ch;
      if (ch === "\\") {
        out += next ?? "";
        i += 2;
        continue;
      }
      if (ch === quote) mode = "code";
      i++;
      continue;
    }
    if (mode === "linecomment") {
      if (ch === "\n") {
        out += "\n";
        mode = "code";
      }
      i++;
      continue;
    }
    if (mode === "blockcomment") {
      if (ch === "*" && next === "/") {
        mode = "code";
        i += 2;
        continue;
      }
      if (ch === "\n") out += "\n";
      i++;
      continue;
    }
  }
  return out;
}

const HEX_COLOR =
  /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;
/** Comma-syntax rgb/rgba and Tailwind arbitrary underscore syntax (e.g. rgb(0_0_0/25%)). */
const RGB_COLOR = /rgba?\([^)\]]+\)/gi;

function isUrlFragment(text, index) {
  const before = text.slice(Math.max(0, index - 12), index);
  return /url\s*\(\s*$/i.test(before) || /url\s*\(\s*['"]?\s*$/i.test(before);
}

/** Minimal allow-list — explicit only (TOKEN-001 owns expansion). */
const COLOR_ALLOWLIST = [
  // none by default
];

/**
 * @param {string} fileRel
 * @param {string} text
 */
function scanComponentRawPaint(fileRel, text) {
  /** @type {object[]} */
  const findings = [];
  const stripped = stripTsComments(text);
  const lines = stripped.split("\n");

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    const lineNo = li + 1;

    HEX_COLOR.lastIndex = 0;
    let hm;
    while ((hm = HEX_COLOR.exec(line)) !== null) {
      const val = hm[0];
      const idx = hm.index;
      if (isUrlFragment(line, idx)) continue;
      if (idx > 0 && line[idx - 1] === "[") continue;
      const key = `${fileRel}:${lineNo}:${val}`;
      if (COLOR_ALLOWLIST.some((e) => key.includes(e))) continue;
      findings.push({
        rule: "RAW_HEX",
        severity: "warning",
        file: fileRel,
        line: lineNo,
        value: val,
        classification: "token-candidate",
        reason: "Raw hex in component TSX — review under TOKEN-001 (not necessarily a defect)",
      });
    }

    RGB_COLOR.lastIndex = 0;
    let rm;
    while ((rm = RGB_COLOR.exec(line)) !== null) {
      const val = rm[0];
      if (!/rgba?\(/i.test(val)) continue;
      const inner = val.slice(val.indexOf("(") + 1, -1);
      if (!/[\d_%./]/.test(inner) || /^var\(/i.test(inner.trim())) continue;
      findings.push({
        rule: "RAW_RGB",
        severity: "warning",
        file: fileRel,
        line: lineNo,
        value: val,
        classification: "token-candidate",
        reason: "Raw rgb/rgba in component TSX — review under TOKEN-001",
      });
    }

    const arbitraryHex = /\[(#[0-9a-fA-F]{3,8})\]/g;
    let am;
    while ((am = arbitraryHex.exec(line)) !== null) {
      findings.push({
        rule: "RAW_ARBITRARY_HEX",
        severity: "warning",
        file: fileRel,
        line: lineNo,
        value: am[1],
        classification: "token-candidate",
        reason: "Tailwind arbitrary hex — review under TOKEN-001",
      });
    }

  }
  return findings;
}

// --- Pre-TOKEN-002 error rules (unchanged semantics) ---
const INVALID_VAR = /var\((?!--)[^)]+\)/g;
const LEGACY_SB_VAR = /--sb-/g;
const BROKEN_ARBITRARY =
  /(?:h-|min-h-|w-|min-w-|max-w-|gap-|p-|m-)\[var\((?!--)|var\(\\(?:layout|space|color)/g;
const LEGACY_PALETTE_REF = /hsl\(var\(--(?:gray|bad|primary)-/g;
const PRIMITIVE_PALETTE_IN_COMPONENTS = /--palette-/g;

/** @type {object[]} */
const errors = [];
/** @type {object[]} */
const warnings = [];

function pushError(rule, file, line, value, reason) {
  errors.push({
    rule,
    severity: "error",
    file,
    line,
    value,
    classification: "legacy-violation",
    reason,
  });
}

function walkLegacy(dir) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory() && !["node_modules", ".next"].includes(ent.name)) walkLegacy(p);
    else if (/\.(tsx|ts|css)$/.test(ent.name)) {
      const text = fs.readFileSync(p, "utf8");
      const rel = path.relative(root, p);
      for (const re of [INVALID_VAR, LEGACY_SB_VAR, BROKEN_ARBITRARY]) {
        re.lastIndex = 0;
        let m;
        while ((m = re.exec(text)) !== null) {
          pushError(
            re === INVALID_VAR ? "INVALID_VAR" : re === LEGACY_SB_VAR ? "LEGACY_SB_VAR" : "BROKEN_ARBITRARY",
            rel,
            lineAt(text, m.index),
            m[0],
            "Pre-TOKEN-002 hard check",
          );
        }
      }
    }
  }
}

function walkComponentsPalette(componentsDir) {
  walkComponentsPaletteDir(componentsDir);
}

function walkComponentsPaletteDir(dir) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkComponentsPaletteDir(p);
    else if (/\.(tsx|ts)$/.test(ent.name)) {
      const text = fs.readFileSync(p, "utf8");
      const rel = path.relative(root, p);
      PRIMITIVE_PALETTE_IN_COMPONENTS.lastIndex = 0;
      let m;
      while ((m = PRIMITIVE_PALETTE_IN_COMPONENTS.exec(text)) !== null) {
        pushError(
          "PALETTE_IN_COMPONENT",
          rel,
          lineAt(text, m.index),
          m[0],
          "use @theme utilities or var(--color-*), not --palette-* in components",
        );
      }
    }
  }
}

function auditTokensLegacyPalette(tokensPath) {
  if (!fs.existsSync(tokensPath)) return;
  const tokens = fs.readFileSync(tokensPath, "utf8");
  LEGACY_PALETTE_REF.lastIndex = 0;
  let m;
  while ((m = LEGACY_PALETTE_REF.exec(tokens)) !== null) {
    pushError(
      "LEGACY_PALETTE_REF",
      "src/styles/tokens.css",
      lineAt(tokens, m.index),
      m[0],
      "use primitives.css, not reference-palette HSL refs",
    );
  }
}

function findingKey(f) {
  return `${f.rule}|${f.file}|${f.line}|${f.value}`;
}

function dedupe(findings) {
  const seen = new Set();
  const out = [];
  for (const f of findings) {
    const k = findingKey(f);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(f);
  }
  return out.sort((a, b) =>
    a.file === b.file ? a.line - b.line || a.rule.localeCompare(b.rule) : a.file.localeCompare(b.file),
  );
}

function normalizeRel(p) {
  return p.split(path.sep).join("/");
}

function formatFinding(f) {
  return `[${f.rule}] ${f.severity} ${normalizeRel(f.file)}:${f.line} — ${f.value} (${f.classification}: ${f.reason})`;
}

function runCheck(projectRoot = root) {
  errors.length = 0;
  warnings.length = 0;

  const dirs = [path.join(projectRoot, "src"), path.join(projectRoot, "tests")];
  const componentsDir = path.join(projectRoot, "src", "components");
  const tokensPath = path.join(projectRoot, "src/styles/tokens.css");
  const primitivesPath = path.join(projectRoot, "src/styles/primitives.css");
  const globalsPath = path.join(projectRoot, "src/app/globals.css");

  for (const d of dirs) walkLegacy(d);
  walkComponentsPalette(componentsDir);
  auditTokensLegacyPalette(tokensPath);

  const defs = new Map();
  for (const [file, rel] of [
    [primitivesPath, "src/styles/primitives.css"],
    [tokensPath, "src/styles/tokens.css"],
  ]) {
    if (!fs.existsSync(file)) {
      pushError("MISSING_INPUT", rel, 1, rel, "Required stylesheet missing");
      continue;
    }
    for (const [name, meta] of parseCustomPropertyDefs(fs.readFileSync(file, "utf8"), rel)) {
      if (!defs.has(name)) defs.set(name, { value: meta.value });
    }
  }

  if (fs.existsSync(globalsPath)) {
    warnings.push(...auditThemeInline(fs.readFileSync(globalsPath, "utf8"), defs));
  } else {
    pushError("MISSING_INPUT", "src/app/globals.css", 1, "globals.css", "Required for @theme audit");
  }

  const componentTsx = listFilesRecursive(componentsDir, (n) => n.endsWith(".tsx"));
  for (const abs of componentTsx) {
    const rel = path.relative(projectRoot, abs);
    warnings.push(...scanComponentRawPaint(rel, fs.readFileSync(abs, "utf8")));
  }

  const dedupedErrors = dedupe(errors);
  const dedupedWarnings = dedupe(warnings);

  return {
    errors: dedupedErrors,
    warnings: dedupedWarnings,
    filesInspected: {
      legacyWalk: dirs,
      componentTsx: componentTsx.length,
      stylesheets: [primitivesPath, tokensPath, globalsPath].filter((p) => fs.existsSync(p)).length,
    },
  };
}

function printReport(result) {
  const themeUndefined = result.warnings.filter((w) => w.rule === "THEME_VAR_UNDEFINED");
  const hex = result.warnings.filter((w) => w.rule === "RAW_HEX" || w.rule === "RAW_ARBITRARY_HEX");
  const rgb = result.warnings.filter((w) => w.rule === "RAW_RGB" || w.rule === "RAW_ARBITRARY_RGB");
  const exceptions = result.warnings.filter((w) => w.classification === "manual-verification" || w.classification === "fallback");

  if (result.errors.length > 0) {
    console.error("CSS variable check failed (errors):\n");
    for (const f of result.errors) console.error(`  ${formatFinding(f)}`);
  }

  if (result.warnings.length > 0) {
    console.warn("\nCSS variable warnings (TOKEN-002 — do not fail CI):\n");
    for (const f of result.warnings) console.warn(`  ${formatFinding(f)}`);
  }

  console.log("\ncheck:css-vars summary");
  console.log(`  files inspected: legacy walk src+tests; ${result.filesInspected.componentTsx} component TSX; ${result.filesInspected.stylesheets} stylesheets`);
  console.log(`  errors: ${result.errors.length}`);
  console.log(`  warnings: ${result.warnings.length}`);
  console.log(`  undefined @theme references: ${themeUndefined.length}`);
  console.log(`  raw hex occurrences: ${hex.length}`);
  console.log(`  raw rgb/rgba occurrences: ${rgb.length}`);
  console.log(`  external/fallback @theme notes: ${exceptions.length}`);
  console.log(`  allow-listed exceptions: ${COLOR_ALLOWLIST.length}`);
  console.log(`  exit: ${result.errors.length > 0 ? 1 : 0}`);

  if (result.errors.length === 0 && result.warnings.length === 0) {
    console.log("check:css-vars OK");
  }
}

function runSelfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "css-vars-selftest-"));
  const src = path.join(tmp, "src");
  const components = path.join(src, "components");
  const styles = path.join(src, "styles");
  const app = path.join(src, "app");
  fs.mkdirSync(components, { recursive: true });
  fs.mkdirSync(styles, { recursive: true });
  fs.mkdirSync(app, { recursive: true });
  fs.mkdirSync(path.join(tmp, "tests"), { recursive: true });

  fs.writeFileSync(
    path.join(styles, "primitives.css"),
    `:root { --palette-navy-page: #1c4268; }\n`,
  );
  fs.writeFileSync(
    path.join(styles, "tokens.css"),
    `:root { --color-page-bg: var(--palette-navy-page); --color-missing: var(--not-defined); }\n`,
  );
  fs.writeFileSync(
    path.join(app, "globals.css"),
    `@import "tailwindcss";\n@theme inline {\n  --color-page: var(--color-page-bg);\n  --color-bad: var(--color-typo);\n}\n`,
  );
  fs.writeFileSync(
    path.join(components, "good.tsx"),
    `export const Good = () => <div className="bg-page text-md" />;\n`,
  );
  fs.writeFileSync(
    path.join(components, "bad.tsx"),
    `// #ff00ff in comment\nexport const Bad = () => <div className="bg-[#112233]" style={{ color: 'rgb(1,2,3)' }} />;\n`,
  );
  fs.writeFileSync(path.join(components, "palette.tsx"), `const x = "--palette-primary";\n`);

  const prevRoot = root;
  /** @type {boolean[]} */
  const checks = [];

  try {
    const result = runCheck(tmp);
    checks.push(result.errors.some((e) => e.rule === "PALETTE_IN_COMPONENT"));
    checks.push(result.warnings.some((w) => w.rule === "THEME_VAR_UNDEFINED" && w.value.includes("--color-typo")));
    checks.push(result.warnings.some((w) => w.rule === "RAW_ARBITRARY_HEX"));
    checks.push(result.warnings.some((w) => w.rule === "RAW_RGB"));
    checks.push(!result.warnings.some((w) => w.value === "#ff00ff"));
    checks.push(result.errors.length >= 1);
    checks.push(result.errors.length >= 1 ? result.errors.some((e) => e.rule === "PALETTE_IN_COMPONENT") : false);

    const validOnly = runCheck(prevRoot);
    checks.push(validOnly.errors.length === 0);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  const passed = checks.filter(Boolean).length;
  const total = checks.length;
  console.log(`self-test: ${passed}/${total} checks passed`);
  if (passed !== total) process.exit(1);
}

if (SELF_TEST) {
  runSelfTest();
} else {
  const result = runCheck(root);
  printReport(result);
  process.exit(result.errors.length > 0 ? 1 : 0);
}