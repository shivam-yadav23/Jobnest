import { ImageResponse } from "next/og";

export const alt = "Naukriwale: govt and private jobs in India";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center",
        padding: 80, background: "#202654", color: "#ffffff",
      }}
    >
      <div style={{ fontSize: 132, fontWeight: 700, color: "#ffcb05" }}>Naukriwale</div>
      <div style={{ fontSize: 52, marginTop: 12 }}>Govt and private jobs in India</div>
      <div style={{ fontSize: 36, marginTop: 40 }}>Free to use. No login needed.</div>
    </div>,
    size,
  );
}
