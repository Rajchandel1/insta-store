import {receiptSchema,whatsappOrderUrl} from '@/lib/order-receipt';
type OrderData={id:string;productId:string;productName:string;qty:number;totalMinor:number;createdAt:Date;customer:unknown};
type Shop={name:string;slug:string;phone:string;logoUrl?:string|null};
export function orderResult(store:Shop,order:OrderData){
 const receipt=receiptSchema.parse({id:order.id,storeName:store.name,storeSlug:store.slug,storePhone:store.phone,storeLogoUrl:store.logoUrl||undefined,productId:order.productId,productName:order.productName,qty:order.qty,totalMinor:order.totalMinor,createdAt:order.createdAt.toISOString(),customer:order.customer});
 return {id:order.id,receipt,whatsappUrl:whatsappOrderUrl(receipt)};
}
