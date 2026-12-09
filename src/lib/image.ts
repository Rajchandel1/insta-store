"use client";

<<<<<<< HEAD
// Resize before transfer; the server verifies and recompresses images as WebP.

export async function fileToDataURL(file: File, maxDim = 512, quality = 0.85): Promise<string> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml" || file.size > 10 * 1024 * 1024) throw new Error("Choose a supported image under 10 MB.");
=======
// Convert a File to a resized data URL (so logos/banners persist in localStorage
// without ballooning size). In production swap this with Cloudinary/S3 upload.

export async function fileToDataURL(file: File, maxDim = 512, quality = 0.85): Promise<string> {
>>>>>>> origin/main
  const reader = new FileReader();
  const data: string = await new Promise((res, rej) => {
    reader.onload = () => res(reader.result as string);
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });
  // Resize via canvas
  const img = await loadImage(data);
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
<<<<<<< HEAD
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Image processing failed");
  ctx.drawImage(img, 0, 0, w, h);
  const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("Image conversion failed")),"image/webp",quality));
  const form=new FormData();form.append("file",blob,"image.webp");const response=await fetch("/api/uploads",{method:"POST",body:form,credentials:"same-origin"});const result=await response.json().catch(()=>null);if(!response.ok)throw new Error(response.status===401?"Your session expired. Sign in again, then retry the upload.":result?.error||"Image upload failed. Please try again.");if(typeof result?.url!=="string")throw new Error("Image upload returned an invalid response.");return result.url;
=======
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return data;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
>>>>>>> origin/main
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
}
