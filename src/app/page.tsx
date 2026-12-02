"use client";
import React, { useState, useEffect } from "react";
import {
  LayoutDashboard, Users, KanbanSquare, FileText, GraduationCap, Award,
  ShieldCheck, Sun, Moon, Search, Plus, Download, CheckCircle2,
  ExternalLink, TrendingUp, DollarSign, Clock, Menu, X
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { RevenueAreaChart } from "@/components/RevenueAreaChart";
import { ErpCertificateStudio, ErpCert } from "@/components/ErpCertificateStudio";

const PALETTES: Record<string, string> = {
  emerald: "#059669",
  sapphire: "#2563EB",
  amethyst: "#7C3AED",
  amber: "#D97706",
  rose: "#E11D48",
};

interface StudentRow {
  roll_no: string;
  full_name: string;
  father_name: string;
  cnic_or_bform: string;
  whatsapp: string;
  city: string;
  course_slug: string;
  batch_code: string;
  fee_status: "paid" | "pending";
}

interface LeadRow {
  id: string;
  name: string;
  company: string;
  service: string;
  budget: string;
  stage: "New" | "Proposal" | "Won";
}

interface InvoiceRow {
  no: string;
  client: string;
  currency: "PKR" | "USD";
  amount: number;
  date: string;
  status: "Paid" | "Pending" | "Client Approved";
}

export default function ExecutiveErpPortal() {
  const [role, setRole] = useState<"admin" | "staff" | "client">("admin");
  const [nav, setNav] = useState<"dashboard" | "crm" | "kanban" | "invoices" | "students" | "certificates" | "vault">("dashboard");
  const [dark, setDark] = useState(false);
  const [paletteKey, setPaletteKey] = useState("emerald");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [searchStudent, setSearchStudent] = useState("");

  const accent = PALETTES[paletteKey];

  // Sync dark mode cleanly on <html> so Tailwind dark: classes match 100%
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  // Ctrl+K Command Palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const [students, setStudents] = useState<StudentRow[]>([
    { roll_no: "AGDS-STD-2026-014", full_name: "Muhammad Hamza Tariq", father_name: "Tariq Mahmood", cnic_or_bform: "32203-8841920-1", whatsapp: "+92-300-7891122", city: "Layyah", course_slug: "English Business Typing", batch_code: "Q4-2026", fee_status: "paid" },
    { roll_no: "AGDS-STD-2026-015", full_name: "Ayesha Siddiqui", father_name: "Khalid Siddiqui", cnic_or_bform: "36302-4419201-2", whatsapp: "+92-321-5541200", city: "Multan", course_slug: "Full-Stack Web & Next.js", batch_code: "Q4-2026", fee_status: "paid" },
    { roll_no: "AGDS-STD-2026-016", full_name: "Usman Ghani", father_name: "Muhammad Ashraf", cnic_or_bform: "32203-1129043-5", whatsapp: "+92-333-8910023", city: "Layyah", course_slug: "AI Engineering & Automation", batch_code: "Q1-2027", fee_status: "pending" },
  ]);

  // Load live registered students from Supabase when configured
  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) return;
    supabase.from("academy_students").select("*").order("created_at", { ascending: false }).limit(50).then(({ data }) => {
      if (data && data.length > 0) {
        setStudents(data as StudentRow[]);
      }
    });
  }, []);

  const [leads, setLeads] = useState<LeadRow[]>([
    { id: "LD-01", name: "Kamran Akmal", company: "Multan Traders", service: "Custom ERP & POS", budget: "PKR 240,000", stage: "Proposal" },
    { id: "LD-02", name: "Sarah Jenkins", company: "UK FinTech Studio", service: "Next.js SaaS Portal", budget: "USD 2,800", stage: "Won" },
    { id: "LD-03", name: "Bilal Raza", company: "Punjab Agro Corp", service: "AI OCR Pipeline", budget: "PKR 165,000", stage: "New" },
  ]);
  const [newLead, setNewLead] = useState({ name: "", company: "", service: "Custom Software & SaaS", budget: "PKR 150,000" });

  const [tasks, setTasks] = useState([
    { id: "PRJ-01", title: "Al Ghadeer 3D Public Website", client: "Internal Flagship", stage: "Completed" as "Backlog" | "In Progress" | "Completed" },
    { id: "PRJ-02", title: "Al Ghadeer Academy & Typing Studio", client: "Academy Division", stage: "In Progress" as "Backlog" | "In Progress" | "Completed" },
    { id: "PRJ-03", title: "Multan Traders POS Cloud Sync", client: "Multan Traders", stage: "Backlog" as "Backlog" | "In Progress" | "Completed" },
  ]);

  const [invoices, setInvoices] = useState<InvoiceRow[]>([
    { no: "INV-2026-001", client: "Multan Traders", currency: "PKR", amount: 185000, date: "01 Dec 2026", status: "Paid" },
    { no: "INV-2026-002", client: "UK FinTech Studio", currency: "USD", amount: 2800, date: "02 Dec 2026", status: "Pending" },
    { no: "INV-2026-003", client: "Punjab Agro Corp", currency: "PKR", amount: 95000, date: "02 Dec 2026", status: "Client Approved" },
  ]);
  const [newInv, setNewInv] = useState({ client: "", currency: "PKR" as "PKR" | "USD", amount: "" });

  const [approvals, setApprovals] = useState([
    { id: "ASG-101", student: "Ayesha Siddiqui", roll: "AGDS-STD-2026-015", batch: "Q4-2026", course: "Full-Stack Web & Next.js Development", project: "SaaS Storefront & Supabase Auth", status: "Pending" as "Pending" | "Approved", certId: "" },
    { id: "ASG-102", student: "Usman Ghani", roll: "AGDS-STD-2026-016", batch: "Q1-2027", course: "AI Engineering & Workflow Automation", project: "RAG Document Assistant", status: "Pending" as "Pending" | "Approved", certId: "" },
  ]);

  const [activeCert, setActiveCert] = useState<ErpCert>({
    certId: "AGDS-CERT-2026-001",
    recipientName: "MUHAMMAD HAMZA TARIQ",
    rollOrRef: "AGDS-STD-2026-014",
    batch: "3-Month Batch (Q4-2026)",
    courseOrProject: "English Business Typing & Digital Productivity Examination",
    metrics: "Roll No: AGDS-STD-2026-014   •   Speed: 48 Net WPM   •   Accuracy: 96.4%   •   Issued: 01 Dec 2026",
  });

  const [customCert, setCustomCert] = useState({ name: "", course: "", metrics: "Grade: Distinction   •   Issued: 02 Dec 2026" });

  const approveAndIssue = async (idx: number) => {
    const item = approvals[idx];
    const certId = `AGDS-CERT-2026-00${idx + 2}`;
    setApprovals((prev) => prev.map((a, i) => i === idx ? { ...a, status: "Approved", certId } : a));
    const certObj: ErpCert = {
      certId,
      recipientName: item.student.toUpperCase(),
      rollOrRef: item.roll,
      batch: `3-Month Batch (${item.batch})`,
      courseOrProject: item.course,
      metrics: `Roll No: ${item.roll}   •   Project Approved   •   Grade: Distinction   •   Issued: 02 Dec 2026`,
    };
    setActiveCert(certObj);
    if (supabase && isSupabaseConfigured) {
      await supabase.from("issued_certificates").insert([{
        cert_code: certId, cert_type: "project_completion", recipient_name: certObj.recipientName,
        course_or_project: certObj.courseOrProject, metrics_summary: certObj.metrics
      }]);
    }
    setNav("certificates");
  };

  const issueCustomCert = async (e: React.FormEvent) => {
    e.preventDefault();
    const certId = `AGDS-CERT-2026-${Math.floor(100 + Math.random() * 899)}`;
    const certObj: ErpCert = {
      certId,
      recipientName: customCert.name.toUpperCase(),
      rollOrRef: certId,
      batch: "Official Corporate Certification",
      courseOrProject: customCert.course,
      metrics: `Ref: ${certId}   •   ${customCert.metrics}`,
    };
    setActiveCert(certObj);
    if (supabase && isSupabaseConfigured) {
      await supabase.from("issued_certificates").insert([{
        cert_code: certId, cert_type: "project_completion", recipient_name: certObj.recipientName,
        course_or_project: certObj.courseOrProject, metrics_summary: certObj.metrics
      }]);
    }
    setCustomCert({ name: "", course: "", metrics: "Grade: Distinction   •   Issued: 02 Dec 2026" });
  };

  const exportFbrCsv = () => {
    const rows = ["InvoiceNo,Date,Client,Currency,Amount,Status,CompanyNTN"];
    invoices.forEach((inv) => rows.push(`${inv.no},${inv.date},"${inv.client}",${inv.currency},${inv.amount},${inv.status},K718254`));
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "Al_Ghadeer_FBR_Tax_Ledger_2026.csv";
    a.click();
  };

  const sidebarItems = [
    { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard, roles: ["admin", "staff", "client"] },
    { id: "crm", label: "CRM & Leads", Icon: Users, roles: ["admin"] },
    { id: "kanban", label: "Projects Kanban", Icon: KanbanSquare, roles: ["admin", "staff", "client"] },
    { id: "invoices", label: "Invoices & FBR Tax", Icon: FileText, roles: ["admin", "client"] },
    { id: "students", label: "Academy Students", Icon: GraduationCap, roles: ["admin"] },
    { id: "certificates", label: "Certificate Studio", Icon: Award, roles: ["admin"] },
    { id: "vault", label: "Credentials Vault", Icon: ShieldCheck, roles: ["admin", "client"] },
  ] as const;

  const visibleNav = sidebarItems.filter((item) => (item.roles as readonly string[]).includes(role));

  return (
    <div className="min-h-screen flex bg-[#f4f7f6] dark:bg-[#070d12] text-slate-900 dark:text-slate-100">
      {/* Left Frosted Glass Sidebar */}
      <aside className={`${mobileMenu ? "fixed inset-y-0 left-0 z-50 flex" : "hidden lg:flex"} w-64 shrink-0 flex-col justify-between p-4 border-r border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-[#0b131d]/90 backdrop-blur-xl`}>
        <div>
          <div className="flex items-center justify-between gap-2 px-2 pb-5 border-b border-slate-200/70 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="Al Ghadeer Logo" className="w-10 h-10 rounded-full object-contain" />
              <div>
                <div className="font-extrabold text-sm tracking-tight leading-tight">AL GHADEER</div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Cloud ERP &amp; Academy</div>
              </div>
            </div>
            <button onClick={() => setMobileMenu(false)} className="lg:hidden p-1"><X className="w-4 h-4" /></button>
          </div>

          <nav className="mt-5 space-y-1.5">
            {visibleNav.map(({ id, label, Icon }) => {
              const active = nav === id;
              return (
                <button
                  key={id}
                  onClick={() => { setNav(id); setMobileMenu(false); }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                    active ? "text-white shadow-md" : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70"
                  }`}
                  style={active ? { background: accent } : {}}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 rounded-2xl bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200/70 dark:border-slate-800 text-[11px] space-y-1">
          <div className="font-bold text-slate-800 dark:text-slate-200">SECP CUIN: 0368510</div>
          <div className="text-slate-500 dark:text-slate-400 font-mono">FBR NTN: K718254</div>
          <div className="text-slate-500 dark:text-slate-400 font-mono">UNGM #1313250</div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Executive Header */}
        <header className="sticky top-0 z-30 px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-[#0b131d]/85 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenu(true)} className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700">
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <h1 className="font-extrabold text-base md:text-lg leading-tight capitalize">{nav === "dashboard" ? "Executive Dashboard" : nav}</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">AL GHADEER DIGITAL SERVICES (SMC-PRIVATE) LIMITED</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setCmdOpen(true)} className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
              <Search className="w-3.5 h-3.5" /> Quick Search <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">Ctrl+K</kbd>
            </button>

            <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              {(["admin", "staff", "client"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => { setRole(r); setNav("dashboard"); }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase transition ${role === r ? "text-white shadow-sm" : "text-slate-600 dark:text-slate-400"}`}
                  style={role === r ? { background: accent } : {}}
                >
                  {r}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 px-2 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              {Object.entries(PALETTES).map(([k, hex]) => (
                <button key={k} onClick={() => setPaletteKey(k)} aria-label={k} className={`w-3.5 h-3.5 rounded-full transition-transform ${paletteKey === k ? "scale-125" : "opacity-70"}`} style={{ background: hex }} />
              ))}
            </div>

            <button onClick={() => setDark(!dark)} aria-label="Toggle Theme" className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="p-5 md:p-6 space-y-6 max-w-7xl w-full mx-auto">
          {nav === "dashboard" && (
            <>
              {/* 4 KPI Cards with Sparkline Accents */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="glass-panel rounded-2xl p-5">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span>MONTHLY REVENUE</span>
                    <TrendingUp className="w-4 h-4" style={{ color: accent }} />
                  </div>
                  <div className="text-2xl font-extrabold mt-2" style={{ color: accent }}>PKR 940K</div>
                  <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-1">+14.2% vs last month</div>
                </div>
                <div className="glass-panel rounded-2xl p-5">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span>ACTIVE CLIENTS</span>
                    <Users className="w-4 h-4" style={{ color: accent }} />
                  </div>
                  <div className="text-2xl font-extrabold mt-2">{leads.length + 12}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Pakistan &amp; International</div>
                </div>
                <div className="glass-panel rounded-2xl p-5">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span>ACADEMY STUDENTS</span>
                    <GraduationCap className="w-4 h-4 text-[#C59B27]" />
                  </div>
                  <div className="text-2xl font-extrabold mt-2">{students.length}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Q4-2026 &amp; Q1-2027 Batches</div>
                </div>
                <div className="glass-panel rounded-2xl p-5">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span>PENDING CERTIFICATES</span>
                    <Award className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-2">{approvals.filter((a) => a.status === "Pending").length}</div>
                  <a href="/verify/AGDS-CERT-2026-001" className="inline-flex items-center gap-1 text-[11px] font-mono font-bold mt-1 underline" style={{ color: accent }}>
                    Live QR Verify <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Revenue vs Expenses Chart */}
              {role === "admin" && (
                <div className="glass-panel rounded-2xl p-5 md:p-6">
                  <RevenueAreaChart accent={accent} />
                </div>
              )}

              {/* Student Applications & Quick QR Certificate Approval */}
              {role === "admin" && (
                <div className="glass-panel rounded-2xl p-5 md:p-6 overflow-x-auto">
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                    <h2 className="font-extrabold text-base">Student Project Reviews &amp; QR Certificate Approvals</h2>
                    <button onClick={() => setNav("certificates")} className="text-xs font-bold underline" style={{ color: accent }}>Open Certificate Studio</button>
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase">
                        <th className="py-2.5">Student</th><th>Course &amp; Project</th><th>Batch</th><th>Status</th><th className="text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {approvals.map((a, idx) => (
                        <tr key={a.id} className="border-b border-slate-200/60 dark:border-slate-800/80">
                          <td className="py-3 font-bold">{a.student}<div className="font-mono text-[11px] font-normal text-slate-500">{a.roll}</div></td>
                          <td><div className="font-semibold">{a.course}</div><div className="text-slate-500">{a.project}</div></td>
                          <td><span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-mono text-[11px]">{a.batch}</span></td>
                          <td>
                            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${a.status === "Approved" ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/15 text-amber-600 dark:text-amber-400"}`}>
                              {a.status}
                            </span>
                          </td>
                          <td className="text-right">
                            {a.status === "Pending" ? (
                              <button onClick={() => approveAndIssue(idx)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white font-bold text-xs" style={{ background: accent }}>
                                <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Issue QR
                              </button>
                            ) : (
                              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{a.certId}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {nav === "crm" && role === "admin" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 glass-panel rounded-2xl p-6 overflow-x-auto">
                <h2 className="font-extrabold text-base mb-4">CRM &amp; Website Cost Estimator Leads</h2>
                <table className="w-full text-left text-xs">
                  <thead><tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase"><th className="py-2">Client</th><th>Service</th><th>Budget</th><th>Stage</th></tr></thead>
                  <tbody>
                    {leads.map((l, idx) => (
                      <tr key={l.id} className="border-b border-slate-200/50 dark:border-slate-800">
                        <td className="py-3 font-bold">{l.name}<div className="font-normal text-slate-500">{l.company}</div></td>
                        <td>{l.service}</td>
                        <td className="font-mono font-bold">{l.budget}</td>
                        <td>
                          <button onClick={() => setLeads((prev) => prev.map((x, i) => i === idx ? { ...x, stage: x.stage === "New" ? "Proposal" : x.stage === "Proposal" ? "Won" : "New" } : x))}
                            className="px-2.5 py-1 rounded-full font-bold bg-slate-100 dark:bg-slate-800">
                            {l.stage}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <form onSubmit={(e) => {
                e.preventDefault();
                setLeads((prev) => [{ id: `LD-0${prev.length + 1}`, ...newLead, stage: "New" }, ...prev]);
                setNewLead({ name: "", company: "", service: "Custom Software & SaaS", budget: "PKR 150,000" });
              }} className="glass-panel rounded-2xl p-6 space-y-3 h-fit">
                <h3 className="font-extrabold text-sm inline-flex items-center gap-1.5"><Plus className="w-4 h-4" style={{ color: accent }} /> Add New Lead</h3>
                <input required placeholder="Client Name" value={newLead.name} onChange={(e) => setNewLead({ ...newLead, name: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input required placeholder="Company Name" value={newLead.company} onChange={(e) => setNewLead({ ...newLead, company: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input required placeholder="Service" value={newLead.service} onChange={(e) => setNewLead({ ...newLead, service: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input required placeholder="Estimated Budget" value={newLead.budget} onChange={(e) => setNewLead({ ...newLead, budget: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <button type="submit" className="w-full py-2.5 rounded-xl text-white font-bold text-xs" style={{ background: accent }}>Save Lead</button>
              </form>
            </div>
          )}

          {nav === "kanban" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(["Backlog", "In Progress", "Completed"] as const).map((col) => (
                <div key={col} className="glass-panel rounded-2xl p-5 space-y-3">
                  <div className="flex justify-between items-center">
                    <h2 className="font-extrabold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">{col}</h2>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">{tasks.filter((t) => t.stage === col).length}</span>
                  </div>
                  {tasks.filter((t) => t.stage === col).map((t) => (
                    <div key={t.id} className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900/90 shadow-sm">
                      <div className="text-[11px] font-mono text-slate-500">{t.id} • {t.client}</div>
                      <div className="font-bold text-sm mt-1">{t.title}</div>
                      {col !== "Completed" && role !== "client" && (
                        <button onClick={() => setTasks((prev) => prev.map((x) => x.id === t.id ? { ...x, stage: col === "Backlog" ? "In Progress" : "Completed" } : x))}
                          className="mt-3 text-xs font-bold underline" style={{ color: accent }}>
                          Move to {col === "Backlog" ? "In Progress" : "Completed"}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {nav === "invoices" && (
            <div className="space-y-5">
              <div className="glass-panel rounded-2xl p-6 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <h2 className="inline-flex items-center gap-2 font-extrabold text-base"><DollarSign className="w-5 h-5" style={{ color: accent }} /> PKR / USD Invoicing &amp; FBR Tax Export</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Official Tax Ledger under SECP CUIN 0368510 &amp; FBR NTN K718254.</p>
                </div>
                <button onClick={exportFbrCsv} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold" style={{ background: accent }}>
                  <Download className="w-4 h-4" /> Export FBR Tax CSV
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="lg:col-span-2 glass-panel rounded-2xl p-6 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead><tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase"><th className="py-2">Invoice #</th><th>Client</th><th>Amount</th><th>Status</th><th className="text-right">Action</th></tr></thead>
                    <tbody>
                      {invoices.map((inv, idx) => (
                        <tr key={inv.no} className="border-b border-slate-200/50 dark:border-slate-800">
                          <td className="py-3 font-mono font-bold">{inv.no}</td>
                          <td className="font-semibold">{inv.client}</td>
                          <td className="font-mono font-bold">{inv.currency} {inv.amount.toLocaleString()}</td>
                          <td><span className="px-2.5 py-1 rounded-full font-bold bg-slate-100 dark:bg-slate-800">{inv.status}</span></td>
                          <td className="text-right">
                            {role === "client" && inv.status === "Pending" ? (
                              <button onClick={() => setInvoices((p) => p.map((x, i) => i === idx ? { ...x, status: "Client Approved" } : x))} className="px-3 py-1 rounded-lg text-white font-bold" style={{ background: accent }}>Approve</button>
                            ) : role === "admin" && inv.status !== "Paid" ? (
                              <button onClick={() => setInvoices((p) => p.map((x, i) => i === idx ? { ...x, status: "Paid" } : x))} className="px-3 py-1 rounded-lg text-white font-bold" style={{ background: accent }}>Mark Paid</button>
                            ) : <span className="text-emerald-600 font-bold">Settled</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {role === "admin" && (
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    setInvoices((p) => [{ no: `INV-2026-00${p.length + 1}`, client: newInv.client, currency: newInv.currency, amount: Number(newInv.amount), date: "02 Dec 2026", status: "Pending" }, ...p]);
                    setNewInv({ client: "", currency: "PKR", amount: "" });
                  }} className="glass-panel rounded-2xl p-6 space-y-3 h-fit">
                    <h3 className="font-extrabold text-sm">Create Branded Invoice</h3>
                    <input required placeholder="Client Name" value={newInv.client} onChange={(e) => setNewInv({ ...newInv, client: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                    <select value={newInv.currency} onChange={(e) => setNewInv({ ...newInv, currency: e.target.value as "PKR" | "USD" })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
                      <option value="PKR">PKR</option><option value="USD">USD</option>
                    </select>
                    <input required type="number" placeholder="Amount" value={newInv.amount} onChange={(e) => setNewInv({ ...newInv, amount: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                    <button type="submit" className="w-full py-2.5 rounded-xl text-white font-bold text-xs" style={{ background: accent }}>Generate Invoice</button>
                  </form>
                )}
              </div>
            </div>
          )}

          {nav === "students" && role === "admin" && (
            <div className="glass-panel rounded-2xl p-6 overflow-x-auto space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <h2 className="font-extrabold text-base">Academy Students Roster (Live Supabase Sync)</h2>
                <input value={searchStudent} onChange={(e) => setSearchStudent(e.target.value)} placeholder="Search by name, roll no, or city..." className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs w-64" />
              </div>
              <table className="w-full text-left text-xs">
                <thead><tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase"><th className="py-2">Roll No</th><th>Student &amp; Father</th><th>CNIC &amp; WhatsApp</th><th>Course &amp; Batch</th><th>Fee Status</th></tr></thead>
                <tbody>
                  {students.filter((s) => `${s.full_name} ${s.roll_no} ${s.city}`.toLowerCase().includes(searchStudent.toLowerCase())).map((s, idx) => (
                    <tr key={s.roll_no} className="border-b border-slate-200/50 dark:border-slate-800">
                      <td className="py-3 font-mono font-bold">{s.roll_no}</td>
                      <td><strong>{s.full_name}</strong><div className="text-slate-500">S/D/O {s.father_name} • {s.city}</div></td>
                      <td className="font-mono">{s.cnic_or_bform}<div>{s.whatsapp}</div></td>
                      <td>{s.course_slug} <span className="font-mono text-[11px] opacity-70">({s.batch_code})</span></td>
                      <td>
                        <button onClick={() => setStudents((p) => p.map((x, i) => i === idx ? { ...x, fee_status: x.fee_status === "paid" ? "pending" : "paid" } : x))}
                          className={`px-2.5 py-1 rounded-full font-bold ${s.fee_status === "paid" ? "bg-emerald-500/15 text-emerald-600" : "bg-amber-500/15 text-amber-600"}`}>
                          {s.fee_status.toUpperCase()}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {nav === "certificates" && role === "admin" && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 glass-panel rounded-2xl p-6">
                <ErpCertificateStudio cert={activeCert} accent={accent} />
              </div>
              <form onSubmit={issueCustomCert} className="glass-panel rounded-2xl p-6 space-y-3 h-fit">
                <h2 className="font-extrabold text-base">Issue Real-Time QR Certificate</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Generates an official CEO-signed &amp; stamped certificate with a live scannable QR code.</p>
                <input required placeholder="Recipient Full Name" value={customCert.name} onChange={(e) => setCustomCert({ ...customCert, name: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input required placeholder="Course / Project / Internship Title" value={customCert.course} onChange={(e) => setCustomCert({ ...customCert, course: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input required placeholder="Metrics Pill Text" value={customCert.metrics} onChange={(e) => setCustomCert({ ...customCert, metrics: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <button type="submit" className="w-full py-2.5 rounded-xl text-white font-bold text-xs" style={{ background: accent }}>Generate &amp; Register QR Certificate</button>
              </form>
            </div>
          )}

          {nav === "vault" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { name: "SECP Certificate of Incorporation", id: "CUIN: 0368510", status: "Verified", url: "https://leap.secp.gov.pk/#/verify-company-info/0368510" },
                { name: "FBR Income Tax NTN (RTO Multan)", id: "NTN: K718254", status: "Active", url: "https://iris.fbr.gov.pk/" },
                { name: "UN Global Marketplace Supplier", id: "UNGM #1313250", status: "Registered", url: "https://www.ungm.org/" },
              ].map((v) => (
                <a key={v.id} href={v.url} target="_blank" rel="noreferrer" className="glass-panel rounded-2xl p-6 block hover:-translate-y-0.5 transition">
                  <div className="flex justify-between items-center mb-3">
                    <ShieldCheck className="w-5 h-5" style={{ color: accent }} />
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600">{v.status}</span>
                  </div>
                  <div className="font-extrabold text-sm">{v.name}</div>
                  <div className="font-mono text-xs text-slate-500 mt-1">{v.id}</div>
                </a>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Ctrl+K Command Palette */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-start justify-center pt-24 p-4" onClick={() => setCmdOpen(false)}>
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
              <Search className="w-4 h-4 text-slate-400" />
              <input autoFocus value={cmdQuery} onChange={(e) => setCmdQuery(e.target.value)} placeholder="Jump to module..." className="w-full bg-transparent outline-none text-sm" />
            </div>
            <div className="space-y-1">
              {visibleNav.filter((n) => n.label.toLowerCase().includes(cmdQuery.toLowerCase())).map(({ id, label, Icon }) => (
                <button key={id} onClick={() => { setNav(id); setCmdOpen(false); setCmdQuery(""); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-left">
                  <Icon className="w-4 h-4" style={{ color: accent }} /> {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
