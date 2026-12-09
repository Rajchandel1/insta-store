import {requireUser} from "@/server/auth/permissions";
import {readSeller,updateSeller,archiveSeller} from "@/server/services/stores";
import {respond,body,sameOrigin} from "@/server/http/errors";
export async function GET(){return respond(async()=>readSeller(await requireUser()));}
export async function PUT(req:Request){return respond(async()=>{sameOrigin(req);return updateSeller(await requireUser(),await body(req));});}
export async function DELETE(req:Request){return respond(async()=>{sameOrigin(req);return archiveSeller(await requireUser());});}
