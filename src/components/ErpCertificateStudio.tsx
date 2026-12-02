"use client";
import React, { useEffect, useRef } from "react";
import QRCode from "qrcode";
import { Award, Download, Printer } from "lucide-react";

export interface ErpCert {
  certId: string;
  recipientName: string;
  rollOrRef: string;
  batch: string;
  courseOrProject: string;
  metrics: string;
}

export function ErpCertificateStudio({ cert, accent }: { cert: ErpCert; accent: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(img);
        img.src = src;
      });

    const origin = typeof window !== "undefined" ? window.location.origin : "https://alghadeer-erp.vercel.app";
    const verifyUrl = `${origin}/verify/${cert.certId}`;

    Promise.all([
      loadImg("/logo.png"),
      loadImg("/signature.png"),
      loadImg("/stamp.png"),
      QRCode.toDataURL(verifyUrl, { width: 240, margin: 1, errorCorrectionLevel: "M" }).then(loadImg),
    ]).then(([logo, sign, stamp, qrImg]) => {
      const W = canvas.width, H = canvas.height;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);

      const m = 55;
      ctx.strokeStyle = "#064E3B"; ctx.lineWidth = 6; ctx.strokeRect(m, m, W - 2 * m, H - 2 * m);
      ctx.strokeStyle = "#C59B27"; ctx.lineWidth = 2.5; ctx.strokeRect(m + 20, m + 20, W - 2 * (m + 20), H - 2 * (m + 20));

      ctx.fillStyle = "#064E3B";
      ctx.beginPath(); ctx.moveTo(m, m); ctx.lineTo(m + 412, m); ctx.lineTo(m, m + 312); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#C59B27";
      ctx.beginPath(); ctx.moveTo(m + 375, m); ctx.lineTo(m + 412, m); ctx.lineTo(m, m + 312); ctx.lineTo(m, m + 282); ctx.closePath(); ctx.fill();

      ctx.fillStyle = "#064E3B";
      ctx.beginPath(); ctx.moveTo(W - m, H - m); ctx.lineTo(W - m - 412, H - m); ctx.lineTo(W - m, H - m - 312); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#C59B27";
      ctx.beginPath(); ctx.moveTo(W - m - 375, H - m); ctx.lineTo(W - m - 412, H - m); ctx.lineTo(W - m, H - m - 312); ctx.lineTo(W - m, H - m - 282); ctx.closePath(); ctx.fill();

      if (logo.width) {
        ctx.save(); ctx.globalAlpha = 0.065;
        ctx.drawImage(logo, (W - 775) / 2, (H - 775) / 2 + 25, 775, 775);
        ctx.restore();
        ctx.drawImage(logo, 170, 130, 195, 195);
      }

      ctx.textAlign = "left";
      ctx.fillStyle = "#064E3B"; ctx.font = "700 47px Georgia, serif";
      ctx.fillText("AL GHADEER DIGITAL SERVICES", 410, 210);
      ctx.fillStyle = "#C59B27"; ctx.font = "700 26px sans-serif";
      ctx.fillText("(SMC-PRIVATE) LIMITED", 410, 256);
      ctx.fillStyle = "#475569"; ctx.font = "600 21px monospace";
      ctx.fillText("SECP CUIN: 0368510   |   FBR NTN: K718254   |   UNGM #1313250", 410, 304);

      const cx = W - 600, cy = 175, cw = 440, ch = 115;
      ctx.fillStyle = "#FFFDF7"; ctx.strokeStyle = "#C59B27"; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 15); ctx.fill(); ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = "#C59B27"; ctx.font = "700 19px sans-serif";
      ctx.fillText("CREDENTIAL ID", cx + cw / 2, cy + 44);
      ctx.fillStyle = "#0F172A"; ctx.font = "700 25px monospace";
      ctx.fillText(cert.certId, cx + cw / 2, cy + 84);

      ctx.strokeStyle = "#CBD5E1"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(170, 365); ctx.lineTo(W - 170, 365); ctx.stroke();

      ctx.fillStyle = "#C59B27"; ctx.font = "700 24px monospace";
      ctx.fillText("OFFICIAL TRAINING & SKILL CERTIFICATION", W / 2, 465);
      ctx.fillStyle = "#064E3B"; ctx.font = "700 70px Georgia, serif";
      ctx.fillText("CERTIFICATE OF ACHIEVEMENT", W / 2, 570);
      ctx.fillStyle = "#64748B"; ctx.font = "500 29px sans-serif";
      ctx.fillText("This is proudly presented to", W / 2, 655);
      ctx.fillStyle = "#0F172A"; ctx.font = "800 62px sans-serif";
      ctx.fillText(cert.recipientName.toUpperCase(), W / 2, 760);

      ctx.strokeStyle = "#C59B27"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(W / 2 - 475, 792); ctx.lineTo(W / 2 + 475, 792); ctx.stroke();

      ctx.fillStyle = "#475569"; ctx.font = "500 27px sans-serif";
      ctx.fillText(`for successfully completing the ${cert.batch} program and official evaluation in`, W / 2, 875);
      ctx.fillText(`${cert.courseOrProject} conducted by Al Ghadeer Digital Services.`, W / 2, 916);

      ctx.font = "700 23px sans-serif";
      const tw = ctx.measureText(cert.metrics).width;
      const pw = Math.min(W - 220, Math.max(1625, tw + 150)), ph = 85;
      const px = (W - pw) / 2, py = 965;
      ctx.fillStyle = "#F0FDF4"; ctx.strokeStyle = "#10B981"; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 42); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#064E3B";
      ctx.fillText(cert.metrics, W / 2, py + 51);

      ctx.strokeStyle = "#CBD5E1"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(170, 1110); ctx.lineTo(W - 170, 1110); ctx.stroke();

      if (sign.width) ctx.drawImage(sign, 285, 1122, 280, 165);
      ctx.strokeStyle = "#0F172A"; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(200, 1284); ctx.lineTo(655, 1284); ctx.stroke();
      ctx.fillStyle = "#0F172A"; ctx.font = "800 27px sans-serif";
      ctx.fillText("Junaid Ali", 427, 1326);
      ctx.fillStyle = "#64748B"; ctx.font = "500 22px sans-serif";
      ctx.fillText("Chief Executive Officer & Sole Director", 427, 1362);

      if (stamp.width) ctx.drawImage(stamp, (W - 245) / 2, 1128, 245, 245);

      const qrBox = 216, qrX = W - 400, qrY = 1148;
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#CBD5E1"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(qrX - 16, qrY - 16, qrBox + 32, qrBox + 32, 14); ctx.fill(); ctx.stroke();
      if (qrImg.width) ctx.drawImage(qrImg, qrX, qrY, qrBox, qrBox);

      const tr = qrX - 36;
      ctx.textAlign = "right";
      ctx.fillStyle = "#064E3B"; ctx.font = "800 22px sans-serif";
      ctx.fillText("VERIFY ONLINE", tr, 1218);
      ctx.fillStyle = "#475569"; ctx.font = "500 20px sans-serif";
      ctx.fillText("Scan QR or visit:", tr, 1254);
      ctx.fillStyle = "#0F172A"; ctx.font = "700 19px monospace";
      ctx.fillText(origin.replace("https://", ""), tr, 1290);
      ctx.fillText(`/verify/${cert.certId}`, tr, 1320);
    });
  }, [cert]);

  const downloadPNG = () => {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement("a");
    a.download = `${cert.certId}_Al_Ghadeer_Certificate.png`;
    a.href = c.toDataURL("image/png");
    a.click();
  };

  const printPDF = () => {
    const c = canvasRef.current;
    if (!c) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>${cert.certId}</title><style>@page{size:A4 landscape;margin:0}body{margin:0;display:flex;align-items:center;justify-content:center}img{width:100%;height:auto}</style></head><body><img src="${c.toDataURL("image/png")}" onload="window.print()" /></body></html>`);
    w.document.close();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5" style={{ color: accent }} />
          <span className="font-extrabold text-sm">Live Certificate Preview ({cert.certId})</span>
        </div>
        <div className="flex gap-2">
          <button onClick={downloadPNG} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white text-xs font-bold" style={{ background: accent }}>
            <Download className="w-3.5 h-3.5" /> Download HD PNG
          </button>
          <button onClick={printPDF} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold">
            <Printer className="w-3.5 h-3.5" /> Print PDF
          </button>
        </div>
      </div>
      <div className="p-3 rounded-2xl bg-slate-200/75 dark:bg-slate-900/90">
        <canvas ref={canvasRef} width={2105} height={1489} className="w-full h-auto rounded-lg shadow-lg bg-white" />
      </div>
    </div>
  );
}
