"use client";
import {useEffect,useState} from "react";
import {hydrateStore,refreshStore,isStoreSaving,type Store} from "@/lib/store";
import PageLoading from "./PageLoading";
export default function StoreGate({initial,children}:{initial:Store|null;children:React.ReactNode}){const [ready,setReady]=useState(false);const [saving,setSaving]=useState(false);useEffect(()=>{const changed=()=>setSaving(isStoreSaving());window.addEventListener("lume:store:saving",changed);changed();return()=>window.removeEventListener("lume:store:saving",changed)},[]);useEffect(()=>{hydrateStore(initial);setReady(true);const timer=setInterval(()=>{if(document.visibilityState==="visible")void refreshStore();},15000);return()=>{clearInterval(timer);hydrateStore(null);};},[initial]);return ready?<>{saving&&<div role="status" className="store-saving"><span className="arrlo-spinner" aria-hidden="true"/>Saving changes…</div>}{children}</>:<PageLoading/>;}
