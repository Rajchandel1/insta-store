import { db } from "@/server/db/prisma";
import { HttpError, respond } from "@/server/http/errors";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  return respond(async () => {
    const { slug } = await params;
    const store = await db.store.findUnique({
      where: { slug },
      select: { revision: true, published: true, suspended: true },
    });
    if (!store || !store.published || store.suspended) throw new HttpError(404, "Store not found");
    return { revision: store.revision };
  });
}
