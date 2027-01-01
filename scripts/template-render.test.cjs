const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
const cache=new Map();
function load(file){
 const full=path.resolve(file);if(cache.has(full))return cache.get(full).exports;
 const module={exports:{}};cache.set(full,module);
 const code=ts.transpileModule(fs.readFileSync(full,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
 const local=id=>{if(id.endsWith('.css'))return {};if(id.startsWith('@/'))return load('src/'+id.slice(2)+'.ts');if(id.startsWith('.')){const target=path.resolve(path.dirname(full),id);return load(fs.existsSync(target+'.tsx')?target+'.tsx':target+'.ts');}return require(id);};
 new Function('require','module','exports',code)(local,module,module.exports);return module.exports;
}
const StoreTemplate=load('src/components/StoreTemplate.tsx').default;
const store={slug:'sample',name:'Sample shop',phone:'+919876543210',category:'Crafts',instagram:'https://www.instagram.com/my.shop/',categories:[],products:[{id:'sample',name:'Sample product',price:100,image:'/template-samples/coquette.svg',inStock:true}],tagline:'Handmade with love'};
for(const theme of ['coquette','editorial','scrapbook','pop-club','botanical','showroom'])test(`${theme} renders clear contact links without decorative numbering`,()=>{
 const html=renderToStaticMarkup(React.createElement(StoreTemplate,{store:{...store,theme}}));
 const nav=html.match(/<nav.*?<\/nav>/s)?.[0];
 const contact=nav?.match(/<a\b[^>]*class="boutique-contact"[^>]*href="https:\/\/wa\.me\/919876543210"[^>]*>(.*?)<\/a>/s);
 assert.ok(contact,`${theme} navigation must link to the store's WhatsApp number`);
 assert.match(contact[1],/<span>[^<\s][^<]*<\/span>/, 'Contact link must have a visible label');
 assert.doesNotMatch(html,/class="(?:ed-index|sc-piece-number|sh-product-index|ed-voarrlo|pop-burst)"/);
 assert.doesNotMatch(html,/THE COLLECTION \/ 01|VOL\. 01|OH<br/);
 assert.equal((html.match(/class="product-see"/g)||[]).length,store.products.length);
 if(theme!=='scrapbook')assert.ok(html.includes('href="https://www.instagram.com/my.shop/"'));
});
if(process.env.TEMPLATE_CHECK_HTML){
 const css=fs.readFileSync('src/components/templates/boutique.css','utf8');
 const html=renderToStaticMarkup(React.createElement(StoreTemplate,{store:{...store,theme:'coquette'}}));
 fs.writeFileSync(process.env.TEMPLATE_CHECK_HTML,`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0}a{text-decoration:none}:root{--font-script:serif;--font-display:serif;--font-sans:sans-serif}${css}</style>${html}<script>const note=document.querySelector('.cq-photo-note'), image=document.querySelector('.cq-photos>.boutique-photo'), n=note.getBoundingClientRect(),i=image.getBoundingClientRect();document.body.dataset.result=JSON.stringify({below:n.top>=i.bottom,centerOffset:Math.abs((n.left+n.right-i.left-i.right)/2),transform:getComputedStyle(note).transform,overflow:document.documentElement.scrollWidth>innerWidth});</script>`);
}
