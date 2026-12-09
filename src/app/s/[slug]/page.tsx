<<<<<<< HEAD
import {notFound} from "next/navigation";
import {publicStore,serialize} from "@/server/repositories/stores";
import StoreTemplate from "@/components/StoreTemplate";
import type {Store} from "@/lib/store";
export const dynamic="force-dynamic";
export default async function StorefrontPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const s=await publicStore(slug);if(!s)notFound();return <StoreTemplate store={serialize(s) as unknown as Store}/>;}
=======
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadStore, type Store } from "@/lib/store";
import StoreTemplate from "@/components/StoreTemplate";
export default function StorefrontPage({ params }: { params: { slug: string } }) {
 const [store, setStore] = useState<Store | null>(null);
 const [loaded, setLoaded] = useState(false);
 useEffect(() => { const refresh = () => { const s = loadStore(); setStore(s?.slug === params.slug ? s : null); setLoaded(true); }; refresh(); window.addEventListener("lume:store:change", refresh); return () => window.removeEventListener("lume:store:change", refresh); }, [params.slug]);
 if (!loaded) return <div className="grid min-h-screen place-items-center bg-cream">Loading the collection…</div>;
 if (!store) return <main className="grid min-h-screen place-items-center bg-cream px-6 text-center"><div><h1 className="font-display text-4xl">Store not found</h1><p className="mt-3">This shop hasn’t been set up yet.</p><Link href="/" className="btn-primary mt-6 px-5 py-3">Create your own →</Link></div></main>;
 return <StoreTemplate store={store} />;
}
>>>>>>> origin/main
