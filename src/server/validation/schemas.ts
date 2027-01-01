import { z } from "zod";
import {instagramLink} from "@/lib/instagram";
import {getTemplateField, compactTemplateContent} from "@/lib/template-content";

export const templateContentSchema = z.record(z.string().max(32), z.record(z.string().max(40), z.string().trim().min(1).max(160))).superRefine((content, context) => {
  if (Object.keys(content).length > 6) {
    context.addIssue({ code: 'custom', message: 'Too many template configurations.' });
  }
  for (const [theme, values] of Object.entries(content)) {
    if (Object.keys(values).length > 20) {
      context.addIssue({ code: 'custom', path: [theme], message: 'Too many text overrides.' });
    }
    for (const [key, value] of Object.entries(values)) {
      const definition = getTemplateField(theme, key);
      if (!definition || value.length > definition.maxLength) {
        context.addIssue({ code: 'custom', path: [theme, key], message: 'Invalid template text or character limit exceeded.' });
      }
    }
  }
}).transform(compactTemplateContent);

const str=(n:number)=>z.string().max(n);
const id=z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/);
export const media=z.string().max(2048).refine(v=>!v||/^https:\/\//.test(v)||/^\/template-samples\/[a-z0-9-]+\.svg$/.test(v),"Invalid image URL");
export const status=z.enum(["new","confirmed","shipped","delivered","cancelled"]);
export const product=z.object({id,name:str(200).min(1),price:z.number().positive().max(100000).refine(v=>Math.abs(v*100-Math.round(v*100))<0.00001),image:media,images:z.array(media).max(12).optional(),details:z.array(z.object({id,label:str(100),value:str(500),style:z.enum(["tile","badge","row"])})).max(50).optional(),description:str(10000).optional(),category:str(100).optional(),inStock:z.boolean(),reviews:z.array(z.object({id})).max(5000).optional()});
const reserved=new Set(["api","admin-ar","dashboard","onboarding","signin","auth","privacy","terms","s","_next"]);
export const snapshot=z.object({slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(32).refine(v=>!reserved.has(v)),name:str(150).min(1),tagline:str(300),category:str(100),phone:str(40),instagram:str(200).refine(v=>!v.trim()||!!instagramLink(v),"Enter a full Instagram link").transform(v=>instagramLink(v)).optional(),logo:str(30).optional(),logoUrl:media.optional(),banner:media.optional(),bannerPosition:z.enum(["center","top","bottom"]).optional(),theme:z.enum(["coquette","editorial","scrapbook","pop-club","botanical","showroom","social","ivory","noir","blossom","funk","garden","midnight","coffee","balsam","lavender","velvet","kona","vintage"]),about:str(10000).optional(),templateContent:templateContentSchema.optional(),currency:z.literal("₹"),products:z.array(product).max(500),categories:z.array(str(100)).max(100),orders:z.array(z.object({id,status})).max(10000),revision:z.number().int().nonnegative().optional(),published:z.boolean().optional()});
export const checkout=z.object({productId:id,requestId:z.string().uuid(),qty:z.number().int().min(1).max(99),customer:z.object({name:str(150).min(1),phone:str(40).refine(v=>/^[+\d\s().-]+$/.test(v)&&v.replace(/\D/g,"").length>=7&&v.replace(/\D/g,"").length<=15),address:str(1000).min(1),notes:str(1000).optional()})});
export const review=z.object({productId:id,author:str(100).min(1),rating:z.number().int().min(1).max(5),text:str(2000).min(1)});
