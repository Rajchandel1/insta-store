import "server-only";
import {db} from "@/server/db/prisma";
import {ownedStore,privateInclude,serialize} from "@/server/repositories/stores";
import {snapshot} from "@/server/validation/schemas";
import {HttpError} from "@/server/http/errors";
import {prefixedSlug} from "./slug";
export async function readSeller(userId:string){const s=await ownedStore(userId);return s?serialize(s,true):null;}
export async function updateSeller(userId:string,input:unknown){
 const {products,categories,orders,revision,published,templateContent,...settings}=snapshot.parse(input);
 const data={
  ...settings,
  instagram:settings.instagram??null,
  logo:settings.logo??null,
  logoUrl:settings.logoUrl??null,
  banner:settings.banner??null,
  bannerPosition:settings.bannerPosition??null,
  about:settings.about??null,
  ...(templateContent !== undefined ? {templateContent} : {})
 };
 return db.$transaction(async tx=>{
  await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;
  let s=await tx.store.findFirst({where:{members:{some:{userId,role:"OWNER"}}},orderBy:{createdAt:"asc"}});
  // Serialize allocation of the same requested slug, including concurrent signups.
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${settings.slug}))::text AS lock`;
  let attempt=0;
  for (;;) {
   const slug=prefixedSlug(settings.slug,attempt);
   const taken=await tx.store.findUnique({where:{slug},select:{id:true}});
   if(!taken||taken.id===s?.id){data.slug=slug;break;}
   if(++attempt>10000)throw new HttpError(409,"Unable to allocate a store link. Try another name.");
  }
  if(s?.suspended)throw new HttpError(403,"Your shop is suspended. Please contact the admin.");
  if(s){if(revision!==s.revision)throw new HttpError(409,"Store changed. Reload and try again.");const changed=await tx.store.updateMany({where:{id:s.id,revision,suspended:false},data:{...data,published:published??s.published,revision:{increment:1}}});if(!changed.count)throw new HttpError(409,"Store changed. Reload and try again.");}
  else {if(revision!==undefined)throw new HttpError(409,"Store no longer exists");s=await tx.store.create({data:{...data,published:published??false,members:{create:{userId,role:"OWNER"}}}});}
  const storeId=s.id;
  const existingProducts=await tx.product.findMany({where:{storeId,archived:false}});
  const existingOrders=await tx.order.findMany({where:{storeId},select:{id:true,status:true}});
  await tx.category.deleteMany({where:{storeId,name:{notIn:categories}}});
  if(categories.length)await tx.category.createMany({data:[...new Set(categories)].map(name=>({storeId,name})),skipDuplicates:true});
  await tx.product.updateMany({where:{storeId,id:{notIn:products.map(p=>p.id)}},data:{archived:true}});
  for(const p of products){const {id,price,reviews,...rest}=p;const values={...rest,priceMinor:Math.round(price*100),images:p.images??[],details:p.details??[],description:p.description??null,category:p.category??null,archived:false};const old=existingProducts.find(x=>x.id===id);const keys=Object.keys(values) as (keyof typeof values)[];if(!old||keys.some(k=>JSON.stringify(old[k])!==JSON.stringify(values[k])))await tx.product.upsert({where:{storeId_id:{storeId,id}},create:{storeId,id,...values},update:values});if(reviews)await tx.review.deleteMany({where:{storeId,productId:id,id:{notIn:reviews.map(r=>r.id)}}});}
  for(const o of orders)if(existingOrders.some(x=>x.id===o.id&&x.status!==o.status))await tx.order.updateMany({where:{storeId,id:o.id,status:{not:o.status}},data:{status:o.status}});
  await tx.mediaAsset.updateMany({where:{userId,storeId:null},data:{storeId}});
  await tx.auditLog.create({data:{actorId:userId,action:"STORE_SAVE",targetId:storeId}});
  const result=await tx.store.findUniqueOrThrow({where:{id:storeId},include:privateInclude});return serialize(result,true);
 },{timeout:20000});
}
export async function archiveSeller(userId:string){const s=await ownedStore(userId);if(s)await db.store.update({where:{id:s.id},data:{published:false,revision:{increment:1}}});return {ok:true};}
