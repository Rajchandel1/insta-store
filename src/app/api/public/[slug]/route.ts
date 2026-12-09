import {readPublic} from "@/server/services/public";
import {respond} from "@/server/http/errors";
export async function GET(_:Request,{params}:{params:Promise<{slug:string}>}){return respond(async()=>readPublic((await params).slug));}
