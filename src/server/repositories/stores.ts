import "server-only";
import { db } from "@/server/db/prisma";
import {instagramLink} from "@/lib/instagram";
import type { Prisma } from "@prisma/client";
const catalog = {categories:true,products:{where:{archived:false},include:{reviews:{orderBy:{date:"desc" as const}}}}} satisfies Prisma.StoreInclude;
export const privateInclude={...catalog,orders:{orderBy:{createdAt:"desc" as const}}} satisfies Prisma.StoreInclude;
export async function ownedStore(userId:string){return db.store.findFirst({where:{members:{some:{userId,role:"OWNER"}}},orderBy:{createdAt:"asc"},include:privateInclude});}
export async function publicStore(slug:string){return db.store.findFirst({where:{slug,published:true,suspended:false},include:catalog});}
export async function suspendedPublicStore(slug:string){return db.store.findFirst({where:{slug,published:true,suspended:true},select:{name:true}});}
export function serialize(s:NonNullable<Awaited<ReturnType<typeof publicStore>>> & {orders?:Prisma.OrderGetPayload<{}>[]}, privateView=false){
 const {id,updatedAt,createdAt,revision,published,suspended,products,categories,orders,templateContent,...settings}=s;
 return {...Object.fromEntries(Object.entries(settings).filter(([,v])=>v!==null)),templateContent:templateContent??{},instagram:instagramLink(settings.instagram??undefined,true),createdAt:createdAt.toISOString(),revision,...(privateView?{published,suspended}:{}),categories:categories.map(c=>c.name),products:products.map(({storeId,priceMinor,archived,reviews,...p})=>({...Object.fromEntries(Object.entries(p).filter(([,v])=>v!==null)),price:priceMinor/100,reviews:reviews.map(({id,author,rating,text,date})=>({id,author,rating,text,date:date.toISOString()}))})),orders:privateView?(orders??[]).map(({storeId,requestId,totalMinor,createdAt,...o})=>({...o,total:totalMinor/100,createdAt:createdAt.toISOString()})):[]};
}
