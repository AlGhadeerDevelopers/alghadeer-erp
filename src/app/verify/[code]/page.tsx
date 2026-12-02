import React from "react";
import { ShieldCheck, XCircle } from "lucide-react";
import { createClient } from "@supabase/supabase-js";

export default async function VerifyPortalPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  let cert: Record<string, string> | null = null;

  if (url && key && !url.includes("YOUR_PROJECT")) {
    const sb = createClient(url, key);
    const { data } = await sb.from("issued_certificates").select("*").eq("cert_code", code).single();
    cert = data;
  } else if (code === "AGDS-CERT-2026-001") {
    cert = {
      cert_code: "AGDS-CERT-2026-001",
      recipient_name: "MUHAMMAD HAMZA TARIQ",
      course_or_project: "English Business Typing & Digital Productivity Examination",
      metrics_summary: "Roll No: AGDS-STD-2026-014 • Speed: 48 Net WPM • Accuracy: 96.4%",
      issue_date: "2026-12-01",
      issued_by: "Junaid Ali (CEO)",
      status: "valid"
    };
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-[#f4f7f6] text-slate-900">
      <div className="max-w-xl w-full bg-white rounded-3xl shadow-xl border-2 border-[#064E3B] p-8 text-center">
        <img src="/logo.png" alt="Al Ghadeer Logo" className="w-20 h-20 mx-auto mb-3 object-contain" />
        <h1 className="text-xl font-extrabold text-[#064E3B]">AL GHADEER DIGITAL SERVICES (SMC-PRIVATE) LIMITED</h1>
        <p className="text-xs text-slate-500 font-mono mt-1">SECP CUIN: 0368510 | FBR NTN: K718254 | UNGM #1313250</p>
        <div className="my-5 border-t border-slate-200" />
        {cert && cert.status === "valid" ? (
          <div className="text-left space-y-2 bg-emerald-50 border border-emerald-300 p-5 rounded-2xl">
            <div className="inline-flex items-center gap-2 text-emerald-700 font-extrabold text-base">
              <ShieldCheck className="w-5 h-5" /> OFFICIAL CREDENTIAL VERIFIED
            </div>
            <p className="text-sm"><strong>Credential ID:</strong> <span className="font-mono">{cert.cert_code}</span></p>
            <p className="text-sm"><strong>Recipient:</strong> {cert.recipient_name}</p>
            <p className="text-sm"><strong>Course / Project:</strong> {cert.course_or_project}</p>
            <p className="text-sm"><strong>Metrics:</strong> {cert.metrics_summary}</p>
            <p className="text-sm"><strong>Issued On:</strong> {cert.issue_date} by {cert.issued_by}</p>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 bg-red-50 border border-red-300 text-red-700 p-5 rounded-2xl font-bold text-sm">
            <XCircle className="w-5 h-5 shrink-0" /> Credential &quot;{code}&quot; was not found or has been revoked.
          </div>
        )}
      </div>
    </main>
  );
}
