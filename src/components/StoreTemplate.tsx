"use client";
import Coquette, { CoquetteProduct } from "./templates/Coquette";
import Editorial, { EditorialProduct } from "./templates/Editorial";
import Scrapbook, { ScrapbookProduct } from "./templates/Scrapbook";
import PopClub, { PopClubProduct } from "./templates/PopClub";
import Botanical, { BotanicalProduct } from "./templates/Botanical";
import Showroom, { ShowroomProduct } from "./templates/Showroom";
import { resolveTemplate } from "./templates/registry";
import type { TemplateProps, ProductPresentationProps } from "./templates/shared";
import "./templates/template-copy-safety.css";
export { templateInfo } from "./templates/registry";
const renderers = { coquette: Coquette, editorial: Editorial, scrapbook: Scrapbook, "pop-club": PopClub, botanical: Botanical, showroom: Showroom };
const productRenderers = { coquette: CoquetteProduct, editorial: EditorialProduct, scrapbook: ScrapbookProduct, "pop-club": PopClubProduct, botanical: BotanicalProduct, showroom: ShowroomProduct };
export default function StoreTemplate(props: TemplateProps) { const Template = renderers[resolveTemplate(props.store.theme)]; return <Template {...props}/>; }
export function ProductTemplate(props: ProductPresentationProps) { const Template = productRenderers[resolveTemplate(props.store.theme)]; return <Template {...props}/>; }
