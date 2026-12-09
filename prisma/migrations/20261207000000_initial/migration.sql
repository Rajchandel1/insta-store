CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "name" TEXT,
  "email" TEXT,
  "emailVerified" TIMESTAMP(3),
  "image" TEXT,
  "role" TEXT NOT NULL DEFAULT 'SELLER',
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Account" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "providerAccountId" TEXT NOT NULL,
  "refresh_token" TEXT,
  "access_token" TEXT,
  "expires_at" INTEGER,
  "token_type" TEXT,
  "scope" TEXT,
  "id_token" TEXT,
  "session_state" TEXT,
  CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Session" (
  "id" TEXT NOT NULL,
  "sessionToken" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "expires" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VerificationToken" (
  "identifier" TEXT NOT NULL,
  "token" TEXT NOT NULL,
  "expires" TIMESTAMP(3) NOT NULL
);

CREATE TABLE "Store" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "tagline" TEXT NOT NULL DEFAULT '',
  "category" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "instagram" TEXT,
  "logo" TEXT,
  "logoUrl" TEXT,
  "banner" TEXT,
  "bannerPosition" TEXT,
  "theme" TEXT NOT NULL,
  "about" TEXT,
  "currency" TEXT NOT NULL DEFAULT '₹',
  "published" BOOLEAN NOT NULL DEFAULT FALSE,
  "revision" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Store_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "StoreMember" (
  "userId" TEXT NOT NULL,
  "storeId" TEXT NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'OWNER',
  CONSTRAINT "StoreMember_pkey" PRIMARY KEY ("userId", "storeId")
);

CREATE TABLE "Category" (
  "storeId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  CONSTRAINT "Category_pkey" PRIMARY KEY ("storeId", "name")
);

CREATE TABLE "Product" (
  "storeId" TEXT NOT NULL,
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "priceMinor" INTEGER NOT NULL,
  "image" TEXT NOT NULL,
  "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "details" JSONB NOT NULL DEFAULT '[]',
  "description" TEXT,
  "category" TEXT,
  "inStock" BOOLEAN NOT NULL DEFAULT TRUE,
  "archived" BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT "Product_pkey" PRIMARY KEY ("storeId", "id")
);

CREATE TABLE "Review" (
  "id" TEXT NOT NULL,
  "storeId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "author" TEXT NOT NULL,
  "rating" INTEGER NOT NULL,
  "text" TEXT NOT NULL,
  "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Order" (
  "id" TEXT NOT NULL,
  "storeId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "productName" TEXT NOT NULL,
  "qty" INTEGER NOT NULL,
  "totalMinor" INTEGER NOT NULL,
  "customer" JSONB NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'new',
  "channel" TEXT NOT NULL DEFAULT 'form',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "requestId" TEXT NOT NULL,
  CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MediaAsset" (
  "id" TEXT NOT NULL,
  "storeId" TEXT,
  "userId" TEXT NOT NULL,
  "path" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RateLimit" (
  "key" TEXT NOT NULL,
  "count" INTEGER NOT NULL,
  "expires" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "RateLimit_pkey" PRIMARY KEY ("key")
);

CREATE TABLE "AuditLog" (
  "id" TEXT NOT NULL,
  "actorId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "targetId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User" ("email");

CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON "Account" ("provider", "providerAccountId");

CREATE INDEX "Account_userId_idx" ON "Account" ("userId");

CREATE UNIQUE INDEX "Session_sessionToken_key" ON "Session" ("sessionToken");

CREATE INDEX "Session_userId_idx" ON "Session" ("userId");

CREATE UNIQUE INDEX "VerificationToken_token_key" ON "VerificationToken" ("token");

CREATE UNIQUE INDEX "VerificationToken_identifier_token_key" ON "VerificationToken" ("identifier", "token");

CREATE UNIQUE INDEX "Store_slug_key" ON "Store" ("slug");

CREATE INDEX "StoreMember_storeId_idx" ON "StoreMember" ("storeId");

CREATE INDEX "Product_storeId_archived_idx" ON "Product" ("storeId", "archived");

CREATE INDEX "Review_storeId_productId_date_idx" ON "Review" ("storeId", "productId", "date");

CREATE UNIQUE INDEX "Order_storeId_requestId_key" ON "Order" ("storeId", "requestId");

CREATE INDEX "Order_storeId_createdAt_idx" ON "Order" ("storeId", "createdAt");

CREATE UNIQUE INDEX "MediaAsset_path_key" ON "MediaAsset" ("path");

CREATE INDEX "MediaAsset_userId_idx" ON "MediaAsset" ("userId");

CREATE INDEX "RateLimit_expires_idx" ON "RateLimit" ("expires");

CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "AuditLog" ("actorId", "createdAt");

ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "StoreMember" ADD CONSTRAINT "StoreMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "StoreMember" ADD CONSTRAINT "StoreMember_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Category" ADD CONSTRAINT "Category_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Product" ADD CONSTRAINT "Product_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Review" ADD CONSTRAINT "Review_storeId_productId_fkey" FOREIGN KEY ("storeId", "productId") REFERENCES "Product" ("storeId", "id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Order" ADD CONSTRAINT "Order_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "Account" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "Session" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "VerificationToken" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "Store" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "StoreMember" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "Category" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "Review" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "MediaAsset" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "RateLimit" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "AuditLog" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "Product" ADD CONSTRAINT "Product_price_positive" CHECK ("priceMinor" > 0);
ALTER TABLE "Order" ADD CONSTRAINT "Order_qty_range" CHECK ("qty" BETWEEN 1 AND 99);
ALTER TABLE "Review" ADD CONSTRAINT "Review_rating_range" CHECK ("rating" BETWEEN 1 AND 5);
