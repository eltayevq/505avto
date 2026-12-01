"use client";

export default function GlobalXato({ reset }: { reset: () => void }) {
  return (
    <html lang="uz">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <div style={{ textAlign: "center", padding: 24 }}>
          <p style={{ fontSize: 20, fontWeight: 600 }}>Sayt vaqtincha ishlamayapti</p>
          <p style={{ color: "#8b8b90" }}>Birozdan keyin qayta urinib ko&apos;ring.</p>
          <button onClick={reset} style={{ marginTop: 16, padding: "10px 20px", borderRadius: 12, background: "#111", color: "#fff", border: 0 }}>
            Qayta urinish
          </button>
        </div>
      </body>
    </html>
  );
}
