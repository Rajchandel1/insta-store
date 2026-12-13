import { z } from "zod";
import { requireAdminSession } from "@/server/auth/admin-session";
import { body, HttpError, respond, sameOrigin } from "@/server/http/errors";
import {
  adminRevision,
  adminOverview,
  createAdminRecord,
  deleteAdminRecord,
  listAdminSection,
  readAdminShop,
  updateAdminRecord,
} from "@/server/services/admin";

const pageSchema = z.coerce.number().int().min(1).max(10000).default(1);
const monthSchema = z.coerce.number().int().min(1).max(12);
const salesPeriodSchema = z.enum(["day", "month", "year"]);

export async function GET(req: Request) {
  return respond(async () => {
    await requireAdminSession();
    const params = new URL(req.url).searchParams;
    const section = params.get("section") ?? "overview";
    if (section === "revision") return adminRevision();
    if (section === "overview") {
      const now = new Date();
      const month = monthSchema.parse(params.get("month") ?? now.getUTCMonth() + 1);
      const year = z.coerce.number().int().min(2000).max(now.getUTCFullYear())
        .parse(params.get("year") ?? now.getUTCFullYear());
      const period = salesPeriodSchema.parse(params.get("period") ?? "day");
      return adminOverview(pageSchema.parse(params.get("recentPage") ?? 1), month, year, period);
    }
    const page = pageSchema.parse(params.get("page") ?? 1);
    if (section === "shop") {
      const id = z.string().min(1).max(100).parse(params.get("id"));
      const detail = await readAdminShop(id, page);
      if (!detail) throw new HttpError(404, "Shop not found");
      return detail;
    }
    const query = z.string().max(100).parse(params.get("q") ?? "");
    const shopQuery = z.string().max(100).parse(params.get("shop") ?? "");
    return listAdminSection(section, page, query, shopQuery);
  });
}

export async function POST(req: Request) {
  return respond(async () => {
    sameOrigin(req);
    const admin = await requireAdminSession();
    return createAdminRecord(await body(req), admin.email);
  });
}

export async function PATCH(req: Request) {
  return respond(async () => {
    sameOrigin(req);
    const admin = await requireAdminSession();
    return updateAdminRecord(await body(req), admin.email);
  });
}

export async function DELETE(req: Request) {
  return respond(async () => {
    sameOrigin(req);
    const admin = await requireAdminSession();
    return deleteAdminRecord(await body(req), admin.email);
  });
}
