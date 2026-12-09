import "server-only";
import {db} from "@/server/db/prisma";
export async function adminOverview(userId:string){const u=await db.user.findUnique({where:{id:userId},select:{role:true}});if(u?.role!=="ADMIN")return null;const [users,stores,products,orders,recent]=await Promise.all([db.user.count(),db.store.count(),db.product.count({where:{archived:false}}),db.order.count(),db.store.findMany({take:50,orderBy:{createdAt:"desc"},select:{name:true,slug:true,published:true,createdAt:true,_count:{select:{products:true,orders:true}}}})]);return {users,stores,products,orders,recent};}
