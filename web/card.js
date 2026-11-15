// Tarjeta para compartir (PNG 1080x1350). Recibe los datos ya traducidos desde game.js.
export async function makeCard({ rank, points, findings, txt }) {
  try { await document.fonts.ready; } catch {}
  const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d"), F = (w, s, f = "Space Grotesk") => `${w} ${s}px "${f}", "Inter", "Segoe UI", sans-serif`;
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
  const bg = x.createLinearGradient(0, 0, W, H); bg.addColorStop(0, "#0b1426"); bg.addColorStop(0.55, "#0b3d91"); bg.addColorStop(1, "#2a78d6");
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.fillStyle = "rgba(255,255,255,.8)";
  for (let i = 0; i < 40; i++) { x.beginPath(); x.arc((i * 263) % W, (i * 131) % 380, 1 + (i % 3) * 0.6, 0, 7); x.fill(); }
  x.fillStyle = "rgba(120,170,235,.28)"; x.beginPath(); x.moveTo(0, H); x.lineTo(0, 1180); x.lineTo(240, 1020); x.lineTo(380, 1110); x.lineTo(560, 930); x.lineTo(760, 1090); x.lineTo(900, 1000); x.lineTo(W, 1130); x.lineTo(W, H); x.fill();
  x.fillStyle = "#08152e"; x.beginPath(); x.moveTo(0, H); x.lineTo(0, 1250); x.quadraticCurveTo(300, 1200, 540, 1250); x.quadraticCurveTo(820, 1300, W, 1230); x.lineTo(W, H); x.fill();
  x.textBaseline = "alphabetic"; x.textAlign = "left";
  x.fillStyle = "#9cc9ff"; x.font = F(700, 28); x.fillText(txt.kicker, 70, 110, W - 140);
  x.fillStyle = "#fff"; x.font = F(700, 78); x.fillText(txt.brand, 70, 205, W - 140);
  const lg = x.createLinearGradient(70, 0, 330, 0); lg.addColorStop(0, "#7dd3fc"); lg.addColorStop(1, "#fbbf24");
  x.fillStyle = lg; x.fillRect(70, 232, 260, 8);
  x.fillStyle = "#d6e6ff"; x.font = F(500, 30, "Inter"); x.fillText(txt.rankLabel, 70, 330);
  x.fillStyle = "#fbbf24"; x.font = F(700, 76); x.fillText(rank, 70, 415, W - 140);
  x.fillStyle = "#fff"; x.font = F(600, 34, "Inter"); x.fillText(points, 70, 470);
  x.fillStyle = "#9cc9ff"; x.font = F(700, 28); x.fillText(txt.findings, 70, 570);
  findings.forEach((f, k) => {
    const y = 600 + k * 135;
    x.fillStyle = "rgba(255,255,255,.1)"; x.strokeStyle = "rgba(255,255,255,.2)"; x.lineWidth = 2;
    rr(70, y, W - 140, 112, 26); x.fill(); x.stroke();
    x.fillStyle = f.dir === "up" ? "#ffb38a" : f.dir === "down" ? "#8fd8ff" : "#d6deeb"; x.font = F(700, 52);
    x.fillText(f.big, 100, y + 72, 270);
    x.fillStyle = "#fff"; x.font = F(700, 33, "Inter"); x.fillText(f.name, 390, y + 52, 560);
    x.fillStyle = "#b9cdee"; x.font = F(500, 25, "Inter"); x.fillText(f.sub, 390, y + 90, 560);
  });
  x.fillStyle = "#fff"; x.font = F(600, 32, "Inter"); x.fillText(txt.cta, 70, 1070, W - 140);
  x.fillStyle = "#8fb4e8"; x.font = F(500, 22, "Inter"); x.fillText(txt.foot, 70, 1318, W - 140);
  return new Promise((res) => c.toBlob(res, "image/png"));
}
