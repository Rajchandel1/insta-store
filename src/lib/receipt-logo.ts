// Share one small, CORS-safe image between the on-screen receipt and PDF export.
const logos=new Map<string,Promise<HTMLImageElement|null>>();
export function loadReceiptLogo(url:string|undefined):Promise<HTMLImageElement|null>{
 if(!url||!url.startsWith('https://')||typeof Image==='undefined')return Promise.resolve(null);
 const cached=logos.get(url);if(cached)return cached;
 const loading=new Promise<HTMLImageElement|null>(resolve=>{
  const image=new Image();
  let settled=false;
  const finish=(value:HTMLImageElement|null)=>{if(settled)return;settled=true;clearTimeout(timer);image.onload=null;image.onerror=null;resolve(value);};
  const timer=setTimeout(()=>finish(null),1200);
  image.crossOrigin='anonymous';image.decoding='async';image.referrerPolicy='no-referrer';
  image.onload=()=>finish(image.naturalWidth&&image.naturalHeight?image:null);
  image.onerror=()=>finish(null);
  image.src=url;
 });
 if(logos.size>=20)logos.delete(logos.keys().next().value!);
 logos.set(url,loading);return loading;
}
