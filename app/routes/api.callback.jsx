import prisma from "../db.server";
import { json } from "@remix-run/node";

export const loader = async () => {
  const SHOPIFY_API_VERSION = '2025-04';
  const CUSTOM_VARIANT_ID = '47272700477690';

  try {
    const token = await prisma.storefrontToken.findFirst({
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (!token) {
      return json({ error: "No access token found" }, { status: 404 });
    }

    return json({ 
      accessToken: token.accessToken,
      apiVersion: SHOPIFY_API_VERSION,
      variantId: CUSTOM_VARIANT_ID
     });
  } catch (error) {
    console.error("Failed to fetch token:", error);
    return json({ error: "Failed to fetch token from database" }, { status: 500 });
  }
};