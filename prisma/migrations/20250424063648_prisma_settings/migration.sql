-- CreateTable
CREATE TABLE "PalletConfig" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT,
    "status" TEXT NOT NULL,
    "productHandle" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "methodName" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "storefrontApi" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
