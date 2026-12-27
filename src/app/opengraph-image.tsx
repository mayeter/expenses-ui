import { ImageResponse } from "next/og";

export const alt = "Expenses: ortak masrafların tek listesi";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ROWS = [
  ["Haftalık market", "1.240 TL"],
  ["Elektrik faturası", "860 TL"],
  ["Akşam yemeği", "1.450 TL"],
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 80px",
          background: "#0f172a",
          color: "#f8fafc",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 560 }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 38 }}>
            {/* Same mark as public/brand-icon.svg. */}
            <svg width="72" height="72" viewBox="0 0 512 512" style={{ marginRight: 20 }}>
              <rect width="512" height="512" rx="112" fill="#38bdf8" />
              <path
                fill="#0f172a"
                d="M144 100H368V172H228V216H340V284H228V328H368V412L340 380L312 412L284 380L256 412L228 380L200 412L172 380L144 412Z"
              />
            </svg>
            Expenses
          </div>
          <div style={{ fontSize: 76, lineHeight: 1.05, marginTop: 24, letterSpacing: -2 }}>
            Ortak masrafların tek listesi
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 400,
            padding: 36,
            background: "#f8fafc",
            color: "#0f172a",
            fontSize: 26,
            transform: "rotate(3deg)",
          }}
        >
          <div style={{ fontSize: 34, marginBottom: 20 }}>Ev masrafları</div>
          {ROWS.map(([label, amount]) => (
            <div
              key={label}
              style={{ display: "flex", justifyContent: "space-between", padding: "10px 0" }}
            >
              <span>{label}</span>
              <span>{amount}</span>
            </div>
          ))}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: "3px dashed #94a3b8",
              marginTop: 16,
              paddingTop: 20,
              fontSize: 36,
            }}
          >
            <span>Toplam</span>
            <span>3.550 TL</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
