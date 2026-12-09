import {z} from 'zod';

export const receiptSchema=z.object({
 id:z.string().min(1).max(80),storeName:z.string().max(150),storeSlug:z.string().max(32),storePhone:z.string().max(40),
 storeLogoUrl:z.string().max(2048).url().refine(value=>value.startsWith('https://')).optional(),
 productId:z.string().max(80),productName:z.string().max(200),qty:z.number().int().min(1).max(99),
 totalMinor:z.number().int().nonnegative(),createdAt:z.string().datetime(),
 customer:z.object({name:z.string().max(150),phone:z.string().max(40),address:z.string().max(1000),notes:z.string().max(1000).optional()}),
});
export type OrderReceipt=z.infer<typeof receiptSchema>;
export function receiptAmount(minor:number){return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:2}).format(minor/100);}
export function whatsappOrderUrl(receipt:OrderReceipt){
 let phone=receipt.storePhone.replace(/\D/g,'');if(phone.length===10)phone='91'+phone;
 if(phone.length<7||phone.length>15)throw new Error('The shop WhatsApp number is unavailable.');
 const message=[`Hi ${receipt.storeName}!`,`Order #${receipt.id}`,`${receipt.productName} × ${receipt.qty}`,`Order total: ${receiptAmount(receipt.totalMinor)}`,`Name: ${receipt.customer.name}`,`Phone: ${receipt.customer.phone}`,`Delivery address: ${receipt.customer.address}`,receipt.customer.notes?`Notes: ${receipt.customer.notes}`:'','Please confirm availability, delivery and payment.'].filter(Boolean).join('\n');
 return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

const receiptKey='lume:order-receipt:v1';
let memory:{receipt:OrderReceipt;pending:boolean}|null=null;
const attempts=new Map<string,{id:string;signature:string}>();
export function rememberReceipt(receipt:OrderReceipt){
 memory={receipt:receiptSchema.parse(receipt),pending:true};
 try{sessionStorage.setItem(receiptKey,JSON.stringify(memory));}catch{}
 if(typeof window!=='undefined')window.dispatchEvent(new Event('lume:order:placed'));
}
export function savedReceipt(){
 if(memory)return memory;
 try{const parsed=JSON.parse(sessionStorage.getItem(receiptKey)||'null');if(!parsed)return null;const result=receiptSchema.safeParse(parsed.receipt);if(result.success)return memory={receipt:result.data,pending:parsed.pending===true};}catch{}
 return null;
}
export function acknowledgeReceipt(){const saved=savedReceipt();if(!saved)return;memory={...saved,pending:false};try{sessionStorage.setItem(receiptKey,JSON.stringify(memory));}catch{}}

// Reuse an idempotency key after an interrupted request, including a page reload.
export function checkoutRequestId(slug:string,payload:unknown){
 const key=`lume:checkout:${slug}`;const signature=JSON.stringify(payload);
 const previous=attempts.get(key);if(previous?.signature===signature)return previous.id;
 try{const saved=JSON.parse(sessionStorage.getItem(key)||'null');if(saved?.signature===signature&&typeof saved.id==='string'&&/^[0-9a-f-]{36}$/i.test(saved.id))return saved.id;}catch{}
 const id=crypto.randomUUID();attempts.set(key,{id,signature});try{sessionStorage.setItem(key,JSON.stringify({id,signature}));}catch{}
 return id;
}
export function finishCheckout(slug:string){attempts.delete(`lume:checkout:${slug}`);try{sessionStorage.removeItem(`lume:checkout:${slug}`);}catch{}}
