import {notFound} from "next/navigation";
import {publicStore,serialize,suspendedPublicStore} from "@/server/repositories/stores";
import PublicStorefront from "./PublicStorefront";
import SuspendedShopNotice from "@/components/SuspendedShopNotice";
import type {Store} from "@/lib/store";
export const dynamic="force-dynamic";
export default async function StorefrontPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const suspended=await suspendedPublicStore(slug);if(suspended)return <SuspendedShopNotice owner={false} shopName={suspended.name}/>;const s=await publicStore(slug);if(!s)notFound();return <PublicStorefront key={slug} initial={serialize(s) as unknown as Store}/>;}
