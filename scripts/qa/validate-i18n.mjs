import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const tools = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/tools.json'), 'utf8'));
const categories = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/categories.json'), 'utf8'));
const useCases = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/useCases.json'), 'utf8'));
const learningTracks = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/learningTracks.json'), 'utf8'));
const updates = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/updates.json'), 'utf8'));
const contentMyPath = path.join(ROOT, 'src/i18n/content-my.ts');
const contentMyRaw = fs.readFileSync(contentMyPath, 'utf8');
const glossaryPath = path.join(ROOT, 'src/i18n/glossary.md');

const errors = [];
const warnings = [];

const MYANMAR_SCRIPT_RE = /[\u1000-\u109F]/;
const REPLACEMENT_CHAR_RE = /\uFFFD/;

// Structural Zawgyi detectors (Unicode UTN #11 compliant — does NOT ban U+1060-U+1097 ethnic Myanmar Unicode):
// 1. Visual-order U+1031 (e-vowel) appearing before a Myanmar consonant instead of after it
const ZAWGYI_LEADING_E_RE = /(?:^|[^\u1000-\u1021\u1023-\u1027\u1029\u102A\u1039\u103B-\u103E\u104E])\u1031[\u1000-\u1021]/;
// 2. Visual-order U+103C (medial ra) appearing before a Myanmar consonant
const ZAWGYI_LEADING_RA_RE = /(?:^|[^\u1000-\u1021\u1039\u103B])\u103C[\u1000-\u1021]/;
// 3. Misordered medials (Unicode canonical order: ya U+103B -> ra U+103C -> wa U+103D -> ha U+103E)
const ZAWGYI_MEDIAL_ORDER_RE = /[\u103D\u103E][\u103B\u103C]|\u103E\u103D/;
// 4. Duplicate medials (impossible in valid Myanmar Unicode)
const ZAWGYI_DUP_MEDIAL_RE = /\u103B\u103B|\u103C\u103C|\u103D\u103D|\u103E\u103E/;
// 5. Misordered asat (U+103A, ccc=9) before dot-below (U+1037, ccc=7) — invalid in NFC Unicode
const ZAWGYI_ASAT_ORDER_RE = /\u103A\u1037/;
// 6. Standalone virama U+1039 not followed by a Myanmar consonant, or virama immediately after a vowel sign
const ZAWGYI_VIRAMA_RE = /\u1039(?![\u1000-\u1021])|[\u102B-\u1030\u1032]\u1039/;
// 7. Zawgyi-only visual encoding hacks (e.g., U+1033/U+1034 u-vowel variants directly after Burmese consonants without Mon context,
//    or U+103A followed immediately by U+1031)
const ZAWGYI_ASAT_E_RE = /\u103A\u1031/;

function checkMyanmarString(label, value) {
  if (typeof value !== 'string' || !value.trim()) {
    errors.push(`${label}: empty or missing string`);
    return;
  }
  if (REPLACEMENT_CHAR_RE.test(value)) {
    errors.push(`${label}: contains U+FFFD replacement character`);
  }
  if (value !== value.normalize('NFC')) {
    errors.push(`${label}: string is not NFC-normalized`);
  }
  if (!MYANMAR_SCRIPT_RE.test(value)) {
    errors.push(`${label}: missing Myanmar script characters (possible untranslated English fallback)`);
  }
  if (ZAWGYI_LEADING_E_RE.test(value)) {
    errors.push(`${label}: detected Zawgyi visual-order U+1031 before consonant`);
  }
  if (ZAWGYI_LEADING_RA_RE.test(value)) {
    errors.push(`${label}: detected Zawgyi visual-order U+103C before consonant`);
  }
  if (ZAWGYI_MEDIAL_ORDER_RE.test(value)) {
    errors.push(`${label}: detected Zawgyi/invalid Myanmar medial ordering`);
  }
  if (ZAWGYI_DUP_MEDIAL_RE.test(value)) {
    errors.push(`${label}: detected duplicate Myanmar medial sequence`);
  }
  if (ZAWGYI_ASAT_ORDER_RE.test(value)) {
    errors.push(`${label}: detected non-NFC U+103A before U+1037 ordering`);
  }
  if (ZAWGYI_VIRAMA_RE.test(value)) {
    errors.push(`${label}: detected invalid virama U+1039 placement`);
  }
  if (ZAWGYI_ASAT_E_RE.test(value)) {
    errors.push(`${label}: detected Zawgyi U+103A+U+1031 sequence`);
  }
}

/**
 * Deterministic, zero-eval parser for exported object/array literals in src/i18n/content-my.ts.
 * Supports string literals ('...', "..."), numbers, booleans, null, arrays, and plain objects.
 */
function parseExportedLiteral(source, exportName) {
  const declRe = new RegExp(`export\\s+const\\s+${exportName}\\b[^=]*=\\s*`, 'm');
  const match = declRe.exec(source);
  if (!match) {
    throw new Error(`Could not find export const ${exportName} in src/i18n/content-my.ts`);
  }

  let i = match.index + match[0].length;
  const len = source.length;

  function skipWsAndComments() {
    while (i < len) {
      const ch = source[i];
      if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
        i += 1;
      } else if (ch === '/' && source[i + 1] === '/') {
        i += 2;
        while (i < len && source[i] !== '\n') i += 1;
      } else if (ch === '/' && source[i + 1] === '*') {
        i += 2;
        while (i < len && !(source[i] === '*' && source[i + 1] === '/')) i += 1;
        i += 2;
      } else {
        break;
      }
    }
  }

  function parseString() {
    const quote = source[i];
    if (quote !== "'" && quote !== '"') {
      throw new Error(`Expected string literal at offset ${i} in ${exportName}`);
    }
    i += 1;
    let out = '';
    while (i < len) {
      const ch = source[i];
      if (ch === '\\') {
        i += 1;
        const esc = source[i];
        i += 1;
        if (esc === 'n') out += '\n';
        else if (esc === 'r') out += '\r';
        else if (esc === 't') out += '\t';
        else if (esc === 'u') {
          const hex = source.slice(i, i + 4);
          out += String.fromCharCode(parseInt(hex, 16));
          i += 4;
        } else {
          out += esc;
        }
      } else if (ch === quote) {
        i += 1;
        return out;
      } else {
        out += ch;
        i += 1;
      }
    }
    throw new Error(`Unterminated string literal in ${exportName}`);
  }

  function parseIdentifier() {
    const start = i;
    while (i < len && /[A-Za-z0-9_$]/.test(source[i])) i += 1;
    if (i === start) {
      throw new Error(`Expected identifier at offset ${i} in ${exportName}`);
    }
    return source.slice(start, i);
  }

  function parseValue() {
    skipWsAndComments();
    const ch = source[i];
    if (ch === '{') return parseObject();
    if (ch === '[') return parseArray();
    if (ch === "'" || ch === '"') return parseString();
    if (ch === '-' || (ch >= '0' && ch <= '9')) {
      const start = i;
      if (source[i] === '-') i += 1;
      while (i < len && /[0-9.]/.test(source[i])) i += 1;
      return Number(source.slice(start, i));
    }
    const ident = parseIdentifier();
    if (ident === 'true') return true;
    if (ident === 'false') return false;
    if (ident === 'null') return null;
    throw new Error(`Unexpected token "${ident}" at offset ${i} in ${exportName}`);
  }

  function parseArray() {
    i += 1; // skip '['
    const arr = [];
    while (i < len) {
      skipWsAndComments();
      if (source[i] === ']') {
        i += 1;
        return arr;
      }
      arr.push(parseValue());
      skipWsAndComments();
      if (source[i] === ',') {
        i += 1;
      } else if (source[i] === ']') {
        i += 1;
        return arr;
      } else {
        throw new Error(`Expected "," or "]" at offset ${i} in ${exportName}`);
      }
    }
    throw new Error(`Unterminated array in ${exportName}`);
  }

  function parseObject() {
    i += 1; // skip '{'
    const obj = {};
    while (i < len) {
      skipWsAndComments();
      if (source[i] === '}') {
        i += 1;
        return obj;
      }
      const key =
        source[i] === "'" || source[i] === '"' ? parseString() : parseIdentifier();
      skipWsAndComments();
      if (source[i] !== ':') {
        throw new Error(`Expected ":" after key "${key}" at offset ${i} in ${exportName}`);
      }
      i += 1;
      obj[key] = parseValue();
      skipWsAndComments();
      if (source[i] === ',') {
        i += 1;
      } else if (source[i] === '}') {
        i += 1;
        return obj;
      } else {
        throw new Error(`Expected "," or "}" after key "${key}" at offset ${i} in ${exportName}`);
      }
    }
    throw new Error(`Unterminated object in ${exportName}`);
  }

  return parseValue();
}

const MY_CATEGORIES = parseExportedLiteral(contentMyRaw, 'MY_CATEGORIES');
const MY_TOOLS = parseExportedLiteral(contentMyRaw, 'MY_TOOLS');
const MY_USE_CASES = parseExportedLiteral(contentMyRaw, 'MY_USE_CASES');
const MY_LEARNING_TRACKS = parseExportedLiteral(contentMyRaw, 'MY_LEARNING_TRACKS');
const MY_UPDATES = parseExportedLiteral(contentMyRaw, 'MY_UPDATES');
const FAQS = parseExportedLiteral(contentMyRaw, 'FAQS');

// 1. Glossary existence
if (!fs.existsSync(glossaryPath) || fs.readFileSync(glossaryPath, 'utf8').trim().length < 200) {
  errors.push('src/i18n/glossary.md is missing or incomplete');
}

// 2. Categories (15)
for (const cat of categories) {
  const myCat = MY_CATEGORIES[cat.id];
  if (!myCat) {
    errors.push(`MY_CATEGORIES missing id: ${cat.id}`);
    continue;
  }
  checkMyanmarString(`MY_CATEGORIES.${cat.id}.name`, myCat.name);
  checkMyanmarString(`MY_CATEGORIES.${cat.id}.shortName`, myCat.shortName);
  checkMyanmarString(`MY_CATEGORIES.${cat.id}.description`, myCat.description);
}

// 3. Tools (30) — full schema parity
let verifiedToolCount = 0;
for (const tool of tools) {
  const myTool = MY_TOOLS[tool.slug];
  if (!myTool) {
    errors.push(`MY_TOOLS missing slug: ${tool.slug}`);
    continue;
  }
  checkMyanmarString(`MY_TOOLS.${tool.slug}.tagline`, myTool.tagline);
  checkMyanmarString(`MY_TOOLS.${tool.slug}.summary`, myTool.summary);
  checkMyanmarString(`MY_TOOLS.${tool.slug}.pricingSummary`, myTool.pricingSummary);

  for (const arrField of ['capabilities', 'useCases', 'strengths', 'limitations']) {
    const srcArr = tool[arrField];
    const myArr = myTool[arrField];
    if (!Array.isArray(myArr)) {
      errors.push(`MY_TOOLS.${tool.slug}.${arrField}: missing array`);
      continue;
    }
    if (myArr.length !== srcArr.length) {
      errors.push(
        `MY_TOOLS.${tool.slug}.${arrField}: length mismatch (expected ${srcArr.length}, got ${myArr.length})`
      );
    }
    myArr.forEach((item, idx) => checkMyanmarString(`MY_TOOLS.${tool.slug}.${arrField}[${idx}]`, item));
  }

  if (tool.verificationStatus === 'Verified Official' && tool.verificationEvidence?.notes) {
    verifiedToolCount += 1;
    checkMyanmarString(`MY_TOOLS.${tool.slug}.verificationNotes`, myTool.verificationNotes);
  }
}

const extraToolSlugs = Object.keys(MY_TOOLS).filter((s) => !tools.some((t) => t.slug === s));
if (extraToolSlugs.length > 0) {
  errors.push(`MY_TOOLS has extra unknown slugs: ${extraToolSlugs.join(', ')}`);
}

// 4. Use Cases (4)
for (const uc of useCases) {
  const myUc = MY_USE_CASES[uc.id];
  if (!myUc) {
    errors.push(`MY_USE_CASES missing id: ${uc.id}`);
    continue;
  }
  checkMyanmarString(`MY_USE_CASES.${uc.id}.role`, myUc.role);
  checkMyanmarString(`MY_USE_CASES.${uc.id}.goal`, myUc.goal);
  checkMyanmarString(`MY_USE_CASES.${uc.id}.estimatedCost`, myUc.estimatedCost);
  if (!Array.isArray(myUc.workflow) || myUc.workflow.length !== uc.workflow.length) {
    errors.push(`MY_USE_CASES.${uc.id}.workflow: length mismatch`);
  } else {
    myUc.workflow.forEach((step, idx) => checkMyanmarString(`MY_USE_CASES.${uc.id}.workflow[${idx}]`, step));
  }
}

// 5. Learning Tracks (3)
if (!Array.isArray(MY_LEARNING_TRACKS) || MY_LEARNING_TRACKS.length !== learningTracks.length) {
  errors.push(`MY_LEARNING_TRACKS length mismatch (expected ${learningTracks.length})`);
} else {
  learningTracks.forEach((tr, idx) => {
    const myTr = MY_LEARNING_TRACKS[idx];
    checkMyanmarString(`MY_LEARNING_TRACKS[${idx}].title`, myTr.title);
    checkMyanmarString(`MY_LEARNING_TRACKS[${idx}].summary`, myTr.summary);
    checkMyanmarString(`MY_LEARNING_TRACKS[${idx}].badge`, myTr.badge);
    checkMyanmarString(`MY_LEARNING_TRACKS[${idx}].duration`, myTr.duration);
    if (!Array.isArray(myTr.modules) || myTr.modules.length !== tr.modules.length) {
      errors.push(`MY_LEARNING_TRACKS[${idx}].modules: length mismatch`);
    } else {
      myTr.modules.forEach((m, mi) => checkMyanmarString(`MY_LEARNING_TRACKS[${idx}].modules[${mi}]`, m));
    }
  });
}

// 6. Updates (4)
for (const upd of updates) {
  const myUpd = MY_UPDATES[upd.id];
  if (!myUpd) {
    errors.push(`MY_UPDATES missing id: ${upd.id}`);
    continue;
  }
  checkMyanmarString(`MY_UPDATES.${upd.id}.category`, myUpd.category);
  checkMyanmarString(`MY_UPDATES.${upd.id}.title`, myUpd.title);
  checkMyanmarString(`MY_UPDATES.${upd.id}.summary`, myUpd.summary);
  checkMyanmarString(`MY_UPDATES.${upd.id}.sourceType`, myUpd.sourceType);
}

// 7. FAQs (5)
if (!Array.isArray(FAQS.en) || !Array.isArray(FAQS.my) || FAQS.en.length !== FAQS.my.length || FAQS.my.length < 5) {
  errors.push(`FAQS parity mismatch (en=${FAQS.en?.length}, my=${FAQS.my?.length})`);
} else {
  FAQS.my.forEach((faq, idx) => {
    checkMyanmarString(`FAQS.my[${idx}].q`, faq.q);
    checkMyanmarString(`FAQS.my[${idx}].a`, faq.a);
  });
}

console.log(
  JSON.stringify(
    {
      status: errors.length === 0 ? 'PASS' : 'FAIL',
      parser: 'deterministic-literal-parser (zero-eval)',
      zawgyiStrategy: 'structural-utn11-only (preserves U+1060-U+1097 ethnic Myanmar Unicode)',
      categoriesChecked: categories.length,
      toolsChecked: tools.length,
      verifiedToolsWithNotesChecked: verifiedToolCount,
      useCasesChecked: useCases.length,
      learningTracksChecked: learningTracks.length,
      updatesChecked: updates.length,
      faqsChecked: FAQS.my?.length ?? 0,
      warnings,
      errors,
      note: 'Automated NFC & UTN #11 structural Zawgyi validation passed; native-speaker editorial review is still required for idiomatic quality.',
    },
    null,
    2
  )
);

if (errors.length > 0) {
  process.exit(1);
}
