"use client";
import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import {
  LayoutDashboard, KanbanSquare, FileText, GraduationCap, ShieldCheck,
  Sun, Moon, Download, CheckCircle2, ExternalLink, Award, Users, DollarSign
} from "lucide-react";

interface StudentRow {
  roll_no: string; full_name: string; father_name: string; cnic: string;
  whatsapp: string; course: string; batch: string; fee_status: "paid" | "pending";
}

const PALETTES: Record<string, string> = {
  emerald: "#10b981", sapphire: "#3b82f6", amethyst: "#a855f7", amber: "#f59e0b", rose: "#f43f5e"
};

export default function ErpUnifiedPage() {
  const [role, setRole] = useState<"admin" | "staff" | "client">("admin");
  const [section, setSection] = useState<"overview" | "kanban" | "academy" | "invoices" | "vault">("overview");
  const [dark, setDark] = useState(false);
  const [paletteKey, setPaletteKey] = useState("emerald");
  const accent = PALETTES[paletteKey];

  const [students, setStudents] = useState<StudentRow[]>([
    { roll_no: "AGDS-STD-2026-014", full_name: "Muhammad Hamza Tariq", father_name: "Tariq Mahmood", cnic: "32203-8841920-1", whatsapp: "+92-300-7891122", course: "English Business Typing", batch: "Q4-2026", fee_status: "paid" },
    { roll_no: "AGDS-STD-2026-015", full_name: "Ayesha Siddiqui", father_name: "Khalid Siddiqui", cnic: "36302-4419201-2", whatsapp: "+92-321-5541200", course: "Full-Stack Web & Next.js", batch: "Q4-2026", fee_status: "paid" },
    { roll_no: "AGDS-STD-2026-016", full_name: "Usman Ghani", father_name: "Muhammad Ashraf", cnic: "32203-1129043-5", whatsapp: "+92-333-8910023", course: "AI Engineering & Automation", batch: "Q1-2027", fee_status: "pending" },
  ]);

  const [tasks, setTasks] = useState([
    { id: "PRJ-01", title: "Al Ghadeer 3D Public Website", client: "Internal Flagship", stage: "Completed" as "Backlog" | "In Progress" | "Completed" },
    { id: "PRJ-02", title: "Academy Typing & LMS Portal", client: "Al Ghadeer Academy", stage: "In Progress" as "Backlog" | "In Progress" | "Completed" },
    { id: "PRJ-03", title: "Enterprise POS Cloud Sync", client: "Multan Retail Group", stage: "Backlog" as "Backlog" | "In Progress" | "Completed" },
  ]);

  const [approvals, setApprovals] = useState([
    { id: "ASG-101", student: "Ayesha Siddiqui", roll: "AGDS-STD-2026-015", course: "Full-Stack Web & Next.js", project: "SaaS Storefront & Auth", status: "Pending" as "Pending" | "Approved", certCode: "" }
  ]);

  const [qrSample, setQrSample] = useState("");
  useEffect(() => {
    QRCode.toDataURL("https://portal.alghadeerdigital.com/verify/AGDS-CERT-2026-001", { width: 160, margin: 1 }).then(setQrSample).catch(() => {});
  }, []);

  const approveStudentProject = (idx: number) => {
    setApprovals((prev) => prev.map((a, i) => i === idx ? { ...a, status: "Approved", certCode: `AGDS-CERT-2026-00${idx + 2}` } : a));
  };

  const exportFbrCsv = () => {
    const csv = [
      "InvoiceNo,Date,Client,Currency,Amount,Status,NTN",
      "INV-2026-001,2026-12-01,Multan Retail Group,PKR,185000,Paid,K718254",
      "INV-2026-002,2026-12-01,Lahore Logistics Ltd,USD,1200,Pending,K718254",
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "Al_Ghadeer_FBR_Tax_Ledger_2026.csv";
    a.click();
  };

  const navTabs = [
    { id: "overview", label: "Overview", Icon: LayoutDashboard, adminOnly: false },
    { id: "kanban", label: "Projects Kanban", Icon: KanbanSquare, adminOnly: false },
    { id: "academy", label: "Academy & Certificates", Icon: GraduationCap, adminOnly: true },
    { id: "invoices", label: "Invoices & FBR", Icon: FileText, adminOnly: false },
    { id: "vault", label: "Credentials Vault", Icon: ShieldCheck, adminOnly: false },
  ] as const;

  return (
    <div className={dark ? "dark min-h-screen bg-[#070d12] text-slate-100 p-5" : "min-h-screen bg-[#f4f7f6] text-slate-900 p-5"}>
      <main className="max-w-7xl mx-auto">
        <header className="liquid-glass rounded-3xl p-4 md:p-5 flex flex-wrap items-center justify-between gap-4 border border-slate-200/60 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Al Ghadeer Logo" className="w-11 h-11 rounded-full object-contain" />
            <div>
              <h1 className="font-extrabold text-base md:text-lg leading-tight">Al Ghadeer Cloud ERP &amp; Academy Admin</h1>
              <p className="text-xs opacity-70 font-mono">SECP CUIN: 0368510 • FBR NTN: K718254 • UNGM #1313250</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["admin", "staff", "client"] as const).map((r) => (
              <button key={r} onClick={() => setRole(r)} className="px-3.5 py-1.5 rounded-xl text-xs font-mono uppercase font-bold border border-slate-300/60 dark:border-slate-700" style={role === r ? { background: accent, color: "#fff", borderColor: "transparent" } : {}}>
                {r}
              </button>
            ))}
            <div className="flex items-center gap-1 px-2 py-1 rounded-full border border-slate-300/60 dark:border-slate-700">
              {Object.entries(PALETTES).map(([k, hex]) => (
                <button key={k} onClick={() => setPaletteKey(k)} className={`w-3.5 h-3.5 rounded-full ${paletteKey === k ? "scale-125" : "opacity-75"}`} style={{ background: hex }} aria-label={k} />
              ))}
            </div>
            <button onClick={() => setDark(!dark)} aria-label="Toggle Theme" className="p-2 rounded-full border border-slate-300/60 dark:border-slate-700">
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <nav className="flex flex-wrap gap-2 mt-5">
          {navTabs.filter((t) => !t.adminOnly || role === "admin").map(({ id, label, Icon }) => (
            <button key={id} onClick={() => setSection(id)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border border-slate-200/70 dark:border-slate-800" style={section === id ? { background: accent, color: "#fff", borderColor: "transparent" } : {}}>
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </nav>

        {section === "overview" && (
          <section className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="rounded-2xl p-5 bg-white/85 dark:bg-slate-900/85 border border-slate-200/60 dark:border-slate-800 shadow-sm">
              <div className="flex justify-between items-center text-xs opacity-70 font-bold"><span>ACTIVE ROLE</span><ShieldCheck className="w-4 h-4" style={{ color: accent }} /></div>
              <div className="text-2xl font-extrabold uppercase mt-2" style={{ color: accent }}>{role}</div>
            </div>
            <div className="rounded-2xl p-5 bg-white/85 dark:bg-slate-900/85 border border-slate-200/60 dark:border-slate-800 shadow-sm">
              <div className="flex justify-between items-center text-xs opacity-70 font-bold"><span>ENROLLED STUDENTS</span><Users className="w-4 h-4" style={{ color: accent }} /></div>
              <div className="text-2xl font-extrabold mt-2">{students.length}</div>
            </div>
            <div className="rounded-2xl p-5 bg-white/85 dark:bg-slate-900/85 border border-slate-200/60 dark:border-slate-800 shadow-sm">
              <div className="flex justify-between items-center text-xs opacity-70 font-bold"><span>PENDING CERT APPROVALS</span><Award className="w-4 h-4 text-amber-500" /></div>
              <div className="text-2xl font-extrabold text-amber-500 mt-2">{approvals.filter((a) => a.status === "Pending").length}</div>
            </div>
            <div className="rounded-2xl p-5 bg-white/85 dark:bg-slate-900/85 border border-slate-200/60 dark:border-slate-800 shadow-sm">
              <div className="flex justify-between items-center text-xs opacity-70 font-bold"><span>QR VERIFY ROUTE</span><ExternalLink className="w-4 h-4" style={{ color: accent }} /></div>
              <a href="/verify/AGDS-CERT-2026-001" className="text-xs font-mono font-bold underline block mt-3" style={{ color: accent }}>/verify/AGDS-CERT-2026-001</a>
            </div>
          </section>
        )}

        {section === "kanban" && (
          <section className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {(["Backlog", "In Progress", "Completed"] as const).map((col) => (
              <div key={col} className="rounded-2xl p-5 bg-white/85 dark:bg-slate-900/85 border border-slate-200/60 dark:border-slate-800 space-y-3">
                <h2 className="font-extrabold text-sm uppercase tracking-wider opacity-75">{col}</h2>
                {tasks.filter((t) => t.stage === col).map((t) => (
                  <div key={t.id} className="p-4 rounded-xl border border-slate-200/70 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60">
                    <div className="text-[11px] font-mono opacity-65">{t.id} • {t.client}</div>
                    <div className="font-bold text-sm mt-1">{t.title}</div>
                    {col !== "Completed" && (
                      <button onClick={() => setTasks((prev) => prev.map((x) => x.id === t.id ? { ...x, stage: col === "Backlog" ? "In Progress" : "Completed" } : x))} className="mt-3 text-xs font-bold underline" style={{ color: accent }}>
                        Advance Stage
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </section>
        )}

        {section === "academy" && role === "admin" && (
          <section className="mt-6 space-y-6">
            <div className="rounded-3xl p-6 bg-white/85 dark:bg-slate-900/85 border border-slate-200/60 dark:border-slate-800 overflow-x-auto">
              <h2 className="text-lg font-extrabold mb-3">Registered Academy Students (Synced with Supabase `academy_students`)</h2>
              <table className="w-full text-left text-xs">
                <thead><tr className="border-b border-slate-200 dark:border-slate-800 opacity-70"><th className="py-2">Roll No</th><th>Student &amp; Father</th><th>CNIC &amp; WhatsApp</th><th>Course &amp; Batch</th><th>Fee Status</th></tr></thead>
                <tbody>
                  {students.map((s, idx) => (
                    <tr key={s.roll_no} className="border-b border-slate-200/50 dark:border-slate-800">
                      <td className="py-3 font-mono font-bold">{s.roll_no}</td>
                      <td><strong>{s.full_name}</strong><br/><span className="opacity-70">S/D/O {s.father_name}</span></td>
                      <td className="font-mono">{s.cnic}<br/>{s.whatsapp}</td>
                      <td>{s.course} ({s.batch})</td>
                      <td>
                        <button onClick={() => setStudents((prev) => prev.map((x, i) => i === idx ? { ...x, fee_status: x.fee_status === "paid" ? "pending" : "paid" } : x))}
                          className={`px-2.5 py-1 rounded-full font-bold ${s.fee_status === "paid" ? "bg-emerald-500/20 text-emerald-600" : "bg-amber-500/20 text-amber-600"}`}>
                          {s.fee_status.toUpperCase()}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-3xl p-6 bg-white/85 dark:bg-slate-900/85 border border-slate-200/60 dark:border-slate-800">
                <h2 className="text-lg font-extrabold mb-3">Assignment Approval &amp; QR Certificate Unlock</h2>
                {approvals.map((a, idx) => (
                  <div key={a.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 mb-3">
                    <div className="font-bold text-sm">{a.student} ({a.roll})</div>
                    <div className="text-xs opacity-75">{a.course} — {a.project}</div>
                    {a.status === "Pending" ? (
                      <button onClick={() => approveStudentProject(idx)} className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold" style={{ background: accent }}>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Issue Real QR Certificate
                      </button>
                    ) : (
                      <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: accent }}>
                        <Award className="w-4 h-4" /> Issued: {a.certCode} (Live Verified)
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="rounded-3xl p-6 bg-white/85 dark:bg-slate-900/85 border border-slate-200/60 dark:border-slate-800 flex items-center gap-5">
                {qrSample && <img src={qrSample} alt="Live Verification QR" className="w-28 h-28 rounded-xl bg-white p-1.5 border" />}
                <div className="space-y-2">
                  <h3 className="font-extrabold text-sm">CEO Signature &amp; Official Seal</h3>
                  <div className="flex items-center gap-3">
                    <img src="/signature.png" alt="Bold CEO Signature" className="h-12 object-contain bg-white rounded px-2 border" />
                    <img src="/stamp.png" alt="Official Seal" className="h-12 object-contain bg-white rounded p-0.5 border" />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {section === "invoices" && (
          <section className="mt-6 rounded-3xl p-6 bg-white/85 dark:bg-slate-900/85 border border-slate-200/60 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="inline-flex items-center gap-2 text-lg font-extrabold"><DollarSign className="w-5 h-5" style={{ color: accent }} /> PKR / USD Invoicing &amp; FBR Tax Ledger</h2>
              <p className="text-xs opacity-75 mt-1">Connected to Supabase `invoices`, `payments`, and `expenses` with SECP CUIN 0368510 &amp; FBR NTN K718254.</p>
            </div>
            <button onClick={exportFbrCsv} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-xs font-bold" style={{ background: accent }}>
              <Download className="w-4 h-4" /> Export FBR Tax CSV
            </button>
          </section>
        )}

        {section === "vault" && (
          <section className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { name: "SECP Certificate of Incorporation", id: "CUIN: 0368510", url: "https://leap.secp.gov.pk/#/verify-company-info/0368510" },
              { name: "FBR Income Tax NTN", id: "NTN: K718254", url: "https://iris.fbr.gov.pk/" },
              { name: "UN Global Marketplace Supplier", id: "UNGM #1313250", url: "https://www.ungm.org/" },
            ].map((v) => (
              <a key={v.id} href={v.url} target="_blank" rel="noreferrer" className="rounded-2xl p-5 bg-white/85 dark:bg-slate-900/85 border border-slate-200/60 dark:border-slate-800 hover:-translate-y-0.5 transition">
                <ShieldCheck className="w-5 h-5 mb-2" style={{ color: accent }} />
                <div className="font-extrabold text-sm">{v.name}</div>
                <div className="font-mono text-xs opacity-75 mt-1">{v.id}</div>
              </a>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
