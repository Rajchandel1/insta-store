import {createReview,limit} from "@/server/services/public";
import {respond,body,sameOrigin} from "@/server/http/errors";
export async function POST(req:Request,{params}:{params:Promise<{slug:string}>}){return respond(async()=>{sameOrigin(req);const {slug}=await params;await limit(req,"reviews",10);return createReview(slug,await body(req));});}
