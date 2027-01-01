const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
function load(file,overrides={}){const m={exports:{}};const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;const local=id=>{if(id in overrides)return overrides[id];if(id.startsWith('@/'))return load('src/'+id.slice(2)+'.ts',overrides);if(id.startsWith('.'))return load(require('node:path').resolve(require('node:path').dirname(file),id+'.ts'),overrides);return require(id);};new Function('require','module','exports',code)(local,m,m.exports);return m.exports;}
const {databaseUrl}=load('src/server/db/connection.ts');
const {prefixedSlug}=load('src/server/services/slug.ts');
const {compressImage}=load('src/server/storage/optimize.ts');
const sharp=require('sharp');
const receiptSample={id:'order-verification',storeName:'Sunday Studio',storeSlug:'sunday-studio',storePhone:'9876543210',productId:'candle',productName:'Rose candle',qty:2,totalMinor:99900,createdAt:'2026-12-08T10:00:00.000Z',customer:{name:'Aanya',phone:'9876543210',address:'12 Studio Lane',notes:'Please wrap carefully.'}};
test('order receipts include an uploaded logo while old receipts remain valid',()=>{
 const receiptModule=load('src/lib/order-receipt.ts');const {orderResult}=load('src/server/services/order-receipt.ts',{'@/lib/order-receipt':receiptModule});
 const shop={name:'Sunday Studio',slug:'sunday-studio',phone:'9876543210',logoUrl:'https://example.com/logo.webp'};
 const order={...receiptSample,createdAt:new Date(receiptSample.createdAt)};
 assert.equal(orderResult(shop,order).receipt.storeLogoUrl,shop.logoUrl);
 assert.equal(orderResult({...shop,logoUrl:null},order).receipt.storeLogoUrl,undefined);
 assert.equal(receiptModule.receiptSchema.safeParse(receiptSample).success,true);
});
test('receipt logo loading is shared, CORS-safe and bounded when images fail',async()=>{
 const originalImage=global.Image;let requests=0;
 try{
  global.Image=class{naturalWidth=256;naturalHeight=128;set src(value){requests++;assert.equal(this.crossOrigin,'anonymous');queueMicrotask(()=>this.onload?.());}};
  const {loadReceiptLogo}=load('src/lib/receipt-logo.ts');
  const first=loadReceiptLogo('https://example.com/logo.webp');assert.equal(loadReceiptLogo('https://example.com/logo.webp'),first);assert.ok(await first);assert.equal(requests,1);
  assert.equal(await loadReceiptLogo(undefined),null);
  global.Image=class{set src(value){queueMicrotask(()=>this.onerror?.());}};
  assert.equal(await loadReceiptLogo('https://example.com/broken.webp'),null);
  global.Image=class{set src(value){}};
  assert.equal(await loadReceiptLogo('https://example.com/slow.webp'),null);
 }finally{global.Image=originalImage;}
});
test('PDF keeps logo proportions and falls back directly to the store name',()=>{
 const previous=global.document;const drawn=[];const texts=[];
 const context={scale(){},fillRect(){},beginPath(){},roundRect(){},fill(){},moveTo(){},lineTo(){},stroke(){},fillText(value,x,y){texts.push({value,y});},measureText:value=>({width:value.length*6}),drawImage(...args){drawn.push(args);}};
 global.document={createElement:()=>({getContext:()=>context})};
 try{
  const {receiptCanvases}=load('src/lib/receipt-pdf.ts');
  receiptCanvases(receiptSample,{naturalWidth:256,naturalHeight:128});assert.equal(drawn.length,1);assert.deepEqual(drawn[0].slice(1),[52,86,72,36]);
  drawn.length=0;texts.length=0;receiptCanvases(receiptSample);assert.equal(drawn.length,0);assert.equal(texts.find(item=>item.value===receiptSample.storeName).y,86);assert.ok(!texts.some(item=>item.value==='S'));
 }finally{global.document=previous;}
});
test('receipt WhatsApp link includes the saved order and normalizes the shop phone',()=>{
 const {whatsappOrderUrl}=load('src/lib/order-receipt.ts');const url=new URL(whatsappOrderUrl(receiptSample));assert.equal(url.hostname,'wa.me');assert.equal(url.pathname,'/919876543210');const text=url.searchParams.get('text');assert.ok(text.includes('order-verification'));assert.ok(text.includes('Rose candle'));assert.ok(text.includes('999.00'));assert.ok(text.includes('12 Studio Lane'));assert.ok(text.includes('Please confirm'));
});
test('interrupted checkout keeps its retry key; changed details and completed orders get new keys',()=>{
 const previous=global.sessionStorage;const values=new Map();global.sessionStorage={getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};
 try{const module=load('src/lib/order-receipt.ts');const payload={productId:'candle',qty:1};const first=module.checkoutRequestId('shop',payload);assert.equal(module.checkoutRequestId('shop',payload),first);const reloaded=load('src/lib/order-receipt.ts');assert.equal(reloaded.checkoutRequestId('shop',payload),first);assert.notEqual(module.checkoutRequestId('shop',{...payload,qty:2}),first);module.finishCheckout('shop');assert.notEqual(module.checkoutRequestId('shop',payload),first);}finally{global.sessionStorage=previous;}
});
test('receipt persists across returning visits and dismissal prevents repeated auto-opening',()=>{
 const previous=global.sessionStorage;const values=new Map();global.sessionStorage={getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};
 try{const module=load('src/lib/order-receipt.ts');module.rememberReceipt(receiptSample);const reloaded=load('src/lib/order-receipt.ts');assert.equal(reloaded.savedReceipt().pending,true);assert.equal(reloaded.savedReceipt().receipt.id,receiptSample.id);reloaded.acknowledgeReceipt();assert.equal(load('src/lib/order-receipt.ts').savedReceipt().pending,false);}finally{global.sessionStorage=previous;}
});
test('receipt PDF is a valid multi-page document with order metadata',async()=>{
 const {receiptPdfFromImages}=load('src/lib/receipt-pdf.ts');const png=await sharp({create:{width:20,height:30,channels:3,background:'#f2e4ff'}}).png().toBuffer();const data='data:image/png;base64,'+png.toString('base64');const bytes=await receiptPdfFromImages(receiptSample,[data,data]);const pdf=await require('pdf-lib').PDFDocument.load(bytes);assert.equal(pdf.getPageCount(),2);assert.ok(pdf.getTitle().includes(receiptSample.id));assert.equal(pdf.getAuthor(),receiptSample.storeName);assert.match(pdf.getSubject(),/payment pending/);assert.ok(Math.abs(pdf.getPages()[0].getWidth()-595.28)<.01);
});
test('receipt text wraps long addresses and Unicode names without losing content',()=>{
 const {wrapReceiptText}=load('src/lib/receipt-pdf.ts');const context={measureText:value=>({width:Array.from(value).length*10})};const text='हस्तनिर्मित '+ 'A'.repeat(90);const lines=wrapReceiptText(context,text,100);assert.ok(lines.every(line=>Array.from(line).length<=10));assert.equal(lines.join('').replaceAll(' ',''),text.replaceAll(' ',''));
});
const {instagramLink}=load('src/lib/instagram.ts');
test('Instagram links are normalized; non-Instagram URLs are rejected; old handles still render',()=>{
 assert.equal(instagramLink('https://instagram.com/my.shop/'),'https://www.instagram.com/my.shop/');
 assert.equal(instagramLink('@my.shop'),'');
 assert.equal(instagramLink('@my.shop',true),'https://www.instagram.com/my.shop/');
 for(const url of ['javascript:alert(1)','https://instagram.com.evil.test/shop','https://evil.test/shop','https://user:password@instagram.com/shop','https://instagram.com/'])assert.equal(instagramLink(url),'');
});
test('product saves update immediately, block duplicate writes, and reconcile the server revision',async()=>{
 const store=load('src/lib/store.ts');const originalFetch=global.fetch;
 const original={...store.emptyStore(),revision:2};store.hydrateStore(original);
 let finish;let requests=0;global.fetch=()=>{requests++;return new Promise(resolve=>finish=resolve);};
 try{
  const draft={...original,products:[{id:'new',name:'New product'}]};
  const saving=store.saveStore(draft);
  assert.equal(store.loadStore().products.length,1);assert.equal(store.isStoreSaving(),true);
  assert.equal(await store.saveStore(draft),false);assert.equal(requests,1);
  await store.refreshStore();assert.equal(requests,1);
  finish(Response.json({...draft,revision:3}));assert.equal(await saving,true);
  assert.equal(store.loadStore().revision,3);assert.equal(store.isStoreSaving(),false);
 }finally{global.fetch=originalFetch;}
});
test('failed optimistic saves roll back and leave the store ready to retry',async()=>{
 const store=load('src/lib/store.ts');const originalFetch=global.fetch;
 const original={...store.emptyStore(),revision:2};store.hydrateStore(original);
 let finish;global.fetch=()=>new Promise(resolve=>finish=resolve);
 try{
  const saving=store.saveStore({...original,name:'Changed'});assert.equal(store.loadStore().name,'Changed');
  finish(Response.json({error:'Save failed'},{status:500}));assert.equal(await saving,false);
  assert.equal(store.loadStore(),original);assert.equal(store.isStoreSaving(),false);
  global.fetch=async()=>{throw new Error('Offline');};assert.equal(await store.saveStore({...original,name:'Changed again'}),false);assert.equal(store.loadStore(),original);
 }finally{global.fetch=originalFetch;}
});
test('a save response cannot overwrite a newly hydrated account',async()=>{
 const store=load('src/lib/store.ts');const originalFetch=global.fetch;
 const original=store.emptyStore();store.hydrateStore(original);let finish;
 global.fetch=()=>new Promise(resolve=>finish=resolve);
 try{const saving=store.saveStore({...original,name:'Old account'});store.hydrateStore(null);finish(Response.json({...original,name:'Old account',revision:1}));await saving;assert.equal(store.loadStore(),null);}finally{global.fetch=originalFetch;}
});
test('async buttons show loaders and prevent a second click until the request settles',async()=>{
 let state=[];let cursor=0;
 const react={useState:initial=>{const i=cursor++;if(!(i in state))state[i]=initial;return [state[i],value=>state[i]=value];},useRef:initial=>{const i=cursor++;if(!(i in state))state[i]={current:initial};return state[i];},useSyncExternalStore:()=>false};
 const Button=load('src/components/AsyncButton.tsx',{react,'@/lib/feedback':{notify:()=>{}},'@/lib/store':{isStoreSaving:()=>false,subscribeStoreSaving:()=>()=>{}}}).default;
 let finish,calls=0;const props={children:'Save',onClick:()=>{calls++;return new Promise(resolve=>finish=resolve);}};
 const render=()=>{cursor=0;return Button(props);};
 const first=render();const pending=first.props.onClick({});await first.props.onClick({});
 const loading=render();assert.equal(calls,1);assert.equal(loading.props.disabled,true);assert.equal(loading.props['aria-busy'],true);assert.ok(loading.props.children[0]);
 finish();await pending;assert.equal(render().props.disabled,false);
});
test('Supabase transaction URL disables prepared statements and preserves credentials/options',()=>{
 const url=new URL(databaseUrl('postgresql://user:password@aws-0-ap-south-1.pooler.supabase.com:6543/postgres?sslmode=require&connection_limit=2'));
 assert.equal(url.searchParams.get('pgbouncer'),'true');assert.equal(url.searchParams.get('sslmode'),'require');assert.equal(url.searchParams.get('connection_limit'),'2');assert.equal(url.password,'password');
 assert.equal(new URL(databaseUrl('postgresql://user:password@localhost:5432/db')).searchParams.has('pgbouncer'),false);
});
test('admin product writes retry transaction conflicts and allow time for pooled connections',async()=>{
 const {z}=require('zod');
 class KnownRequestError extends Error{constructor(code){super(code);this.code=code;}}
 const product={id:'product-a',storeId:'store-a',name:'Updated',priceMinor:1000,image:'',images:[],details:[],category:null,description:null,inStock:true,archived:false};
 const tx={product:{update:async()=>product},store:{update:async()=>({})},auditLog:{create:async()=>({})}};
 for(const code of ['P2024','P2034']){
  let attempts=0;let options;
  const db={$transaction:async(work,transactionOptions)=>{attempts++;options=transactionOptions;if(attempts===1)throw new KnownRequestError(code);return work(tx);}};
  const admin=load('src/server/services/admin.ts',{
   'server-only':{},
   '@prisma/client':{Prisma:{PrismaClientKnownRequestError:KnownRequestError}},
   '@/server/db/prisma':{db},
   '@/server/http/errors':{HttpError:class extends Error{}},
   '@/server/validation/schemas':{media:z.string(),status:z.string()},
  });
  const result=await admin.updateAdminRecord({
   type:'product',storeId:'store-a',id:'product-a',name:'Updated',price:10,image:'',
   category:'',description:'',inStock:true,archived:false,
  },'admin@example.com');
  assert.equal(result,product);
  assert.equal(attempts,2);
  assert.equal(options.maxWait,10_000);
  assert.equal(options.timeout,15_000);
 }
});
test('admin revision token is derived from all dashboard data sources',async()=>{
 const db={$queryRaw:async(strings)=>{const sql=strings.join(' ');for(const table of ['Store','Product','Order','User'])assert.match(sql,new RegExp(`"${table}"`));return [{revision:'2:4:2026-12-12:4:5:2'}];}};
 const admin=load('src/server/services/admin.ts',{
  'server-only':{},
  '@prisma/client':{Prisma:{}},
  '@/server/db/prisma':{db},
  '@/server/http/errors':{HttpError:class extends Error{}},
  '@/server/validation/schemas':{media:require('zod').z.string(),status:require('zod').z.string()},
 });
 assert.deepEqual(await admin.adminRevision(),{revision:'2:4:2026-12-12:4:5:2'});
});
test('duplicate shop links receive distinct prefixes within the slug limit',()=>{
 const base='a'.repeat(30)+'-a';const values=Array.from({length:120},(_,i)=>prefixedSlug(base,i));
 assert.equal(prefixedSlug('flower-shop',1),'2-flower-shop');assert.equal(new Set(values).size,values.length);
 for(const value of values){assert.ok(value.length<=32);assert.match(value,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);}
});
test('uploads become compressed WebP with bounded dimensions and no metadata',async()=>{
 const original=await sharp({create:{width:2200,height:1200,channels:3,background:'#ee3344'}}).png().withMetadata().toBuffer();
 const result=await compressImage(original);const meta=await sharp(result).metadata();assert.equal(meta.format,'webp');assert.equal(meta.width,1600);assert.ok(meta.height<=1600);assert.equal(meta.exif,undefined);assert.ok(result.length<original.length);
});
test('invalid files and vector images are rejected before storage',async()=>{
 await assert.rejects(()=>compressImage(Buffer.from('invalid image')));
 await assert.rejects(()=>compressImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>')));
});
test('small images are not enlarged',async()=>{
 const input=await sharp({create:{width:40,height:30,channels:4,background:'#ffffff00'}}).png().toBuffer();const metadata=await sharp(await compressImage(input)).metadata();assert.equal(metadata.width,40);assert.equal(metadata.height,30);assert.equal(metadata.hasAlpha,true);
});

test('updated schemas validate seller snapshots and preserve 400 responses for invalid input',async()=>{
 const {snapshot,checkout}=load('src/server/validation/schemas.ts',{'@/lib/instagram':load('src/lib/instagram.ts')});
 const store=load('src/lib/store.ts');const draft={...store.emptyStore(),slug:'test-store',name:'Test store',phone:'+919876543210',instagram:'https://instagram.com/testshop/',products:[{id:'one',name:'Product',price:123.45,image:'',inStock:true}]};
 const parsed=snapshot.parse(draft);assert.equal(parsed.products[0].price,123.45);assert.equal(parsed.instagram,'https://www.instagram.com/testshop/');
 assert.equal(checkout.safeParse({productId:'one',qty:0,requestId:crypto.randomUUID(),customer:{name:'Test',phone:'9876543210',address:'Test address'}}).success,false);
 const {respond}=load('src/server/http/errors.ts');const response=await respond(async()=>snapshot.parse({}));assert.equal(response.status,400);const body=await response.json();assert.ok(body.issues.length>0);assert.equal(body.error,'Invalid request');
});
