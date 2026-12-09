import {auth} from "@/server/auth/config";
import {ownedStore} from "@/server/repositories/stores";
import {redirect} from "next/navigation";
export default async function Continue(){const session=await auth();const id=(session?.user as {id?:string}|undefined)?.id;if(!id)redirect("/signin");const store=await ownedStore(id);redirect(store?(store.published?"/dashboard":"/onboarding/theme"):"/onboarding/shop");}
