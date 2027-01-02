#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIRS = ['app', 'components', 'lib'];
const EXTS = new Set(['.ts', '.tsx']);

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', '.next', '.git'].includes(entry.name)) continue;
      out.push(...walk(full));
    } else if (EXTS.has(path.extname(entry.name))) {
      out.push(full);
    }
  }
  return out;
}

function lineFromIndex(text, index) {
  let line = 1;
  for (let i = 0; i < index; i++) if (text.charCodeAt(i) === 10) line++;
  return line;
}

function getLineText(text, lineNumber) {
  const lines = text.split(/\r?\n/);
  return lines[lineNumber - 1] ?? '';
}

// Find quoted string literal segments (', ", `) while skipping comments.
// Returns array of { start, end, quote, value } where start/end are indices in text.
function findStringLiterals(text) {
  const literals = [];
  let i = 0;
  let state = 'code'; // code | lineComment | blockComment | single | double | template | templateExpr
  let start = -1;
  let quote = '';
  let templateDepth = 0; // brace depth inside ${} in template
  const templateStack = [];

  while (i < text.length) {
    const ch = text[i];
    const next = text[i + 1];

    if (state === 'lineComment') {
      if (ch === '\n') state = 'code';
      i++;
      continue;
    }
    if (state === 'blockComment') {
      if (ch === '*' && next === '/') {
        state = 'code';
        i += 2;
        continue;
      }
      i++;
      continue;
    }
    if (state === 'single' || state === 'double') {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if ((state === 'single' && ch === "'") || (state === 'double' && ch === '"')) {
        literals.push({ start, end: i + 1, quote, value: text.slice(start + 1, i) });
        state = 'code';
        i++;
        continue;
      }
      if (ch === '\n') {
        // Unterminated; bail out of string to avoid cascading.
        state = 'code';
        i++;
        continue;
      }
      i++;
      continue;
    }
    if (state === 'template') {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === '`') {
        literals.push({ start, end: i + 1, quote: '`', value: text.slice(start + 1, i) });
        state = 'code';
        i++;
        continue;
      }
      if (ch === '$' && next === '{') {
        // Pause this template literal; parse code inside ${...}
        templateStack.push({ start, quote: '`' });
        state = 'templateExpr';
        templateDepth = 1;
        i += 2;
        continue;
      }
      i++;
      continue;
    }
    if (state === 'templateExpr') {
      if (ch === '/' && next === '/') {
        state = 'lineCommentInExpr';
        i += 2;
        continue;
      }
      if (ch === '/' && next === '*') {
        state = 'blockCommentInExpr';
        i += 2;
        continue;
      }
      if (ch === "'") { state = 'singleInExpr'; quote = "'"; start = i; i++; continue; }
      if (ch === '"') { state = 'doubleInExpr'; quote = '"'; start = i; i++; continue; }
      if (ch === '`') { state = 'templateInExpr'; quote = '`'; start = i; i++; continue; }
      if (ch === '{') { templateDepth++; i++; continue; }
      if (ch === '}') {
        templateDepth--;
        if (templateDepth === 0) {
          // Resume the outer template literal
          const outer = templateStack.pop();
          start = outer.start;
          quote = '`';
          state = 'template';
          i++;
          continue;
        }
        i++;
        continue;
      }
      i++;
      continue;
    }
    if (state === 'lineCommentInExpr') {
      if (ch === '\n') state = 'templateExpr';
      i++; continue;
    }
    if (state === 'blockCommentInExpr') {
      if (ch === '*' && next === '/') { state = 'templateExpr'; i += 2; continue; }
      i++; continue;
    }
    if (state === 'singleInExpr' || state === 'doubleInExpr') {
      if (ch === '\\') { i += 2; continue; }
      if ((state === 'singleInExpr' && ch === "'") || (state === 'doubleInExpr' && ch === '"')) {
        literals.push({ start, end: i + 1, quote, value: text.slice(start + 1, i) });
        state = 'templateExpr';
        i++; continue;
      }
      if (ch === '\n') { state = 'templateExpr'; i++; continue; }
      i++; continue;
    }
    if (state === 'templateInExpr') {
      if (ch === '\\') { i += 2; continue; }
      if (ch === '`') {
        literals.push({ start, end: i + 1, quote: '`', value: text.slice(start + 1, i) });
        state = 'templateExpr';
        i++; continue;
      }
      if (ch === '$' && next === '{') {
        // nested template expression inside nested template - keep simple: count braces
        // Push a marker by reusing templateStack with a nested marker
        templateStack.push({ start, quote: '`', nested: true });
        // We stay in templateInExpr but need to track depth for this nested expr.
        // Simplify: treat as entering templateExpr with depth 1 but remember nested.
        state = 'templateExpr';
        templateDepth = 1;
        i += 2;
        continue;
      }
      i++; continue;
    }

    // code state
    if (ch === '/' && next === '/') { state = 'lineComment'; i += 2; continue; }
    if (ch === '/' && next === '*') { state = 'blockComment'; i += 2; continue; }
    if (ch === "'") { state = 'single'; quote = "'"; start = i; i++; continue; }
    if (ch === '"') { state = 'double'; quote = '"'; start = i; i++; continue; }
    if (ch === '`') { state = 'template'; quote = '`'; start = i; i++; continue; }
    i++;
  }

  // Handle unterminated template
  if (state === 'template' && start >= 0) {
    literals.push({ start, end: text.length, quote: '`', value: text.slice(start + 1) });
  }

  return literals;
}

function hasBadQuestionRun(value) {
  // 3+ consecutive question marks inside the literal value.
  return /\?{3,}/.test(value);
}

// Catches UTF-8 bytes decoded as Latin-1/CP1252 (e.g. "â€”", "Ã...", "Â...")
const MOJIBAKE_RE = /\u00E2\u20AC|[\u00C2\u00C3][\u0080-\u00BF]/;

const files = DIRS.flatMap((dir) => {
  const full = path.join(ROOT, dir);
  return fs.existsSync(full) ? walk(full) : [];
}).sort();

const problems = [];

for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');

  if (text.includes('\uFFFD')) {
    // Report lines containing FFFD
    const lines = text.split(/\r?\n/);
    for (let idx = 0; idx < lines.length; idx++) {
      if (lines[idx].includes('\uFFFD')) {
        problems.push({ file: rel, line: idx + 1, reason: 'contains U+FFFD replacement character', text: lines[idx].trim() });
      }
    }
  }

  if (MOJIBAKE_RE.test(text)) {
    const lines = text.split(/\r?\n/);
    for (let idx = 0; idx < lines.length; idx++) {
      if (MOJIBAKE_RE.test(lines[idx])) {
        problems.push({ file: rel, line: idx + 1, reason: 'contains likely mojibake (UTF-8 read as Latin-1)', text: lines[idx].trim() });
      }
    }
  }

  const literals = findStringLiterals(text);
  for (const lit of literals) {
    if (!hasBadQuestionRun(lit.value)) continue;
    const line = lineFromIndex(text, lit.start);
    const lineText = getLineText(text, line).trim();
    problems.push({ file: rel, line, reason: 'string literal contains "???" (3+ question marks)', text: lineText });
  }
}

if (problems.length > 0) {
  console.error('check-text: FAILED');
  for (const p of problems) {
    console.error(`- ${p.file}:${p.line} ${p.reason}`);
    console.error(`  ${p.text.slice(0, 300)}`);
  }
  console.error(`\nFound ${problems.length} problem(s) in ${files.length} scanned file(s).`);
  process.exit(1);
}

console.log(`check-text: OK (${files.length} files)`);
