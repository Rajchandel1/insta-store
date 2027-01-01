"use client";

import { useEffect, useRef } from "react";
import { initializeLanding } from "./arrlo-landing-runtime";
import { landingMarkup, landingStyles } from "./arrlo-landing-content";

export default function HomePage() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    element.innerHTML = landingMarkup;
    const cleanup = initializeLanding(element);
    return () => { cleanup(); element.classList.remove("motion"); element.innerHTML = landingMarkup; };
  }, []);
  return <><style>{landingStyles}</style><div id="arrlo-landing" ref={root} dangerouslySetInnerHTML={{ __html: landingMarkup }} /></>;
}
