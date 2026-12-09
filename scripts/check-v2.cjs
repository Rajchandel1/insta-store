const ts = require('typescript');
const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
let files = 0;
function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (/\.tsx?$/.test(name)) {
      files++;
      const result = ts.transpileModule(fs.readFileSync(p, 'utf8'), { fileName: p, compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2020 }, reportDiagnostics: true });
      const errors = (result.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error);
      assert.equal(errors.length, 0, p + ': ' + errors.map(d => ts.flattenDiagnosticMessageText(d.messageText, ' ')).join('; '));
    }
  }
}
walk('src');
function moduleFrom(code) {
  const js = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const m = { exports: {} };
  new Function('module', 'exports', 'require', js)(m, m.exports, require);
  return m.exports;
}
const phone = moduleFrom(fs.readFileSync('src/lib/phone.ts', 'utf8'));
assert(phone.validMobile('9876543210'));
assert(!phone.validMobile('98765432101'));
assert(!phone.validMobile('1234567890'));
assert(!phone.validMobile('abcdefghij'));
assert.equal(phone.mobileDigits('+91 98765 43210'), '9876543210');
assert.equal(phone.mobileDigits('919876543210'), '9876543210');
assert.equal(phone.existingMobile('+919876543210'), '9876543210');
assert.equal(phone.indianPhone('9876543210'), '+919876543210');
const {pageOf} = moduleFrom(fs.readFileSync('src/components/Pagination.tsx', 'utf8').split('export default function')[0]);
const items = Array.from({length: 23}, (_, i) => i);
assert.equal(pageOf(items, 1, 10).items.length, 10);
assert.equal(pageOf(items, 3, 10).items.length, 3);
assert.equal(pageOf(items, 99, 10).current, 3);
assert.equal(pageOf([], 1, 5).items.length, 0);
assert.equal(pageOf(items, 5, 5).items.length, 3);
for (const category of ['candles','flowers','gifts','crafts','skincare','jewellery','bakery','other']) {
  for (let i = 0; i < 3; i++) assert(fs.existsSync(`public/template-samples/${category}-${i}.svg`));
}
console.log(`${files} TS/TSX files passed syntax diagnostics; 8 phone checks; 5 pagination checks; 24 category sample assets present.`);
