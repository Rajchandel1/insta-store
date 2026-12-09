"use client";
import {createId} from "@/lib/id";
import StyledSelect from "@/components/StyledSelect";
import type { ProductDetail } from "@/lib/store";
export default function ProductDetailsEditor({ value = [], onChange }: {
    value?: ProductDetail[];
    onChange: (value: ProductDetail[]) => void;
}) {
    const update = (id: string, patch: Partial<ProductDetail>) => onChange(value.map(d => d.id === id ? { ...d, ...patch } : d));
    function move(index: number, delta: number) { const next = [...value]; [next[index], next[index + delta]] = [next[index + delta], next[index]]; onChange(next); }
    return <div className="custom-details-editor"><h3 className="font-display text-xl">Product details <span className="text-xs font-sans text-ink/50">Optional</span></h3><p>Share materials, care instructions or a special label. These describe your product; customers don’t select them.</p>{value.map((d, i) => <div className="custom-detail-editor" key={d.id}><div className="custom-detail-fields"><label>Label<input className="input" value={d.label} placeholder="e.g. Material" onChange={e => update(d.id, { label: e.target.value })}/></label><label>Value<input className="input" value={d.value} placeholder="e.g. Cotton yarn" onChange={e => update(d.id, { value: e.target.value })}/></label><label>Display style<StyledSelect className="input" value={d.style} onChange={e => update(d.id, { style: e.target.value as ProductDetail["style"] })}><option value="tile">Information tile</option><option value="badge">Badge</option><option value="row">Detail row</option></StyledSelect></label></div><div className="custom-detail-controls"><button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move detail ${i + 1} up`}>↑</button><button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label={`Move detail ${i + 1} down`}>↓</button><button type="button" onClick={() => onChange(value.filter(x => x.id !== d.id))} aria-label={`Remove detail ${i + 1}`}>Remove</button></div></div>)}<button type="button" className="custom-detail-add" onClick={() => onChange([...value, { id: createId(), label: "", value: "", style: "tile" }])}>+ Add a product detail</button></div>;
}
