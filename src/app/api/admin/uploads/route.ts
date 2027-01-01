import { z } from "zod";
import { requireAdminSession } from "@/server/auth/admin-session";
import { db } from "@/server/db/prisma";
import { HttpError, respond, sameOrigin } from "@/server/http/errors";
import { limit } from "@/server/services/public";
import { uploadImage } from "@/server/storage/images";

export const runtime = "nodejs";

export async function POST(req: Request) {
  return respond(async () => {
    sameOrigin(req);
    await requireAdminSession();
    await limit(req, "admin-image-upload", 30);

    if (Number(req.headers.get("content-length")) > 10 * 1024 * 1024 + 100_000) {
      throw new HttpError(413, "Choose an image under 10 MB.");
    }

    const form = await req.formData();
    const storeId = z.string().min(1).max(100).parse(form.get("storeId"));
    const file = form.get("file");
    if (!(file instanceof File)) throw new HttpError(400, "Image required");
    if (!await db.store.findUnique({ where: { id: storeId }, select: { id: true } })) {
      throw new HttpError(404, "Shop not found");
    }
    return uploadImage(`admin/${storeId}`, file, storeId);
  });
}
