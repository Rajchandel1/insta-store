"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentProps } from "react";
export default function RouteLink({children, onClick, ...props}: ComponentProps<typeof Link>) {
  const path = usePathname();
  const [pending,setPending] = useState(false);
  useEffect(()=>{setPending(false)},[path]);
  useEffect(()=>{if (!pending) return; const id=setTimeout(()=>setPending(false),15000); return ()=>clearTimeout(id)},[pending]);
  return <Link {...props} aria-busy={pending} onClick={e=>{if(pending){e.preventDefault();return;} onClick?.(e); if(!e.defaultPrevented && e.button===0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && props.target!=="_blank" && typeof props.href==="string" && props.href!==path && !props.href.startsWith("#")) setPending(true)}}>{pending?<><span className="arrlo-spinner" aria-hidden/> Loading…</>:children}</Link>;
}
