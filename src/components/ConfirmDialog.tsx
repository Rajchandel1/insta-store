"use client";
import AsyncButton from "@/components/AsyncButton";
import ShoppingDialog from './ShoppingDialog';
export default function ConfirmDialog({title,body,onClose,onConfirm,label='Delete'}:{title:string;body:string;onClose:()=>void;onConfirm:()=>void;label?:string}){return <ShoppingDialog label={title} onClose={onClose}><div className="v3-confirm"><span className="v3-confirm-icon">!</span><h2 className="font-display text-2xl">{title}</h2><p className="mt-2 text-sm text-ink/70">{body}</p><div className="v3-confirm-actions"><AsyncButton type="button" className="btn-outline" onClick={onClose}>Cancel</AsyncButton><AsyncButton type="button" className="v3-danger" onClick={onConfirm}>{label}</AsyncButton></div></div></ShoppingDialog>}
