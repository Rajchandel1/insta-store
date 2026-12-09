<<<<<<< HEAD
const fs=require('fs'),path=require('path');
=======
﻿const fs=require('fs'),path=require('path');
>>>>>>> origin/main
class Browser {
 constructor(socket){this.socket=socket;this.pending=new Map();this.next=1;socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=this.pending.get(m.id);if(!p)return;this.pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}};}
 send(method,params={}){const id=this.next++;return new Promise((resolve,reject)=>{this.pending.set(id,{resolve,reject});this.socket.send(JSON.stringify({id,method,params}));});}
 async eval(expression){const r=await this.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
 async until(expression){for(let i=0;i<160;i++){if(await this.eval(expression))return;await new Promise(r=>setTimeout(r,250));}throw Error('Timed out: '+expression);}
 async go(route){await this.send('Page.navigate',{url:'http://localhost:3101'+route});await this.until('document.readyState === "complete"');}
 async size(width){await this.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});}
 async shot(name){const {data}=await this.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(__dirname,'../review-artifacts',name+'.png'),Buffer.from(data,'base64'));}
}
async function connect(){const tabs=await (await fetch('http://localhost:9333/json')).json();const socket=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j;});const b=new Browser(socket);await b.send('Page.enable');await b.send('Runtime.enable');return b;}
module.exports={connect};
if(require.main===module)(async()=>{
 fs.mkdirSync(path.join(__dirname,'../review-artifacts'),{recursive:true});const b=await connect();await b.go('/signin');
 const img='https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600&q=80';
 const store={slug:'review-studio',name:'Sunday Studio',tagline:'Little things, thoughtfully made.',category:'Objects',phone:'919876543210',instagram:'sundaystudio',logo:'✦',currency:'₹',theme:'coquette',categories:['Candles','Objects'],orders:[],about:'A small independent studio, finding beauty in everyday rituals. Made slowly, chosen with care.',createdAt:new Date().toISOString(),products:Array.from({length:7},(_,i)=>({id:'p'+i,name:i===5?'An intentionally very long handmade product name for a thoughtful everyday ritual':'Sunday '+['Candle','Vessel','Bloom','Ritual','Object','Piece','Gift'][i],price:499+i*100,image:i===6?'':img,category:i%2?'Objects':'Candles',description:'A carefully made object for your everyday.\nDesigned with love & attention.',inStock:i!==2,details:[{id:'d1',label:'Material',value:'Soy wax',style:'tile'},{id:'d2',label:'Handmade',value:'',style:'badge'},{id:'d3',label:'Care',value:'Keep in a cool, dry place',style:'row'}]}))};
 await b.eval(`localStorage.setItem('lume:store:v1',${JSON.stringify(JSON.stringify(store))})`);
 const themes=['coquette','editorial','scrapbook','pop-club','botanical','showroom'];const widths=[320,375,390,430,768,1024,1440];let checks=0;const problems=[];
 for(const theme of themes){await b.eval(`localStorage.setItem('lume:store:v1',${JSON.stringify(JSON.stringify({...store,theme}))})`);await b.go('/review-studio');await b.until(`!!document.querySelector('.boutique-${theme}')`);
 for(const width of widths){await b.size(width);await b.eval('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');const issue=await b.eval(`(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('.boutique *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+2||r.left < -2)}).slice(0,8).map(e=>({tag:e.tagName,c:e.className,text:e.textContent.slice(0,60),rect:JSON.stringify(e.getBoundingClientRect())}))}))()`);checks++;if(issue.scroll>width+1||issue.overflow.length)problems.push({theme,page:'store',width,...issue});if(width===390||width===1440)await b.shot(theme+'-'+width);}
 // Search, categories, empty results, navigation, custom details, sold out.
 await b.eval(`document.querySelector('input[type=search]').focus()`);await b.send('Input.insertText',{text:'no such product'});await b.until(`!!document.querySelector('.boutique-empty')`);checks++;
 await b.go('/review-studio/p/p0');await b.until(`!!document.querySelector('.product-info')`);
 for(const width of widths){await b.size(width);await b.eval('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');const issue=await b.eval(`({scroll:document.documentElement.scrollWidth,details:document.querySelectorAll('.product-detail').length})`);checks++;if(issue.scroll>width+1||issue.details!==3)problems.push({theme,page:'product',width,...issue});if(width===390)await b.shot(theme+'-product');}
 await b.eval(`document.querySelector('.product-order-button').click()`);await b.until(`!!document.querySelector('input[aria-label="Your name"]')`);checks++;
 await b.go('/review-studio/p/p2');await b.until(`!!document.querySelector('.product-order-button')`);if(!await b.eval(`document.querySelector('.product-order-button').disabled`))problems.push({theme,soldOutButtonEnabled:true});checks++;
 }
 fs.writeFileSync(path.join(__dirname,'../review-artifacts/responsive-results.json'),JSON.stringify({checks,problems},null,2));console.log(JSON.stringify({checks,problems},null,2));b.socket.close();if(problems.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
