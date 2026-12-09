import {notFound} from "next/navigation";
import {publicStore,serialize} from "@/server/repositories/stores";
import StoreTemplate from "@/components/StoreTemplate";
import type {Store} from "@/lib/store";
export const dynamic="force-dynamic";
export default async function StorefrontPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const s=await publicStore(slug);if(!s)notFound();return <StoreTemplate store={serialize(s) as unknown as Store}/>;}
