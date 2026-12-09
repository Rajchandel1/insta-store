import "server-only";
import { auth } from "./config";
import { HttpError } from "@/server/http/errors";
export async function requireUser() { const session=await auth(); const id=(session?.user as {id?:string}|undefined)?.id; if(!id) throw new HttpError(401,"Sign in required"); return id; }
