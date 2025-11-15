-- CreateTable
CREATE TABLE "ZipRange" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT,
    "from" INTEGER NOT NULL,
    "to" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "PalletRange" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT,
    "from" INTEGER NOT NULL,
    "to" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Price" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT,
    "zipRangeId" TEXT NOT NULL,
    "palletRangeId" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    CONSTRAINT "Price_zipRangeId_fkey" FOREIGN KEY ("zipRangeId") REFERENCES "ZipRange" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Price_palletRangeId_fkey" FOREIGN KEY ("palletRangeId") REFERENCES "PalletRange" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "StorefrontToken" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shop" TEXT,
    "accessToken" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
