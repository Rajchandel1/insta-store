require('./check-v2.cjs');
const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict'),vm=require('node:vm');
const source=ts.transpileModule(fs.readFileSync('src/lib/id.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
function test(crypto){const context={exports:{},crypto,Date,Math,Uint8Array};vm.runInNewContext(source,context);return context.exports.createId;}
assert.equal(test({randomUUID:()=> 'supported-id'})(),'supported-id');
assert.equal(test({getRandomValues:b=>b.fill(5)})(),'05'.repeat(16));
const fallback=test(undefined);assert(fallback());assert.notEqual(fallback(),fallback());
function walk(dir){for(const name of fs.readdirSync(dir)){const p=dir+'/'+name;if(fs.statSync(p).isDirectory())walk(p);else if(/\.tsx?$/.test(p)){const text=fs.readFileSync(p,'utf8');assert(!/\b(?:window\.)?(?:alert|confirm|prompt)\s*\(/.test(text),p);assert(!/<select\b/.test(text),p);}}}walk('src');
assert(fs.existsSync('src/app/admin-ar/page.tsx'));
require('postcss').parse(fs.readFileSync('src/app/globals.css','utf8'));
console.log('V3: UUID native/random-values/no-crypto fallbacks passed; browser dialog and native select scan passed; admin route present; CSS parsed.');
