import {requireUser} from "@/server/auth/permissions";
import {uploadImage} from "@/server/storage/images";
import {limit} from "@/server/services/public";
import {respond,sameOrigin,HttpError} from "@/server/http/errors";
export const runtime="nodejs";
export async function POST(req:Request){return respond(async()=>{sameOrigin(req);const user=await requireUser();await limit(req,`upload:${user}`,30);if(Number(req.headers.get("content-length"))>10*1024*1024+100_000)throw new HttpError(413,"Choose an image under 10 MB.");const file=(await req.formData()).get("file");if(!(file instanceof File))throw new HttpError(400,"Image required");return uploadImage(user,file);});}
