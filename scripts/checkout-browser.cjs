// Uses an isolated browser on port 9335. Checkout and WhatsApp requests are
// intercepted: this review creates no orders and sends no messages.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const {PrismaClient}=require('@prisma/client');
const {PDFDocument}=require('pdf-lib');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
class Browser{
 constructor(socket){this.socket=socket;this.pending=new Map();this.next=1;this.onEvent=()=>{};socket.onmessage=event=>{const message=JSON.parse(event.data);if(message.id){const pending=this.pending.get(message.id);if(!pending)return;this.pending.delete(message.id);clearTimeout(pending.timer);message.error?pending.reject(Error(JSON.stringify(message.error))):pending.resolve(message.result);}else this.onEvent(message);};}
 send(method,params={}){const id=this.next++;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{this.pending.delete(id);reject(Error('Browser command timed out: '+method));},30000);this.pending.set(id,{resolve,reject,timer});this.socket.send(JSON.stringify({id,method,params}));});}
 async eval(expression){const r=await this.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
 async until(check,label){for(let i=0;i<160;i++){try{if(await check())return;}catch{}await sleep(250);}throw Error('Timed out: '+label);}
}
(async()=>{
 const db=new PrismaClient();let shop;
 try{shop=await db.store.findFirst({where:{published:true,products:{some:{archived:false,inStock:true}}},include:{products:{where:{archived:false,inStock:true},take:1}}});}finally{await db.$disconnect();}
 assert.ok(shop,'A published store with an available product is needed for browser review.');
 const product=shop.products[0];
 const tabs=await(await fetch('http://localhost:9335/json')).json();const socket=new WebSocket(tabs.find(tab=>tab.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});const b=new Browser(socket);
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'arrlo-receipt-download-'));
 let receipt,handOffs=0;const requests=[];let interceptionError;
 b.onEvent=message=>{if(message.method!=='Fetch.requestPaused')return;handle(message.params).catch(error=>{interceptionError=error;});};
 async function fulfill(id,status,value){await b.send('Fetch.fulfillRequest',{requestId:id,responseCode:status,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from(JSON.stringify(value)).toString('base64')});}
 async function handle({requestId,request}){
  if(request.url.startsWith('https://wa.me/')){handOffs++;await b.send('Fetch.fulfillRequest',{requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'text/html'}],body:Buffer.from('<html><body data-whatsapp-test="true">WhatsApp handoff intercepted. No message sent.</body></html>').toString('base64')});return;}
  const input=JSON.parse(request.postData);requests.push(input);await sleep(800);
  if(requests.length===1){await fulfill(requestId,500,{error:'Verification: retry this order.'});return;}
  receipt={id:'verification-order-'+Date.now(),storeName:shop.name,storeSlug:shop.slug,storePhone:shop.phone,productId:product.id,productName:product.name,qty:input.qty,totalMinor:product.priceMinor*input.qty,createdAt:new Date().toISOString(),customer:input.customer};
  await fulfill(requestId,200,{id:receipt.id,receipt});
 }
 try{
  await b.send('Page.enable');await b.send('Runtime.enable');await b.send('Emulation.setDeviceMetricsOverride',{width:390,height:950,deviceScaleFactor:1,mobile:false});
  await b.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:directory});
  await b.send('Fetch.enable',{patterns:[{urlPattern:'*/api/public/*/orders',requestStage:'Request'},{urlPattern:'https://wa.me/*',requestStage:'Request'}]});
  await b.send('Page.navigate',{url:`http://localhost:3000/${shop.slug}/p/${product.id}`});
  await b.until(()=>b.eval('!!document.querySelector(".mobile-product-order")'),'hydrated product page');
  await b.eval('sessionStorage.clear();document.querySelector(".product-order-button").click()');
  await b.until(()=>b.eval(`!!document.querySelector('input[aria-label="Your name"]')`),'checkout');
  for(const [label,value] of [['Your name','Receipt Review Customer'],['Phone number','9876543210'],['Delivery address','12 Studio Lane, Mumbai']]){
   await b.eval(`document.querySelector('[aria-label="${label}"]').focus()`);await b.send('Input.insertText',{text:value});
  }
  const button='[...document.querySelectorAll("dialog button")].find(button=>button.textContent.trim()==="Place order")';
  assert.equal(await b.eval(`document.querySelectorAll('dialog button').length&&${button}.disabled`),false);
  await b.eval(`${button}.click()`);await b.until(()=>b.eval(`${button}?.getAttribute('aria-busy')==='true'`),'checkout loader');
  assert.equal(await b.eval(`${button}.disabled`),true);
  await b.until(()=>b.eval(`${button}&&!${button}.disabled`),'retry after failed save');
  assert.equal(await b.eval('sessionStorage.getItem("lume:order-receipt:v1")'),null);assert.equal(handOffs,0);
  await b.eval(`${button}.click()`);
  await b.until(()=>b.eval('!!document.querySelector("[data-whatsapp-test]")'),'intercepted WhatsApp handoff');
  assert.equal(requests.length,2);assert.equal(requests[0].requestId,requests[1].requestId);assert.equal(handOffs,1);
  const history=await b.send('Page.getNavigationHistory');await b.send('Page.navigateToHistoryEntry',{entryId:history.entries[history.currentIndex-1].id});
  await b.until(()=>b.eval('!!document.querySelector(".receipt-paper")'),'receipt after returning');
  assert.equal(await b.eval('getComputedStyle(document.querySelector(".receipt-paper")).animationName'),'receipt-print');
  assert.equal(await b.eval('document.querySelector(".receipt-paper").textContent.includes("Receipt Review Customer")'),true);
  assert.equal(await b.eval('document.documentElement.scrollWidth<=innerWidth+1'),true);
  await b.eval('document.querySelector(".receipt-download").scrollIntoView({block:"center"});document.querySelector(".receipt-download").click()');
  await b.until(()=>Promise.resolve(fs.readdirSync(directory).some(file=>file.endsWith('.pdf'))),'PDF download');
  const file=fs.readdirSync(directory).find(file=>file.endsWith('.pdf'));const pdf=await PDFDocument.load(fs.readFileSync(path.join(directory,file)));assert.ok(pdf.getPageCount()>=1);assert.ok(pdf.getTitle().includes(receipt.id));
  const artifacts=path.resolve('review-artifacts');fs.mkdirSync(artifacts,{recursive:true});
  fs.copyFileSync(path.join(directory,file),path.join(artifacts,'checkout-receipt.pdf'));
  await b.eval('document.querySelector(".receipt-panel").scrollTop=0');const shot=await b.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(artifacts,'checkout-receipt-mobile.png'),Buffer.from(shot.data,'base64'));
  await b.eval('document.querySelector(".receipt-close").click();window.dispatchEvent(new Event("focus"))');assert.equal(await b.eval('!!document.querySelector(".receipt-panel")'),false);
  await b.send('Page.navigate',{url:`http://localhost:3000/${shop.slug}`});await b.until(()=>b.eval('document.querySelectorAll(".product-see").length>0'),'See product actions');
  assert.equal(await b.eval('[...document.querySelectorAll(".product-see")].every(action=>action.closest("a")?.getAttribute("href").includes("/p/"))'),true);
  if(interceptionError)throw interceptionError;
  console.log('PASS: one checkout action, loader, failure recovery, stable retry key, WhatsApp handoff, returning-customer printer animation, mobile width, PDF download, receipt dismissal, and See product links.');
  console.log('No orders were created and no WhatsApp messages were sent.');
 }finally{await b.send('Fetch.disable').catch(()=>{});socket.send(JSON.stringify({id:99999,method:'Browser.close'}));socket.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
