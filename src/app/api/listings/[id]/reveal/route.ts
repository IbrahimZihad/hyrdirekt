import { NextRequest, NextResponse } from "next/server";
import { getClientIp, getSessionLandlord } from "@/lib/auth";
import { getListingById, recordContactReveal } from "@/lib/queries";
import { whatsappLink } from "@/lib/format";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const listingId = Number(id);
  if (!Number.isInteger(listingId) || listingId <= 0) {
    return NextResponse.json({ error: "Ogiltig annons." }, { status: 400 });
  }

  const ip = getClientIp(request.headers);
  const perIp = rateLimit(`reveal-ip:${ip}`, 25, 10 * 60 * 1000);
  const perListing = rateLimit(`reveal-listing:${listingId}:${ip}`, 5, 10 * 60 * 1000);
  if (!perIp.ok || !perListing.ok) {
    return NextResponse.json(
      { error: "För många försök. Vänta en stund och försök igen." },
      {
        status: 429,
        headers: { "Retry-After": String(Math.max(perIp.retryAfter, perListing.retryAfter)) },
      },
    );
  }

  // Signed-in landlords must not be able to scrape competitors through this endpoint.
  const landlord = await getSessionLandlord();
  const listing = getListingById(listingId);
  if (!listing || !["ACTIVE", "RENTED"].includes(listing.status)) {
    return NextResponse.json({ error: "Annonsen hittades inte." }, { status: 404 });
  }
  if (landlord && landlord.id === listing.landlordId) {
    return NextResponse.json({ error: "Detta är din egen annons." }, { status: 400 });
  }

  recordContactReveal(listingId, ip);

  return NextResponse.json(
    {
      phone: listing.contactPhone,
      email: listing.contactEmail,
      whatsapp: whatsappLink(
        listing.contactPhone,
        listing.title ? `Hej! Jag är intresserad av "${listing.title}" på HyrDirekt.se.` : undefined,
      ),
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Robots-Tag": "noindex, nofollow",
      },
    },
  );
}
