"use client";
import {useRef,useState,useSyncExternalStore,type ComponentPropsWithRef,type MouseEvent} from 'react';
import {notify} from '@/lib/feedback';
import {isStoreSaving,subscribeStoreSaving} from '@/lib/store';
type Props=Omit<ComponentPropsWithRef<'button'>,'onClick'> & {onClick?:(event:MouseEvent<HTMLButtonElement>)=>unknown;busy?:boolean};

export default function AsyncButton({onClick,children,disabled,busy=false,type='button',...props}:Props){
 const [pending,setPending]=useState(false);
 const running=useRef(false);
 const saving=useSyncExternalStore(subscribeStoreSaving,isStoreSaving,()=>false);
 async function click(event:MouseEvent<HTMLButtonElement>){
  if(running.current||disabled||busy||isStoreSaving())return;
  running.current=true;
  try{
   const result=onClick?.(event);
   if(result&&typeof (result as PromiseLike<unknown>).then==='function'){
    setPending(true);
    await result;
   }
  }catch(error){notify(error instanceof Error?error.message:'Unable to complete this action. Please retry.','error');}
  finally{running.current=false;setPending(false);}
 }
 return <button {...props} type={type} disabled={disabled||pending||busy||saving} aria-busy={pending||busy||undefined} onClick={click}>{(pending||busy)&&<span className="arrlo-spinner action-spinner" aria-hidden="true"/>}{children}</button>;
}
