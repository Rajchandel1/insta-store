import {notFound} from "next/navigation";
import {publicStore,serialize} from "@/server/repositories/stores";
import ProductClient from "./ProductClient";
import type {Store} from "@/lib/store";
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{slug:string;pid:string}>}){const keys=await params;const s=await publicStore(keys.slug);if(!s||!s.products.some(p=>p.id===keys.pid))notFound();return <ProductClient key={`${keys.slug}/${keys.pid}`} params={keys} initial={serialize(s) as unknown as Store}/>;}
