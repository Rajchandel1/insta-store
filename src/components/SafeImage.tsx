"use client";
import { useState, type ImgHTMLAttributes } from "react";
export default function SafeImage({ src, alt = "", ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState<typeof src>();
  return <img {...props} src={src && failed !== src ? src : "/image-unavailable.svg"} alt={alt} onError={() => setFailed(src)} />;
}
