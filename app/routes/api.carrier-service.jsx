import { json } from "@remix-run/node";
import prisma from "../db.server";

export const action = async ({ request }) => {
  const rateRequest = await request.json();
  console.log("🚚 CarrierService Rate Request:", JSON.stringify(rateRequest, null, 2));

  let palletCount = '';

  rateRequest.rate.items.forEach(item => {
    if (item.variant_id == "47272700477690") {
      palletCount = parseInt(item.quantity)
    }
  });

  if (!palletCount) {
    return json({ rates: [] });
  }

  console.log("palletCountm:",palletCount);
  
  const destinationZip = parseInt(rateRequest.rate.destination.postal_code);
  const zipRange = await prisma.zipRange.findFirst({
    where: {
      from: { lte: destinationZip },
      to: { gte: destinationZip }
    }
  });

  const palletRange = await prisma.palletRange.findFirst({
    where: {
      from: { lte: palletCount },
      to: { gte: palletCount }
    }
  });

  if (!zipRange || !palletRange) {
    return json({ rates: [] });
  }

  const price = await prisma.price.findFirst({
    where: {
      zipRangeId: zipRange.id,
      palletRangeId: palletRange.id
    }
  });

  const rates = price
    ? [
      {
        service_name: "Custom Shipping",
        service_code: "CUSTOM",
        total_price: (palletCount * price.value) * 100,
        currency: "DKK"
      }
    ]
    : [];
  return json({ rates });
};
