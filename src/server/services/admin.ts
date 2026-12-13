import "server-only";
import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/server/db/prisma";
import { HttpError } from "@/server/http/errors";
import { media, status } from "@/server/validation/schemas";

const themes = z.enum([
  "coquette", "editorial", "scrapbook", "pop-club", "botanical", "showroom",
  "social", "ivory", "noir", "blossom", "funk", "garden", "midnight",
  "coffee", "balsam", "lavender", "velvet", "kona", "vintage",
]);
const reservedSlugs = new Set([
  "api", "admin-ar", "dashboard", "onboarding", "signin", "auth",
  "privacy", "terms", "s", "_next",
]);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(32)
  .refine((value) => !reservedSlugs.has(value), "This shop link is reserved");
const storeFields = {
  name: z.string().trim().min(1).max(150),
  slug,
  category: z.string().trim().min(1).max(100),
  phone: z.string().trim().min(1).max(40),
  theme: themes,
  about: z.string().max(10000).optional(),
  published: z.boolean(),
};
const createStoreInput = z.object({
  type: z.literal("store"),
  ...storeFields,
  ownerEmail: z.string().email().max(254).optional().or(z.literal("")),
});
const updateStoreInput = z.object({ type: z.literal("store"), id: z.string().min(1), ...storeFields });
const updateSuspensionInput = z.object({
  type: z.literal("suspension"),
  id: z.string().min(1),
  suspended: z.boolean(),
});
const createProductInput = z.object({
  type: z.literal("product"),
  storeSlug: slug,
  name: z.string().trim().min(1).max(200),
  price: z.number().positive().max(100000).refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 0.00001),
  image: media,
  category: z.string().max(100).optional(),
  description: z.string().max(10000).optional(),
  inStock: z.boolean(),
});
const updateProductInput = z.object({
  type: z.literal("product"),
  storeId: z.string().min(1),
  id: z.string().min(1),
  name: z.string().trim().min(1).max(200),
  price: z.number().positive().max(100000).refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 0.00001),
  image: media,
  category: z.string().max(100).optional(),
  description: z.string().max(10000).optional(),
  inStock: z.boolean(),
  archived: z.boolean(),
});
const updateOrderInput = z.object({
  type: z.literal("order"),
  id: z.string().min(1),
  status,
});
const deleteInput = z.object({
  type: z.enum(["store", "product"]),
  id: z.string().min(1),
  storeId: z.string().min(1).optional(),
  confirm: z.literal(true).optional(),
});

const pageSize = 10;
const recentShopPageSize = 5;
const shopDetailProductPageSize = 10;
const adminTransactionOptions = { maxWait: 10_000, timeout: 15_000 };
const retryableAdminTransactionErrors = new Set(["P2024", "P2034"]);

async function adminTransaction<T>(work: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await db.$transaction(work, adminTransactionOptions);
    } catch (error) {
      if (attempt === 0
        && error instanceof Prisma.PrismaClientKnownRequestError
        && retryableAdminTransactionErrors.has(error.code)) {
        continue;
      }
      throw error;
    }
  }
}

function pageResult(page: number, total: number) {
  return { page, pageSize, total, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function adminOverview(recentPage: number, month: number, year: number, period: "day" | "month" | "year") {
  const today = new Date();
  const currentYear = today.getUTCFullYear();
  const monthStart = new Date(Date.UTC(year, month - 1, 1));
  const monthEnd = new Date(Date.UTC(year, month, 1));
  const monthDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const todayStart = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const dayStart = new Date(todayStart - 9 * 24 * 60 * 60 * 1000);
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const yearEnd = new Date(Date.UTC(year + 1, 0, 1));
  const rangeStart = period === "day" ? dayStart : period === "year" ? yearStart : monthStart;
  const rangeEnd = period === "day"
    ? new Date(todayStart + 24 * 60 * 60 * 1000)
    : period === "year" ? yearEnd : monthEnd;
  const chartQuery = period === "year"
    ? db.$queryRaw<Array<{ day: string; orders: bigint; sales: bigint }>>`
        SELECT to_char(date_trunc('month', "createdAt" AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS day,
          COUNT(*)::bigint AS orders,
          COALESCE(SUM("totalMinor"), 0)::bigint AS sales
        FROM "Order"
        WHERE "createdAt" >= ${rangeStart} AND "createdAt" < ${rangeEnd} AND status <> 'cancelled'
        GROUP BY 1
        ORDER BY 1
      `
    : db.$queryRaw<Array<{ day: string; orders: bigint; sales: bigint }>>`
        SELECT to_char(date_trunc('day', "createdAt" AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS day,
          COUNT(*)::bigint AS orders,
          COALESCE(SUM("totalMinor"), 0)::bigint AS sales
        FROM "Order"
        WHERE "createdAt" >= ${rangeStart} AND "createdAt" < ${rangeEnd} AND status <> 'cancelled'
        GROUP BY 1
        ORDER BY 1
      `;
  const [users, stores, activeProducts, totals, salesTotals, statuses, chartRows, topStores, topProducts, recentStores, firstOrder] =
    await Promise.all([
      db.user.count(),
      db.store.count(),
      db.product.count({ where: { archived: false } }),
      db.order.aggregate({ _count: { _all: true }, _sum: { qty: true, totalMinor: true } }),
      db.order.aggregate({
        where: { status: { not: "cancelled" } },
        _sum: { qty: true, totalMinor: true },
      }),
      db.order.groupBy({ by: ["status"], _count: { _all: true } }),
      chartQuery,
      db.$queryRaw<Array<{ storeId: string; name: string; slug: string; orders: bigint; units: bigint; salesMinor: bigint }>>`
        SELECT s.id AS "storeId", s.name, s.slug,
          COUNT(o.id)::bigint AS orders,
          COALESCE(SUM(o.qty), 0)::bigint AS units,
          COALESCE(SUM(o."totalMinor"), 0)::bigint AS "salesMinor"
        FROM "Store" s
        JOIN "Order" o ON o."storeId" = s.id
        WHERE o.status <> 'cancelled'
        GROUP BY s.id, s.name, s.slug
        ORDER BY "salesMinor" DESC, orders DESC, s.name ASC
        LIMIT 5
      `,
      db.$queryRaw<Array<{ productId: string; productName: string; storeId: string; storeName: string; storeSlug: string; orders: bigint; units: bigint; salesMinor: bigint }>>`
        SELECT o."productId", o."productName", s.id AS "storeId",
          s.name AS "storeName", s.slug AS "storeSlug",
          COUNT(o.id)::bigint AS orders,
          COALESCE(SUM(o.qty), 0)::bigint AS units,
          COALESCE(SUM(o."totalMinor"), 0)::bigint AS "salesMinor"
        FROM "Order" o
        JOIN "Store" s ON s.id = o."storeId"
        WHERE o.status <> 'cancelled'
        GROUP BY o."productId", o."productName", s.id, s.name, s.slug
        ORDER BY "salesMinor" DESC, units DESC, o."productName" ASC
        LIMIT 5
      `,
      db.store.findMany({
        skip: (recentPage - 1) * recentShopPageSize,
        take: recentShopPageSize,
        orderBy: { createdAt: "desc" },
        select: {
          id: true, name: true, slug: true, published: true, suspended: true, createdAt: true,
          logo: true, logoUrl: true,
          _count: { select: { products: true, orders: true } },
        },
      }),
      db.order.findFirst({ orderBy: { createdAt: "asc" }, select: { createdAt: true } }),
    ]);

  const chartByDate = new Map(chartRows.map((item) => [
    item.day,
    { orders: Number(item.orders), salesMinor: Number(item.sales) },
  ]));
  const chartCount = period === "day" ? 10 : period === "month" ? monthDays : 12;
  const chart = Array.from({ length: chartCount }, (_, index) => {
    const date = period === "day"
      ? new Date(dayStart.getTime() + index * 24 * 60 * 60 * 1000)
      : period === "year"
        ? new Date(Date.UTC(year, index, 1))
        : new Date(Date.UTC(year, month - 1, index + 1));
    const day = date.toISOString().slice(0, 10);
    return { day, ...(chartByDate.get(day) ?? { orders: 0, salesMinor: 0 }) };
  });
  const firstYear = Math.max(2000, firstOrder?.createdAt.getUTCFullYear() ?? currentYear);
  const salesYears = Array.from(
    { length: Math.max(1, currentYear - Math.min(firstYear, currentYear) + 1) },
    (_, index) => currentYear - index,
  );

  return {
    users,
    stores,
    activeProducts,
    orders: totals._count._all,
    units: salesTotals._sum.qty ?? 0,
    orderValueMinor: salesTotals._sum.totalMinor ?? 0,
    statuses: statuses.map((item) => ({ status: item.status, count: item._count._all })),
    salesChart: chart,
    salesYears,
    topStores: topStores.map((item) => ({
      ...item,
      orders: Number(item.orders),
      units: Number(item.units),
      salesMinor: Number(item.salesMinor),
    })),
    topProducts: topProducts.map((item) => ({
      ...item,
      orders: Number(item.orders),
      units: Number(item.units),
      salesMinor: Number(item.salesMinor),
    })),
    recentStores,
    recentPage,
    recentPageCount: Math.max(1, Math.ceil(stores / recentShopPageSize)),
  };
}

export async function readAdminShop(id: string, productPage: number) {
  const shop = await db.store.findUnique({
    where: { id },
    select: {
      id: true, name: true, slug: true, tagline: true, category: true, phone: true,
      instagram: true, logo: true, logoUrl: true, banner: true, bannerPosition: true,
      theme: true, about: true, currency: true, published: true, suspended: true, createdAt: true, updatedAt: true,
      categories: { select: { name: true }, orderBy: { name: "asc" } },
      members: { select: { role: true, user: { select: { id: true, name: true, email: true } } } },
      products: {
        skip: (productPage - 1) * shopDetailProductPageSize,
        take: shopDetailProductPageSize,
        orderBy: { name: "asc" },
        select: {
          id: true, name: true, priceMinor: true, image: true, images: true, details: true,
          description: true, category: true, inStock: true, archived: true,
          _count: { select: { reviews: true } },
        },
      },
      _count: { select: { products: true, orders: true } },
    },
  });
  if (!shop) return null;

  const sales = await db.order.aggregate({
    where: { storeId: id, status: { not: "cancelled" } },
    _count: { _all: true },
    _sum: { qty: true, totalMinor: true },
  });
  const { products, categories, ...shopDetails } = shop;
  return {
    shop: { ...shopDetails, categories: categories.map((category) => category.name) },
    products,
    sales: {
      orders: sales._count._all,
      units: sales._sum.qty ?? 0,
      orderValueMinor: sales._sum.totalMinor ?? 0,
    },
    productPage,
    productPageCount: Math.max(1, Math.ceil(shop._count.products / shopDetailProductPageSize)),
  };
}

export async function adminRevision() {
  const [state] = await db.$queryRaw<Array<{ revision: string }>>`
    WITH store_state AS (
      SELECT COUNT(*)::text AS count,
        COALESCE(SUM(revision), 0)::text AS revision,
        COALESCE(MAX("updatedAt")::text, '') AS updated
      FROM "Store"
    ),
    product_state AS (SELECT COUNT(*)::text AS count FROM "Product"),
    order_state AS (SELECT COUNT(*)::text AS count FROM "Order"),
    user_state AS (SELECT COUNT(*)::text AS count FROM "User")
    SELECT concat_ws(':',
      store_state.count,
      store_state.revision,
      store_state.updated,
      product_state.count,
      order_state.count,
      user_state.count
    ) AS revision
    FROM store_state, product_state, order_state, user_state
  `;
  if (!state) throw new Error("Admin data revision query returned no result.");
  return state;
}

export async function listAdminSection(section: string, page: number, query: string, shopQuery = "") {
  const skip = (page - 1) * pageSize;
  const search = query.trim();
  const shopSearch = shopQuery.trim();

  if (section === "stores") {
    const where = search ? {
      OR: [
        { name: { contains: search, mode: "insensitive" as const } },
        { slug: { contains: search, mode: "insensitive" as const } },
      ],
    } : {};
    const [total, items] = await Promise.all([
      db.store.count({ where }),
      db.store.findMany({
        where, skip, take: pageSize, orderBy: { createdAt: "desc" },
        select: {
          id: true, name: true, slug: true, category: true, phone: true, theme: true,
          about: true, published: true, suspended: true, logo: true, logoUrl: true, createdAt: true,
          _count: { select: { products: true, orders: true } },
        },
      }),
    ]);
    return { items, ...pageResult(page, total) };
  }

  if (section === "products") {
    const filters: Prisma.ProductWhereInput[] = [];
    if (search) filters.push({ name: { contains: search, mode: "insensitive" } });
    if (shopSearch) {
      filters.push({
        store: {
          is: {
            OR: [
              { name: { contains: shopSearch, mode: "insensitive" } },
              { slug: { contains: shopSearch, mode: "insensitive" } },
            ],
          },
        },
      });
    }
    const where: Prisma.ProductWhereInput = filters.length ? { AND: filters } : {};
    const [total, items] = await Promise.all([
      db.product.count({ where }),
      db.product.findMany({
        where, skip, take: pageSize, orderBy: [{ store: { name: "asc" } }, { name: "asc" }],
        select: {
          id: true, storeId: true, name: true, priceMinor: true, image: true, category: true,
          description: true, inStock: true, archived: true,
          store: { select: { name: true, slug: true } },
        },
      }),
    ]);
    return { items, ...pageResult(page, total) };
  }

  if (section === "orders") {
    const where = search ? {
      OR: [
        { productName: { contains: search, mode: "insensitive" as const } },
        { store: { is: { slug: { contains: search, mode: "insensitive" as const } } } },
      ],
    } : {};
    const [total, items] = await Promise.all([
      db.order.count({ where }),
      db.order.findMany({
        where, skip, take: pageSize, orderBy: { createdAt: "desc" },
        select: {
          id: true, productName: true, qty: true, totalMinor: true, status: true, createdAt: true,
          customer: true, store: { select: { name: true, slug: true } },
        },
      }),
    ]);
    return { items, ...pageResult(page, total) };
  }

  throw new HttpError(400, "Unknown admin section");
}

export async function createAdminRecord(input: unknown, actor: string) {
  const type = z.object({ type: z.enum(["store", "product"]) }).parse(input).type;

  if (type === "store") {
    const data = createStoreInput.parse(input);
    const ownerEmail = data.ownerEmail?.trim().toLowerCase();
    const owner = ownerEmail ? await db.user.findUnique({ where: { email: ownerEmail }, select: { id: true } }) : null;
    if (ownerEmail && !owner) throw new HttpError(404, "Sign in with the shop owner account before assigning it");

    return adminTransaction(async (tx) => {
      const store = await tx.store.create({
        data: {
          name: data.name,
          slug: data.slug,
          category: data.category,
          phone: data.phone,
          theme: data.theme,
          about: data.about || null,
          published: data.published,
        },
      });
      if (owner) {
        await tx.storeMember.create({ data: { storeId: store.id, userId: owner.id, role: "OWNER" } });
      }
      await tx.auditLog.create({ data: { actorId: actor, action: "ADMIN_STORE_CREATE", targetId: store.id } });
      return store;
    });
  }

  const data = createProductInput.parse(input);
  const store = await db.store.findUnique({ where: { slug: data.storeSlug }, select: { id: true } });
  if (!store) throw new HttpError(404, "Shop not found");
  const product = await adminTransaction(async (tx) => {
    const created = await tx.product.create({
      data: {
        id: randomUUID(),
        storeId: store.id,
        name: data.name,
        priceMinor: Math.round(data.price * 100),
        image: data.image,
        images: data.image ? [data.image] : [],
        details: [],
        category: data.category || null,
        description: data.description || null,
        inStock: data.inStock,
      },
    });
    await tx.store.update({ where: { id: store.id }, data: { revision: { increment: 1 } } });
    await tx.auditLog.create({ data: { actorId: actor, action: "ADMIN_PRODUCT_CREATE", targetId: store.id } });
    return created;
  });
  return product;
}

export async function updateAdminRecord(input: unknown, actor: string) {
  const type = z.object({ type: z.enum(["store", "product", "order", "suspension"]) }).parse(input).type;

  if (type === "suspension") {
    const data = updateSuspensionInput.parse(input);
    return adminTransaction(async (tx) => {
      const store = await tx.store.update({
        where: { id: data.id },
        data: { suspended: data.suspended, revision: { increment: 1 } },
        select: { id: true, name: true, suspended: true },
      });
      await tx.auditLog.create({
        data: {
          actorId: actor,
          action: data.suspended ? "ADMIN_STORE_SUSPEND" : "ADMIN_STORE_REACTIVATE",
          targetId: store.id,
        },
      });
      return store;
    });
  }

  if (type === "store") {
    const data = updateStoreInput.parse(input);
    const { id, type: _type, ...values } = data;
    return adminTransaction(async (tx) => {
      const store = await tx.store.update({
        where: { id },
        data: { ...values, about: values.about || null, revision: { increment: 1 } },
      });
      await tx.auditLog.create({ data: { actorId: actor, action: "ADMIN_STORE_UPDATE", targetId: id } });
      return store;
    });
  }

  if (type === "product") {
    const data = updateProductInput.parse(input);
    const { type: _type, id, storeId, price, ...values } = data;
    return adminTransaction(async (tx) => {
      const product = await tx.product.update({
        where: { storeId_id: { storeId, id } },
        data: {
          ...values,
          priceMinor: Math.round(price * 100),
          category: values.category || null,
          description: values.description || null,
        },
      });
      await tx.store.update({ where: { id: storeId }, data: { revision: { increment: 1 } } });
      await tx.auditLog.create({ data: { actorId: actor, action: "ADMIN_PRODUCT_UPDATE", targetId: storeId } });
      return product;
    });
  }

  const data = updateOrderInput.parse(input);
  return adminTransaction(async (tx) => {
    const order = await tx.order.update({ where: { id: data.id }, data: { status: data.status } });
    await tx.store.update({ where: { id: order.storeId }, data: { revision: { increment: 1 } } });
    await tx.auditLog.create({ data: { actorId: actor, action: "ADMIN_ORDER_STATUS", targetId: order.id } });
    return { id: order.id, status: order.status };
  });
}

export async function deleteAdminRecord(input: unknown, actor: string) {
  const data = deleteInput.parse(input);
  if (data.type === "store") {
    if (data.confirm !== true) throw new HttpError(400, "Confirm permanent shop deletion");
    return adminTransaction(async (tx) => {
      await tx.auditLog.create({ data: { actorId: actor, action: "ADMIN_STORE_DELETE", targetId: data.id } });
      await tx.store.delete({ where: { id: data.id } });
      return { ok: true };
    });
  }
  const storeId = data.storeId;
  if (!storeId) throw new HttpError(400, "Shop ID is required for product deletion");

  return adminTransaction(async (tx) => {
    await tx.product.delete({ where: { storeId_id: { storeId, id: data.id } } });
    await tx.store.update({ where: { id: storeId }, data: { revision: { increment: 1 } } });
    await tx.auditLog.create({ data: { actorId: actor, action: "ADMIN_PRODUCT_DELETE", targetId: storeId } });
    return { ok: true };
  });
}
