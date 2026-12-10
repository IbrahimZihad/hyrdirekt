import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get("title") || "Hyr bostad eller lokal direkt från hyresvärden").slice(
    0,
    120,
  );
  const subtitle = (
    searchParams.get("subtitle") ||
    "Lägenheter, rum, villor, butikslokaler, kontor & lager i hela Sverige"
  ).slice(0, 160);
  const badge = (searchParams.get("badge") || "HyrDirekt.se").slice(0, 40);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0F4C5C 0%, #123E4A 55%, #0F172A 100%)",
          padding: "64px",
          color: "#F8FAFC",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "#0F4C5C",
              border: "2px solid #D97706",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            HD
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 28, fontWeight: 700 }}>HyrDirekt.se</span>
            <span style={{ fontSize: 18, color: "#DCF5FF" }}>{badge}</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <span style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1 }}>
            {title}
          </span>
          <span style={{ fontSize: 26, color: "#DCF5FF", lineHeight: 1.3 }}>{subtitle}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span
            style={{
              fontSize: 20,
              color: "#0F172A",
              background: "#D97706",
              padding: "12px 24px",
              borderRadius: 999,
              fontWeight: 700,
            }}
          >
            Direkt från hyresvärden – 0 kr i avgift
          </span>
          <span style={{ fontSize: 20, color: "#CBD5E1" }}>hyrdirekt.se</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}
