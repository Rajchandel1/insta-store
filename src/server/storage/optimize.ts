import sharp from "sharp";

export async function compressImage(input: Buffer) {
 const image=sharp(input,{limitInputPixels:40000000,failOn:'error'});
 const metadata=await image.metadata();
 if (!metadata.format || ['svg','pdf'].includes(metadata.format)) throw new Error('Unsupported image');
 const bytes=await image.rotate().resize(1600,1600,{fit:'inside',withoutEnlargement:true}).webp({quality:80,effort:5}).toBuffer();
 if(bytes.length>3_000_000)throw new Error('Compressed image too large');
 return bytes;
}
