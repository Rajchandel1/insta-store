"use client";
import {useEffect,useState} from 'react';
import {acknowledgeReceipt,receiptAmount,savedReceipt,whatsappOrderUrl,type OrderReceipt} from '@/lib/order-receipt';
import AsyncButton from './AsyncButton';
import ShoppingDialog from './ShoppingDialog';
import {loadReceiptLogo} from '@/lib/receipt-logo';

export default function ReceiptHost(){
 const [receipt,setReceipt]=useState<OrderReceipt|null>(null);
 const [open,setOpen]=useState(false);
 useEffect(()=>{
  let timer:ReturnType<typeof setTimeout>|undefined;
  function returned(){
   if(document.visibilityState!=='visible')return;
   const saved=savedReceipt();if(!saved)return;
   setReceipt(saved.receipt);if(saved.pending)setOpen(true);
  }
  function placed(){const saved=savedReceipt();if(saved)setReceipt(saved.receipt);clearTimeout(timer);timer=setTimeout(returned,3000);}
  returned();window.addEventListener('lume:order:placed',placed);window.addEventListener('focus',returned);window.addEventListener('pageshow',returned);document.addEventListener('visibilitychange',returned);
  return()=>{clearTimeout(timer);window.removeEventListener('lume:order:placed',placed);window.removeEventListener('focus',returned);window.removeEventListener('pageshow',returned);document.removeEventListener('visibilitychange',returned);};
 },[]);
 function close(){acknowledgeReceipt();setOpen(false);}
 if(!receipt)return null;
 return <>{!open&&<AsyncButton className="receipt-reopen" onClick={()=>setOpen(true)}><ReceiptIcon/>Your receipt</AsyncButton>}{open&&<ShoppingDialog label="Your order receipt" onClose={close}><div className="receipt-panel">
  <div className="receipt-panel-heading"><div><span className="receipt-eyebrow">A LITTLE SOMETHING TO KEEP</span><h2>Your order, on paper.</h2><p>Saved with {receipt.storeName}. Keep a copy for yourself.</p></div><AsyncButton className="receipt-close" onClick={close} aria-label="Close receipt">×</AsyncButton></div>
  <div className="receipt-machine" aria-hidden="true"><div className="receipt-machine-top"><span className="receipt-machine-light"/><span>LUMÉ / ORDER DESK</span><i/></div><div className="receipt-machine-slot"/></div>
  <div className="receipt-output"><article className="receipt-paper" key={receipt.id}>
   <ReceiptLogo url={receipt.storeLogoUrl}/><h3>{receipt.storeName}</h3><p className="receipt-paper-subtitle">A good find. A little joy.</p>
   <div className="receipt-reference"><span>ORDER RECEIPT</span><strong>#{receipt.id.slice(-10).toUpperCase()}</strong><time dateTime={receipt.createdAt}>{new Date(receipt.createdAt).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})}</time></div>
   <div className="receipt-item"><div><strong>{receipt.productName}</strong><span>{receipt.qty} × {receiptAmount(receipt.totalMinor/receipt.qty)}</span></div><b>{receiptAmount(receipt.totalMinor)}</b></div>
   <div className="receipt-total"><span>Order total</span><strong>{receiptAmount(receipt.totalMinor)}</strong></div>
   <div className="receipt-delivery"><span className="receipt-eyebrow">PREPARED FOR</span><strong>{receipt.customer.name}</strong><span>{receipt.customer.phone}</span><p>{receipt.customer.address}</p>{receipt.customer.notes&&<p className="receipt-note">Note: {receipt.customer.notes}</p>}</div>
   <p className="receipt-status"><span/>Order received · awaiting seller confirmation</p><p className="receipt-payment-note">Payment is not recorded. Confirm payment and delivery with the seller on WhatsApp.</p>
   <div className="receipt-barcode" aria-hidden="true"/><p className="receipt-thanks">Thank you for shopping.</p><span className="receipt-powered">MADE WITH LUMÉ</span>
  </article></div>
  <div className="receipt-actions"><AsyncButton className="receipt-download" onClick={async()=>{const {downloadReceipt}=await import('@/lib/receipt-pdf');await downloadReceipt(receipt);}}><ReceiptIcon/>Download receipt PDF</AsyncButton><a href={whatsappOrderUrl(receipt)} target="_blank" rel="noopener noreferrer">Open WhatsApp again ↗</a></div>
 </div></ShoppingDialog>}</>;
}
function ReceiptLogo({url}:{url?:string}){
 const [loaded,setLoaded]=useState<string|null>(null);
 useEffect(()=>{let active=true;setLoaded(null);void loadReceiptLogo(url).then(image=>{if(active&&image)setLoaded(url!);});return()=>{active=false;};},[url]);
 return loaded&&loaded===url?<img className="receipt-store-logo" src={loaded} crossOrigin="anonymous" referrerPolicy="no-referrer" alt="" width="72" height="56" onError={()=>setLoaded(null)}/>:null;
}
function ReceiptIcon(){return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 7h6M9 11h6M9 15h3"/></svg>;}
