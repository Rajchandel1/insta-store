import { themes, type Theme } from "@/lib/store";
export const templateKeys = ["coquette", "editorial", "scrapbook", "pop-club", "botanical", "showroom"] as const;
export type TemplateId = typeof templateKeys[number];
export const templateInfo: Record<TemplateId, {
    title: string;
    detail: string;
    businesses: string;
}> = {
    coquette: { title: "Coquette", detail: "Soft colour, delicate frames, a little joie de vivre.", businesses: "Jewellery · Crochet · Flowers · Gifts" },
    editorial: { title: "Editorial", detail: "A magazine’s point of view. Confident type, considered space.", businesses: "Fashion · Perfume · Premium accessories" },
    scrapbook: { title: "Scrapbook", detail: "Paper layers, personal notes, and stories behind every piece.", businesses: "Artists · Stationery · Handmade crafts" },
    "pop-club": { title: "Pop Club", detail: "Big personality. Bold graphics. Impossible to scroll past.", businesses: "Stickers · Streetwear · Custom gifts" },
    botanical: { title: "Botanical", detail: "An organic rhythm for thoughtfully made everyday things.", businesses: "Skincare · Candles · Plants · Natural goods" },
    showroom: { title: "Showroom", detail: "An immersive cover, a visual lookbook, and space for your brand to breathe.", businesses: "Homeware · Clothing · Design objects · Accessories" },
};
const legacy: Record<string, TemplateId> = { social: "showroom", ivory: "editorial", noir: "editorial", blossom: "coquette", funk: "pop-club", garden: "botanical", midnight: "editorial", coffee: "scrapbook", balsam: "botanical", lavender: "coquette", velvet: "editorial", kona: "botanical", vintage: "scrapbook" };
export function resolveTemplate(theme: string): TemplateId { return templateKeys.includes(theme as TemplateId) ? theme as TemplateId : legacy[theme] || "editorial"; }
export type StorefrontMode = "light" | "dark";
const darkPalettes: Record<TemplateId, {bg:string;text:string;accent:string;surface:string}> = {
    coquette: {bg:"#241920",text:"#F8E7EB",accent:"#E8A9BF",surface:"#392730"},
    editorial: {bg:"#191817",text:"#F4EDE3",accent:"#D9BB91",surface:"#292623"},
    scrapbook: {bg:"#252019",text:"#F3E6D1",accent:"#DDB58C",surface:"#393027"},
    "pop-club": {bg:"#20182F",text:"#FFF0D5",accent:"#FFD36B",surface:"#38274D"},
    botanical: {bg:"#19251F",text:"#E8EFDF",accent:"#B7D19D",surface:"#293B30"},
    showroom: {bg:"#171B21",text:"#F1EEE8",accent:"#B9C7D8",surface:"#252C35"}
};
export function templatePalette(theme: string, mode: StorefrontMode = "light") {
    const key = resolveTemplate(theme);
    const palette = themes[key];
    return mode === "dark" ? {...palette,...darkPalettes[key]} : palette;
}
