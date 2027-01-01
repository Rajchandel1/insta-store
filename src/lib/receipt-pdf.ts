import {PDFDocument} from 'pdf-lib';
import {receiptAmount,receiptSchema,type OrderReceipt} from './order-receipt';
import {loadReceiptLogo} from './receipt-logo';

export function wrapReceiptText(context:Pick<CanvasRenderingContext2D,'measureText'>,text:string,width:number){
 const lines:string[]=[];
 for(const paragraph of text.replace(/\r/g,'').split('\n')){
  let line='';
  for(const word of paragraph.split(/\s+/).filter(Boolean)){
   const candidate=line?`${line} ${word}`:word;
   if(context.measureText(candidate).width<=width){line=candidate;continue;}
   if(line){lines.push(line);line='';}
   for(const character of Array.from(word)){
    if(line&&context.measureText(line+character).width>width){lines.push(line);line='';}
    line+=character;
   }
  }
  lines.push(line);
 }
 return lines;
}

export function receiptCanvases(input:OrderReceipt,logo:HTMLImageElement|null=null){
 const receipt=receiptSchema.parse(input);
 const width=620,height=877,scale=2;
 const pages:HTMLCanvasElement[]=[];
 let context!:CanvasRenderingContext2D;
 let y=0;
 const ink='#30253b',muted='#8d7c99',accent='#654382';
 function font(size=12,weight=400){context.font=`${weight} ${size}px Inter, Arial, sans-serif`;context.textBaseline='top';}
 function page(){
  const canvas=document.createElement('canvas');canvas.width=width*scale;canvas.height=height*scale;
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('PDF rendering is unavailable in this browser.');
  context=ctx;context.scale(scale,scale);context.fillStyle='#f6f0f8';context.fillRect(0,0,width,height);
  context.fillStyle='#fffdfa';context.beginPath();context.roundRect(28,24,width-56,height-48,18);context.fill();
  context.fillStyle=accent;context.fillRect(52,48,34,3);font(9,600);context.fillStyle=muted;context.fillText('ARRLO / ORDER RECEIPT',98,46);
  y=86;pages.push(canvas);
  if(pages.length>1){text(receipt.storeName,19,600,ink);text('Your order receipt, continued.',10,400,muted);y+=16;}
 }
 function ensure(space:number){if(y+space>height-96)page();}
 function text(value:string,size=12,weight=400,color=ink,maxWidth=516){
  font(size,weight);const lines=wrapReceiptText(context,value,maxWidth);
  for(const line of lines){ensure(size*1.6);font(size,weight);context.fillStyle=color;context.fillText(line,52,y);y+=size*1.6;}
 }
 function label(value:string){ensure(40);y+=14;text(value,9,600,muted);y+=8;}
 function rule(){ensure(18);context.strokeStyle='#e8dfea';context.lineWidth=1;context.beginPath();context.moveTo(52,y);context.lineTo(568,y);context.stroke();y+=18;}
 page();
 if(logo){
  const factor=Math.min(72/logo.naturalWidth,56/logo.naturalHeight);
  try{context.drawImage(logo,52,y,logo.naturalWidth*factor,logo.naturalHeight*factor);y+=logo.naturalHeight*factor+16;}catch{/* The store name remains the fallback. */}
 }
 text(receipt.storeName,29,600);text('Good finds deserve a beautiful keepsake.',11,400,muted);y+=22;rule();
 text('ORDER REFERENCE',9,600,muted);text(`#${receipt.id}`,11,600);y+=5;
 text(new Date(receipt.createdAt).toLocaleString('en-IN',{dateStyle:'long',timeStyle:'short'}),10,400,muted);y+=16;
 label('01 / THE GOOD FIND');
 font(14,600);ensure(wrapReceiptText(context,receipt.productName,300).length*23+60);font(9,600);context.fillStyle=muted;context.fillText('ITEM',52,y);context.fillText('QTY',380,y);context.textAlign='right';context.fillText('AMOUNT',568,y);context.textAlign='left';y+=24;
 const itemY=y;text(receipt.productName,14,600,ink,300);
 const afterName=y;font(12,600);context.fillStyle=ink;context.fillText(String(receipt.qty),385,itemY);context.textAlign='right';context.fillText(receiptAmount(receipt.totalMinor),568,itemY);context.textAlign='left';y=afterName+5;
 text(`${receiptAmount(receipt.totalMinor/receipt.qty)} per item`,10,400,muted);y+=19;
 ensure(98);context.fillStyle=accent;context.beginPath();context.roundRect(44,y,532,80,12);context.fill();font(11,500);context.fillStyle='#eee3f5';context.fillText('ORDER TOTAL',64,y+17);font(28,600);context.fillStyle='#fff';context.textAlign='right';context.fillText(receiptAmount(receipt.totalMinor),552,y+30);context.textAlign='left';font(9);context.fillText('Seller confirmation pending',64,y+44);y+=103;
 label('02 / PREPARED FOR');text(receipt.customer.name,15,600);text(receipt.customer.phone,11,400,muted);y+=10;text(receipt.customer.address,12);y+=12;rule();
 if(receipt.customer.notes){label('A NOTE WITH YOUR ORDER');text(receipt.customer.notes,11);y+=12;rule();}
 label('WHAT HAPPENS NEXT');text('Your order has been received by the shop. Send the prepared WhatsApp message to confirm availability, delivery and payment with the seller.',11,400,muted);
 text('Payment is not recorded. This is an order receipt, not a payment confirmation.',10,500,accent);y+=15;text(`Shop contact: ${receipt.storePhone}`,10,400,muted);
 pages.forEach((canvas,index)=>{
  const ctx=canvas.getContext('2d')!;ctx.fillStyle='#ded1e6';ctx.fillRect(52,height-72,516,1);ctx.fillStyle=muted;ctx.font='400 9px Inter, Arial, sans-serif';ctx.textBaseline='top';ctx.textAlign='left';ctx.fillText('Thank you for shopping.  /  Made with Arrlo',52,height-54);ctx.textAlign='right';ctx.fillText(`${String(index+1).padStart(2,'0')} / ${String(pages.length).padStart(2,'0')}`,568,height-54);ctx.textAlign='left';
 });
 return pages;
}

export async function receiptPdfFromImages(receipt:OrderReceipt,images:string[]){
 const pdf=await PDFDocument.create();pdf.setTitle(`Order receipt ${receipt.id} · ${receipt.storeName}`);pdf.setAuthor(receipt.storeName);pdf.setCreator('Arrlo');pdf.setSubject('Order received; seller confirmation and payment pending');
 for(const data of images){const image=await pdf.embedPng(data);const page=pdf.addPage([595.28,841.89]);page.drawImage(image,{x:0,y:0,width:595.28,height:841.89});}
 return pdf.save();
}
export async function downloadReceipt(receipt:OrderReceipt){
 const logo=await loadReceiptLogo(receipt.storeLogoUrl);
 const canvases=receiptCanvases(receipt,logo);
 const bytes=await receiptPdfFromImages(receipt,canvases.map(canvas=>canvas.toDataURL('image/png')));
 const blob=new Blob([new Uint8Array(bytes)],{type:'application/pdf'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`${receipt.storeSlug}-receipt-${receipt.id}.pdf`;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
