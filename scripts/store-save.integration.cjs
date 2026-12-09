// Runs the real seller service against Postgres; every write is rolled back.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const {PrismaClient}=require('@prisma/client');
const db=new PrismaClient();
const cache=new Map();
let activeTx;
const serviceDb=new Proxy({ $transaction:fn=>fn(activeTx) },{get:(target,key)=>key in target?target[key]:activeTx[key]});
function load(file){
 const full=path.resolve(file);
 if(cache.has(full))return cache.get(full).exports;
 const module={exports:{}};cache.set(full,module);
 const code=ts.transpileModule(fs.readFileSync(full,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;
 const localRequire=id=>{
  if(id==='server-only')return {};
  if(id==='@/server/db/prisma')return {db:serviceDb};
  if(id.startsWith('@/'))return load('src/'+id.slice(2)+'.ts');
  if(id.startsWith('.'))return load(path.resolve(path.dirname(full),id+'.ts'));
  return require(id);
 };
 new Function('require','module','exports',code)(localRequire,module,module.exports);
 return module.exports;
}
const {createOrder}=load("src/server/services/public.ts");
const {updateSeller,readSeller}=load('src/server/services/stores.ts');
const rollback=new Error('intentional verification rollback');
(async()=>{
 try{
  await db.$transaction(async tx=>{
   activeTx=tx;
   const user=await tx.user.create({data:{}});
   const second=await tx.user.create({data:{}});
   const slug='verify-'+require('node:crypto').randomUUID().slice(0,12);
   const input={slug,name:'Verification shop',tagline:'',category:'Other',phone:'+919876543210',theme:'coquette',currency:'\u20b9',published:true,products:[],categories:[],orders:[]};
   const created=await updateSeller(user.id,input);
   const product={id:'verification-product',name:'Verification product',price:123.45,image:'',inStock:true};
   const saved=await updateSeller(user.id,{...created,products:[product]});
   assert.equal(saved.products.length,1);assert.equal(saved.products[0].price,123.45);
   const edited=await updateSeller(user.id,{...saved,products:[{...product,name:'Updated product'}]});
   assert.equal(edited.products[0].name,'Updated product');
   const duplicate=await updateSeller(second.id,input);
   assert.equal(duplicate.slug,'2-'+slug);
   const checkout={productId:product.id,qty:2,requestId:require('node:crypto').randomUUID(),customer:{name:'Receipt test customer',phone:'+919876543210',address:'Verification address'},totalMinor:1};
   const order=await createOrder(slug,checkout);
   assert.equal(order.receipt.totalMinor,24690);assert.equal(order.receipt.productName,'Updated product');assert.ok(order.whatsappUrl.startsWith('https://wa.me/919876543210?text='));
   const retry=await createOrder(slug,checkout);assert.equal(retry.id,order.id);assert.deepEqual(retry.receipt,order.receipt);
   const persisted=await tx.order.findUniqueOrThrow({where:{id:order.id}});assert.equal(persisted.channel,'whatsapp');
   const seller=await readSeller(user.id);assert.equal(seller.orders.length,1);assert.equal(seller.orders[0].total,246.9);
   assert.equal(await tx.order.count({where:{storeId:persisted.storeId}}),1);
   console.log('PASS: shop creation, product add/edit, duplicate URLs, WhatsApp order, canonical receipt amounts, idempotent retries, and seller dashboard visibility');
   throw rollback;
  },{timeout:30000});
 }catch(error){if(error!==rollback)throw error;console.log('All verification writes rolled back.');}
 finally{await db.$disconnect();}
})().catch(error=>{console.error(error);process.exitCode=1;});
