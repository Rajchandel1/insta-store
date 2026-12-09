"use client";
<<<<<<< HEAD
import AsyncButton from "@/components/AsyncButton";
import StyledSelect from "@/components/StyledSelect";
=======
>>>>>>> origin/main
import { useRef, useState } from "react";
import { fileToDataURL } from "@/lib/image";
import { Photo } from "./templates/shared";
export default function HeroImageEditor({ value, position = "center", onChange, onPositionChange }: {
    value?: string;
    position?: "center" | "top" | "bottom";
    onChange: (image: string | undefined) => void;
    onPositionChange: (position: "center" | "top" | "bottom") => void;
}) {
    const input = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    async function upload(file?: File) { if (!file)
        return; setError(""); if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
        setError("Choose a JPG, PNG, WebP or another supported photo.");
        return;
    } if (file.size > 10 * 1024 * 1024) {
        setError("Choose an image smaller than 10 MB.");
        return;
    } setBusy(true); try {
        onChange(await fileToDataURL(file, 1400, .82));
    }
<<<<<<< HEAD
    catch (error) {
        setError(error instanceof Error?error.message:"Image upload failed.");
=======
    catch {
        setError("We couldn’t open that image. Please try another photo.");
>>>>>>> origin/main
    }
    finally {
        setBusy(false);
        if (input.current)
            input.current.value = "";
    } }
<<<<<<< HEAD
    return <div className="hero-image-editor"><div className="hero-image-editor-preview">{value ? <Photo key={value} src={value} alt="Your storefront cover" position={position}/> : <div className="hero-upload-empty"><span>Your first impression.</span><p>Add a brand photo, a collection shot or a behind-the-scenes moment.</p></div>}</div><div className="hero-image-editor-copy"><h3>Your storefront cover</h3><p>This image appears in the first section of every template. Without a cover, we’ll use an available product image.</p><div className="hero-image-editor-actions"><AsyncButton type="button" busy={busy} onClick={() => input.current?.click()}>{busy ? "Preparing image…" : value ? "Change cover image" : "Upload cover image"}</AsyncButton>{value && <AsyncButton type="button" disabled={busy} onClick={() => { onChange(undefined); setError(""); }}>Remove cover</AsyncButton>}</div><input aria-label="Upload storefront cover" ref={input} type="file" accept="image/*" className="sr-only" onChange={e => upload(e.target.files?.[0])}/>{value && <label className="hero-position-label">Keep this part in view<StyledSelect value={position} onChange={e => onPositionChange(e.target.value as "center" | "top" | "bottom")}><option value="center">Centre of the image</option><option value="top">Top of the image</option><option value="bottom">Bottom of the image</option></StyledSelect></label>}{error && <p role="alert" className="text-rose-700">{error}</p>}<small>Photos are resized automatically for faster loading.</small></div></div>;
=======
    return <div className="hero-image-editor"><div className="hero-image-editor-preview">{value ? <Photo key={value} src={value} alt="Your storefront cover" position={position}/> : <div className="hero-upload-empty"><span>Your first impression.</span><p>Add a brand photo, a collection shot or a behind-the-scenes moment.</p></div>}</div><div className="hero-image-editor-copy"><h3>Your storefront cover</h3><p>This image appears in the first section of every template. Without a cover, we’ll use an available product image.</p><div className="hero-image-editor-actions"><button type="button" disabled={busy} onClick={() => input.current?.click()}>{busy ? "Preparing image…" : value ? "Change cover image" : "Upload cover image"}</button>{value && <button type="button" disabled={busy} onClick={() => { onChange(undefined); setError(""); }}>Remove cover</button>}</div><input aria-label="Upload storefront cover" ref={input} type="file" accept="image/*" className="sr-only" onChange={e => upload(e.target.files?.[0])}/>{value && <label className="hero-position-label">Keep this part in view<select value={position} onChange={e => onPositionChange(e.target.value as "center" | "top" | "bottom")}><option value="center">Centre of the image</option><option value="top">Top of the image</option><option value="bottom">Bottom of the image</option></select></label>}{error && <p role="alert" className="text-rose-700">{error}</p>}<small>Photos are resized automatically for faster loading.</small></div></div>;
>>>>>>> origin/main
}
