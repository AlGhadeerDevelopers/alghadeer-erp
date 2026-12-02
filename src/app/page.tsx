"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard, Users, KanbanSquare, FileText, GraduationCap, Award,
  ShieldCheck, Sun, Moon, Search, Plus, Download, CheckCircle2,
  TrendingUp, DollarSign, Menu, X, LogIn, LogOut, Radio
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { RevenueAreaChart, MonthlyMetric } from "@/components/RevenueAreaChart";
import { ErpCertificateStudio, ErpCert } from "@/components/ErpCertificateStudio";

const PALETTES: Record<string, string> = {
  emerald: "#059669",
  sapphire: "#2563EB",
  amethyst: "#7C3AED",
  amber: "#D97706",
  rose: "#E11D48",
};

interface StudentRow {
  id: string;
  roll_no: string;
  full_name: string;
  father_name: string;
  cnic_or_bform: string;
  whatsapp: string;
  city: string;
  course_slug: string;
  batch_code: string;
  fee_status: "paid" | "pending" | "scholarship";
}

interface LeadRow {
  id: string;
  full_name: string;
  company_name: string | null;
  email: string;
  selected_services: string[] | null;
  currency: "PKR" | "USD";
  estimated_budget: number | null;
  status: "new" | "contacted" | "proposal_sent" | "negotiation" | "won" | "lost";
}

interface TaskRow {
  id: string;
  title: string;
  column_status: "backlog" | "in_progress" | "review" | "done";
  priority: "low" | "medium" | "high" | "urgent";
}

interface InvoiceRow {
  id: string;
  doc_number: string;
  currency: "PKR" | "USD";
  total_amount: number;
  paid_amount: number;
  issue_date: string;
  status: string;
}

interface AssignmentRow {
  id: string;
  student_roll_no: string;
  course_slug: string;
  project_title: string;
  submission_url: string;
  review_status: "pending" | "approved" | "revision_requested";
  cert_code: string | null;
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function ExecutiveErpPortal() {
  const [role, setRole] = useState<"admin" | "staff" | "client">("admin");
  const [nav, setNav] = useState<"dashboard" | "crm" | "kanban" | "invoices" | "students" | "certificates" | "vault">("dashboard");
  const [dark, setDark] = useState(false);
  const [paletteKey, setPaletteKey] = useState("emerald");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [searchStudent, setSearchStudent] = useState("");
  const [toast, setToast] = useState("");

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authModal, setAuthModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [authErr, setAuthErr] = useState("");
  const [realtimeLive, setRealtimeLive] = useState(false);

  const [students, setStudents] = useState<StudentRow[]>([]);
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [approvals, setApprovals] = useState<AssignmentRow[]>([]);
  const [issuedCerts, setIssuedCerts] = useState<ErpCert[]>([]);
  const [activeCert, setActiveCert] = useState<ErpCert | null>(null);
  const [monthlyChart, setMonthlyChart] = useState<MonthlyMetric[]>(
    MONTH_NAMES.map((m) => ({ month: m, revenue: 0, expenses: 0 }))
  );

  // Forms aligned 100% with supabase_schema.sql columns
  const [newLead, setNewLead] = useState({ full_name: "", email: "", company_name: "", service: "Custom Software & SaaS", estimated_budget: "" });
  const [newTask, setNewTask] = useState({ title: "", priority: "high" as "low" | "medium" | "high" | "urgent" });
  const [newInv, setNewInv] = useState({ client_name: "", client_email: "", currency: "PKR" as "PKR" | "USD", total_amount: "" });
  const [newExp, setNewExp] = useState({ title: "", category: "software_saas", amount: "" });
  const [customCert, setCustomCert] = useState({ name: "", course: "", metrics: "Grade: Distinction" });

  const accent = PALETTES[paletteKey];

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setAuthModal(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const loadAllRealData = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) return;

    const [stRes, ldRes, tkRes, invRes, asgRes, certRes, expRes] = await Promise.all([
      supabase.from("academy_students").select("*").order("created_at", { ascending: false }),
      supabase.from("leads").select("*").order("created_at", { ascending: false }),
      supabase.from("kanban_tasks").select("*").order("created_at", { ascending: false }),
      supabase.from("invoices").select("*").order("created_at", { ascending: false }),
      supabase.from("academy_assignments").select("*").order("submitted_at", { ascending: false }),
      supabase.from("issued_certificates").select("*").order("created_at", { ascending: false }),
      supabase.from("expenses").select("*"),
    ]);

    if (stRes.data) setStudents(stRes.data as StudentRow[]);
    if (ldRes.data) setLeads(ldRes.data as LeadRow[]);
    if (tkRes.data) setTasks(tkRes.data as TaskRow[]);
    if (invRes.data) setInvoices(invRes.data as InvoiceRow[]);
    if (asgRes.data) setApprovals(asgRes.data as AssignmentRow[]);

    if (certRes.data) {
      const mapped = certRes.data.map((c: Record<string, string>) => ({
        certId: c.cert_code,
        recipientName: c.recipient_name,
        rollOrRef: c.cert_code,
        batch: "Official Certification",
        courseOrProject: c.course_or_project,
        metrics: c.metrics_summary || `Credential: ${c.cert_code}   •   Issued: ${c.issue_date}`,
      }));
      setIssuedCerts(mapped);
      setActiveCert((prev) => prev || mapped[0] || null);
    }

    const base = MONTH_NAMES.map((m) => ({ month: m, revenue: 0, expenses: 0 }));
    (invRes.data || []).forEach((inv: InvoiceRow) => {
      if (inv.status === "paid") {
        const d = new Date(inv.issue_date);
        const mIdx = isNaN(d.getMonth()) ? 11 : d.getMonth();
        base[mIdx].revenue += Number(inv.total_amount || 0);
      }
    });
    (expRes.data || []).forEach((ex: { amount: number; expense_date: string }) => {
      const d = new Date(ex.expense_date);
      const mIdx = isNaN(d.getMonth()) ? 11 : d.getMonth();
      base[mIdx].expenses += Number(ex.amount || 0);
    });
    setMonthlyChart(base);
  }, []);

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) return;

    supabase.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user;
      setUserEmail(u?.email || null);
      if (u) {
        const { data: prof } = await supabase!.from("profiles").select("role").eq("id", u.id).single();
        if (prof?.role && ["admin", "staff", "client"].includes(prof.role)) {
          setRole(prof.role as "admin" | "staff" | "client");
        }
      }
      loadAllRealData();
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_ev, session) => {
      setUserEmail(session?.user?.email || null);
      loadAllRealData();
    });

    const channel = supabase
      .channel("alghadeer-erp-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "academy_students" }, () => loadAllRealData())
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, () => loadAllRealData())
      .on("postgres_changes", { event: "*", schema: "public", table: "invoices" }, () => loadAllRealData())
      .on("postgres_changes", { event: "*", schema: "public", table: "expenses" }, () => loadAllRealData())
      .on("postgres_changes", { event: "*", schema: "public", table: "kanban_tasks" }, () => loadAllRealData())
      .on("postgres_changes", { event: "*", schema: "public", table: "academy_assignments" }, () => loadAllRealData())
      .on("postgres_changes", { event: "*", schema: "public", table: "issued_certificates" }, () => loadAllRealData())
      .subscribe((status) => {
        setRealtimeLive(status === "SUBSCRIBED");
      });

    return () => {
      authListener.subscription.unsubscribe();
      supabase?.removeChannel(channel);
    };
  }, [loadAllRealData]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthErr("");
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPass });
    if (error) { setAuthErr(error.message); return; }
    setAuthModal(false);
    notify("Signed in to Supabase Cloud!");
    loadAllRealData();
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserEmail(null);
    notify("Signed out.");
  };

  // 1. Add Real Lead (exact leads columns)
  const addRealLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const { error } = await supabase.from("leads").insert([{
      full_name: newLead.full_name,
      email: newLead.email,
      company_name: newLead.company_name || null,
      selected_services: [newLead.service],
      currency: "PKR",
      estimated_budget: Number(newLead.estimated_budget) || 0,
      status: "new",
    }]);
    if (error) { notify(`Error: ${error.message}`); return; }
    setNewLead({ full_name: "", email: "", company_name: "", service: "Custom Software & SaaS", estimated_budget: "" });
    notify("Lead saved to Supabase!");
    loadAllRealData();
  };

  const cycleLeadStage = async (l: LeadRow) => {
    if (!supabase) return;
    const order: LeadRow["status"][] = ["new", "contacted", "proposal_sent", "negotiation", "won"];
    const next = order[(order.indexOf(l.status) + 1) % order.length];
    const { error } = await supabase.from("leads").update({ status: next }).eq("id", l.id);
    if (error) { notify(error.message); return; }
    loadAllRealData();
  };

  // 2. Add & Move Real Kanban Task (exact kanban_tasks columns)
  const addRealTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const { error } = await supabase.from("kanban_tasks").insert([{
      title: newTask.title,
      priority: newTask.priority,
      column_status: "backlog",
    }]);
    if (error) { notify(`Error: ${error.message}`); return; }
    setNewTask({ title: "", priority: "high" });
    notify("Task saved to Supabase Kanban!");
    loadAllRealData();
  };

  const advanceTask = async (t: TaskRow) => {
    if (!supabase) return;
    const next = t.column_status === "backlog" ? "in_progress" : "done";
    const { error } = await supabase.from("kanban_tasks").update({ column_status: next }).eq("id", t.id);
    if (error) { notify(error.message); return; }
    loadAllRealData();
  };

  // 3. Create Real Invoice (auto-creates/links client_id in public.clients first!)
  const createRealInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const { data: clientData, error: cErr } = await supabase.from("clients").insert([{
      company_name: newInv.client_name,
      contact_name: newInv.client_name,
      email: newInv.client_email || "client@alghadeerdigital.com",
      currency: newInv.currency,
    }]).select("id").single();
    if (cErr || !clientData) { notify(`Client Error: ${cErr?.message || "Sign in as CEO first"}`); return; }

    const amt = Number(newInv.total_amount);
    const docNo = `INV-${new Date().getFullYear()}-${String(invoices.length + 1).padStart(3, "0")}`;
    const { error } = await supabase.from("invoices").insert([{
      doc_number: docNo,
      doc_type: "invoice",
      client_id: clientData.id,
      currency: newInv.currency,
      subtotal: amt,
      total_amount: amt,
      paid_amount: 0,
      status: "sent",
    }]);
    if (error) { notify(`Invoice Error: ${error.message}`); return; }
    setNewInv({ client_name: "", client_email: "", currency: "PKR", total_amount: "" });
    notify(`Invoice ${docNo} saved to Supabase!`);
    loadAllRealData();
  };

  const markInvoicePaid = async (inv: InvoiceRow) => {
    if (!supabase) return;
    const { error } = await supabase.from("invoices").update({ status: "paid", paid_amount: inv.total_amount }).eq("id", inv.id);
    if (error) { notify(error.message); return; }
    notify(`${inv.doc_number} marked Paid!`);
    loadAllRealData();
  };

  // 4. Add Real Expense (exact expenses columns)
  const addRealExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const { error } = await supabase.from("expenses").insert([{
      title: newExp.title,
      category: newExp.category,
      currency: "PKR",
      amount: Number(newExp.amount),
    }]);
    if (error) { notify(`Expense Error: ${error.message}`); return; }
    setNewExp({ title: "", category: "software_saas", amount: "" });
    notify("Expense logged in Supabase!");
    loadAllRealData();
  };

  const toggleStudentFee = async (s: StudentRow) => {
    if (!supabase) return;
    const next = s.fee_status === "paid" ? "pending" : "paid";
    const { error } = await supabase.from("academy_students").update({ fee_status: next }).eq("id", s.id);
    if (error) { notify(error.message); return; }
    loadAllRealData();
  };

  const approveAndIssue = async (a: AssignmentRow) => {
    if (!supabase) return;
    const certId = `AGDS-CERT-2026-${String(issuedCerts.length + 1).padStart(3, "0")}`;
    const st = students.find((x) => x.roll_no === a.student_roll_no);
    const holder = (st?.full_name || a.student_roll_no).toUpperCase();
    const metrics = `Roll No: ${a.student_roll_no}   •   Project Approved: ${a.project_title}   •   Issued: ${new Date().toISOString().slice(0, 10)}`;

    const { error: certErr } = await supabase.from("issued_certificates").insert([{
      cert_code: certId,
      cert_type: "project_completion",
      recipient_name: holder,
      course_or_project: a.course_slug,
      metrics_summary: metrics,
    }]);
    if (certErr) { notify(certErr.message); return; }

    await supabase.from("academy_assignments").update({ review_status: "approved", cert_code: certId, reviewed_at: new Date().toISOString() }).eq("id", a.id);
    setActiveCert({ certId, recipientName: holder, rollOrRef: a.student_roll_no, batch: st?.batch_code || "Q4-2026", courseOrProject: a.course_slug, metrics });
    setNav("certificates");
    notify(`Certificate ${certId} issued & live verified!`);
    loadAllRealData();
  };

  const issueCustomCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    const certId = `AGDS-CERT-2026-${Math.floor(100 + Math.random() * 899)}`;
    const today = new Date().toISOString().slice(0, 10);
    const metrics = `Ref: ${certId}   •   ${customCert.metrics}   •   Issued: ${today}`;
    const { error } = await supabase.from("issued_certificates").insert([{
      cert_code: certId,
      cert_type: "project_completion",
      recipient_name: customCert.name.toUpperCase(),
      course_or_project: customCert.course,
      metrics_summary: metrics,
    }]);
    if (error) { notify(error.message); return; }
    setActiveCert({ certId, recipientName: customCert.name.toUpperCase(), rollOrRef: certId, batch: "Official Certification", courseOrProject: customCert.course, metrics });
    setCustomCert({ name: "", course: "", metrics: "Grade: Distinction" });
    notify(`Certificate ${certId} registered in Supabase!`);
    loadAllRealData();
  };

  const exportFbrCsv = () => {
    const rows = ["DocNumber,IssueDate,Currency,TotalAmount,PaidAmount,Status,CompanyNTN"];
    invoices.forEach((inv) => rows.push(`${inv.doc_number},${inv.issue_date},${inv.currency},${inv.total_amount},${inv.paid_amount},${inv.status},K718254`));
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "Al_Ghadeer_FBR_Tax_Ledger.csv";
    a.click();
  };

  const totalPaidPkr = invoices.filter((i) => i.status === "paid" && i.currency === "PKR").reduce((s, i) => s + Number(i.total_amount || 0), 0);
  const pendingApprovalsCount = approvals.filter((a) => a.review_status === "pending").length;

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
      <aside className={`${mobileMenu ? "fixed inset-y-0 left-0 z-50 flex" : "hidden lg:flex"} w-64 shrink-0 flex-col justify-between p-4 border-r border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-[#0b131d]/95 backdrop-blur-xl`}>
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

        <div className="space-y-2">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-[11px] font-bold">
            <Radio className={`w-3.5 h-3.5 ${realtimeLive ? "text-emerald-500 animate-pulse" : "text-amber-500"}`} />
            <span>{realtimeLive ? "Realtime Sync Live" : isSupabaseConfigured ? "Connecting Sync..." : "Add .env.local"}</span>
          </div>
          <div className="p-3 rounded-2xl bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200/70 dark:border-slate-800 text-[11px] space-y-1">
            <div className="font-bold text-slate-800 dark:text-slate-200">SECP CUIN: 0368510</div>
            <div className="text-slate-500 dark:text-slate-400 font-mono">FBR NTN: K718254</div>
            <div className="text-slate-500 dark:text-slate-400 font-mono">UNGM #1313250</div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-[#0b131d]/85 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenu(true)} className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700"><Menu className="w-4 h-4" /></button>
            <div>
              <h1 className="font-extrabold text-base md:text-lg leading-tight capitalize">{nav === "dashboard" ? "Executive Dashboard" : nav}</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">AL GHADEER DIGITAL SERVICES (SMC-PRIVATE) LIMITED</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setCmdOpen(true)} className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
              <Search className="w-3.5 h-3.5" /> Quick Search <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">Ctrl+K</kbd>
            </button>

            {userEmail ? (
              <button onClick={handleSignOut} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold">
                <LogOut className="w-3.5 h-3.5" /> {userEmail.split("@")[0]}
              </button>
            ) : (
              <button onClick={() => setAuthModal(true)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white text-xs font-bold" style={{ background: accent }}>
                <LogIn className="w-3.5 h-3.5" /> CEO Sign In
              </button>
            )}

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

        <main className="p-5 md:p-6 space-y-6 max-w-7xl w-full mx-auto animate-enter">
          {!userEmail && (
            <div className="rounded-2xl p-4 border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <strong>CEO Authentication Required:</strong> Sign in with your Supabase Admin email &amp; password to read/write private Leads, Invoices, Kanban, and Academy Students in real time.
              </div>
              <button onClick={() => setAuthModal(true)} className="px-3.5 py-1.5 rounded-xl text-white font-bold" style={{ background: accent }}>Sign In Now</button>
            </div>
          )}

          {nav === "dashboard" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="glass-panel rounded-2xl p-5">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-500 dark:text-slate-400"><span>PAID REVENUE</span><TrendingUp className="w-4 h-4" style={{ color: accent }} /></div>
                  <div className="text-2xl font-extrabold mt-2" style={{ color: accent }}>PKR {totalPaidPkr.toLocaleString()}</div>
                  <div className="text-[11px] text-slate-500 mt-1">From {invoices.length} Supabase invoices</div>
                </div>
                <div className="glass-panel rounded-2xl p-5">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-500 dark:text-slate-400"><span>CRM LEADS</span><Users className="w-4 h-4" style={{ color: accent }} /></div>
                  <div className="text-2xl font-extrabold mt-2">{leads.length}</div>
                  <div className="text-[11px] text-slate-500 mt-1">Live from Website Estimator</div>
                </div>
                <div className="glass-panel rounded-2xl p-5">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-500 dark:text-slate-400"><span>ACADEMY STUDENTS</span><GraduationCap className="w-4 h-4 text-[#C59B27]" /></div>
                  <div className="text-2xl font-extrabold mt-2">{students.length}</div>
                  <div className="text-[11px] text-slate-500 mt-1">Live from Academy Portal</div>
                </div>
                <div className="glass-panel rounded-2xl p-5">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-500 dark:text-slate-400"><span>ISSUED QR CERTS</span><Award className="w-4 h-4 text-amber-500" /></div>
                  <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 mt-2">{issuedCerts.length}</div>
                  <div className="text-[11px] text-slate-500 mt-1">{pendingApprovalsCount} pending project reviews</div>
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-5 md:p-6">
                <RevenueAreaChart accent={accent} data={monthlyChart} />
              </div>

              <div className="glass-panel rounded-2xl p-5 md:p-6 overflow-x-auto">
                <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                  <h2 className="font-extrabold text-base">Live Student Project Approvals (Supabase `academy_assignments`)</h2>
                  <button onClick={() => setNav("certificates")} className="text-xs font-bold underline" style={{ color: accent }}>Open Certificate Studio</button>
                </div>
                {approvals.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No student project submissions in Supabase yet. Once a student submits a project in Al Ghadeer Academy, it appears here automatically in real time.</p>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead><tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase"><th className="py-2.5">Roll No</th><th>Course &amp; Project</th><th>Status</th><th className="text-right">Action</th></tr></thead>
                    <tbody>
                      {approvals.map((a) => (
                        <tr key={a.id} className="border-b border-slate-200/60 dark:border-slate-800/80">
                          <td className="py-3 font-mono font-bold">{a.student_roll_no}</td>
                          <td><div className="font-semibold">{a.course_slug}</div><a href={a.submission_url} target="_blank" rel="noreferrer" className="text-slate-500 underline">{a.project_title}</a></td>
                          <td><span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-slate-800">{a.review_status}</span></td>
                          <td className="text-right">
                            {a.review_status === "pending" ? (
                              <button onClick={() => approveAndIssue(a)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white font-bold text-xs" style={{ background: accent }}>
                                <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Issue QR
                              </button>
                            ) : (
                              <span className="font-mono font-bold text-emerald-600">{a.cert_code}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}

          {nav === "crm" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 glass-panel rounded-2xl p-6 overflow-x-auto">
                <h2 className="font-extrabold text-base mb-4">Live CRM Leads (Supabase `leads`)</h2>
                {leads.length === 0 ? (
                  <p className="text-xs text-slate-500">No leads in Supabase yet. Add one on the right or submit from the Public Website Estimator.</p>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead><tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase"><th className="py-2">Client</th><th>Services</th><th>Budget</th><th>Stage</th></tr></thead>
                    <tbody>
                      {leads.map((l) => (
                        <tr key={l.id} className="border-b border-slate-200/50 dark:border-slate-800">
                          <td className="py-3 font-bold">{l.full_name}<div className="font-normal text-slate-500">{l.company_name || l.email}</div></td>
                          <td>{Array.isArray(l.selected_services) ? l.selected_services.join(", ") : "IT Project"}</td>
                          <td className="font-mono font-bold">{l.currency} {(l.estimated_budget || 0).toLocaleString()}</td>
                          <td><button onClick={() => cycleLeadStage(l)} className="px-2.5 py-1 rounded-full font-bold bg-slate-100 dark:bg-slate-800 uppercase">{l.status}</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              <form onSubmit={addRealLead} className="glass-panel rounded-2xl p-6 space-y-3 h-fit">
                <h3 className="font-extrabold text-sm inline-flex items-center gap-1.5"><Plus className="w-4 h-4" style={{ color: accent }} /> Add Real Lead</h3>
                <input required placeholder="Client Full Name" value={newLead.full_name} onChange={(e) => setNewLead({ ...newLead, full_name: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input required type="email" placeholder="Client Email" value={newLead.email} onChange={(e) => setNewLead({ ...newLead, email: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input placeholder="Company Name" value={newLead.company_name} onChange={(e) => setNewLead({ ...newLead, company_name: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input required placeholder="Service Interest" value={newLead.service} onChange={(e) => setNewLead({ ...newLead, service: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input required type="number" placeholder="Est. Budget (PKR)" value={newLead.estimated_budget} onChange={(e) => setNewLead({ ...newLead, estimated_budget: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <button type="submit" className="w-full py-2.5 rounded-xl text-white font-bold text-xs" style={{ background: accent }}>Save to Supabase</button>
              </form>
            </div>
          )}

          {nav === "kanban" && (
            <div className="space-y-4">
              <form onSubmit={addRealTask} className="glass-panel rounded-2xl p-4 flex flex-wrap gap-3 items-center">
                <input required placeholder="New project task title..." value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} className="flex-1 min-w-[220px] p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <select value={newTask.priority} onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as TaskRow["priority"] })} className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
                  <option value="high">High Priority</option><option value="medium">Medium</option><option value="low">Low</option><option value="urgent">Urgent</option>
                </select>
                <button type="submit" className="px-4 py-2.5 rounded-xl text-white text-xs font-bold" style={{ background: accent }}>Add Task</button>
              </form>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(["backlog", "in_progress", "done"] as const).map((col) => (
                  <div key={col} className="glass-panel rounded-2xl p-5 space-y-3">
                    <div className="flex justify-between items-center">
                      <h2 className="font-extrabold text-xs uppercase tracking-wider text-slate-500">{col.replace("_", " ")}</h2>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">{tasks.filter((t) => t.column_status === col).length}</span>
                    </div>
                    {tasks.filter((t) => t.column_status === col).map((t) => (
                      <div key={t.id} className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900/90 shadow-sm">
                        <div className="text-[11px] font-mono text-slate-500 uppercase">{t.priority}</div>
                        <div className="font-bold text-sm mt-1">{t.title}</div>
                        {col !== "done" && (
                          <button onClick={() => advanceTask(t)} className="mt-3 text-xs font-bold underline" style={{ color: accent }}>Advance Stage</button>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {nav === "invoices" && (
            <div className="space-y-5">
              <div className="glass-panel rounded-2xl p-6 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <h2 className="inline-flex items-center gap-2 font-extrabold text-base"><DollarSign className="w-5 h-5" style={{ color: accent }} /> Live PKR / USD Invoicing &amp; FBR Tax Export</h2>
                  <p className="text-xs text-slate-500 mt-1">Synced directly with Supabase `invoices` &amp; `expenses` under SECP CUIN 0368510 &amp; FBR NTN K718254.</p>
                </div>
                <button onClick={exportFbrCsv} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold" style={{ background: accent }}>
                  <Download className="w-4 h-4" /> Export FBR Tax CSV
                </button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="lg:col-span-2 glass-panel rounded-2xl p-6 overflow-x-auto">
                  {invoices.length === 0 ? (
                    <p className="text-xs text-slate-500">No invoices in Supabase yet. Create your first real invoice on the right.</p>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead><tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase"><th className="py-2">Doc #</th><th>Date</th><th>Amount</th><th>Status</th><th className="text-right">Action</th></tr></thead>
                      <tbody>
                        {invoices.map((inv) => (
                          <tr key={inv.id} className="border-b border-slate-200/50 dark:border-slate-800">
                            <td className="py-3 font-mono font-bold">{inv.doc_number}</td>
                            <td>{inv.issue_date}</td>
                            <td className="font-mono font-bold">{inv.currency} {Number(inv.total_amount).toLocaleString()}</td>
                            <td><span className="px-2.5 py-1 rounded-full font-bold bg-slate-100 dark:bg-slate-800 uppercase">{inv.status}</span></td>
                            <td className="text-right">
                              {inv.status !== "paid" ? (
                                <button onClick={() => markInvoicePaid(inv)} className="px-3 py-1 rounded-lg text-white font-bold" style={{ background: accent }}>Mark Paid</button>
                              ) : <span className="text-emerald-600 font-bold">Paid</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
                <div className="space-y-4">
                  <form onSubmit={createRealInvoice} className="glass-panel rounded-2xl p-5 space-y-3">
                    <h3 className="font-extrabold text-sm">Create Real Supabase Invoice</h3>
                    <input required placeholder="Client / Company Name" value={newInv.client_name} onChange={(e) => setNewInv({ ...newInv, client_name: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                    <input required type="email" placeholder="Client Email" value={newInv.client_email} onChange={(e) => setNewInv({ ...newInv, client_email: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                    <select value={newInv.currency} onChange={(e) => setNewInv({ ...newInv, currency: e.target.value as "PKR" | "USD" })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
                      <option value="PKR">PKR</option><option value="USD">USD</option>
                    </select>
                    <input required type="number" placeholder="Total Amount" value={newInv.total_amount} onChange={(e) => setNewInv({ ...newInv, total_amount: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                    <button type="submit" className="w-full py-2.5 rounded-xl text-white font-bold text-xs" style={{ background: accent }}>Save Invoice</button>
                  </form>

                  <form onSubmit={addRealExpense} className="glass-panel rounded-2xl p-5 space-y-3">
                    <h3 className="font-extrabold text-sm">Log Real Expense (PKR)</h3>
                    <input required placeholder="Expense Title (e.g. Cloud Hosting)" value={newExp.title} onChange={(e) => setNewExp({ ...newExp, title: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                    <select value={newExp.category} onChange={(e) => setNewExp({ ...newExp, category: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
                      <option value="software_saas">Software / SaaS</option><option value="office_rent">Office Rent</option><option value="utilities">Utilities</option><option value="marketing">Marketing</option><option value="staff_payroll">Staff Payroll</option><option value="other">Other</option>
                    </select>
                    <input required type="number" placeholder="Amount (PKR)" value={newExp.amount} onChange={(e) => setNewExp({ ...newExp, amount: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                    <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs">Log Expense</button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {nav === "students" && (
            <div className="glass-panel rounded-2xl p-6 overflow-x-auto space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <h2 className="font-extrabold text-base">Live Academy Students (Supabase `academy_students`)</h2>
                <input value={searchStudent} onChange={(e) => setSearchStudent(e.target.value)} placeholder="Search by name, roll no, or city..." className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs w-64" />
              </div>
              {students.length === 0 ? (
                <p className="text-xs text-slate-500">No students registered yet. As soon as a student submits the Batch Admission form in Al Ghadeer Academy, they will appear here automatically in real time.</p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead><tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase"><th className="py-2">Roll No</th><th>Student &amp; Father</th><th>CNIC &amp; WhatsApp</th><th>Course &amp; Batch</th><th>Fee Status</th></tr></thead>
                  <tbody>
                    {students.filter((s) => `${s.full_name} ${s.roll_no} ${s.city}`.toLowerCase().includes(searchStudent.toLowerCase())).map((s) => (
                      <tr key={s.id} className="border-b border-slate-200/50 dark:border-slate-800">
                        <td className="py-3 font-mono font-bold">{s.roll_no}</td>
                        <td><strong>{s.full_name}</strong><div className="text-slate-500">S/D/O {s.father_name} • {s.city}</div></td>
                        <td className="font-mono">{s.cnic_or_bform}<div>{s.whatsapp}</div></td>
                        <td>{s.course_slug} <span className="font-mono text-[11px] opacity-70">({s.batch_code})</span></td>
                        <td>
                          <button onClick={() => toggleStudentFee(s)} className={`px-2.5 py-1 rounded-full font-bold uppercase ${s.fee_status === "paid" ? "bg-emerald-500/15 text-emerald-600" : "bg-amber-500/15 text-amber-600"}`}>
                            {s.fee_status}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {nav === "certificates" && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 glass-panel rounded-2xl p-6">
                {activeCert ? (
                  <ErpCertificateStudio cert={activeCert} accent={accent} />
                ) : (
                  <div className="p-10 text-center text-sm text-slate-500">No certificates issued in Supabase yet. Use the form on the right to issue your first official QR-verified certificate.</div>
                )}
              </div>
              <form onSubmit={issueCustomCert} className="glass-panel rounded-2xl p-6 space-y-3 h-fit">
                <h2 className="font-extrabold text-base">Issue Real-Time QR Certificate</h2>
                <input required placeholder="Recipient Full Name" value={customCert.name} onChange={(e) => setCustomCert({ ...customCert, name: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input required placeholder="Course / Project Title" value={customCert.course} onChange={(e) => setCustomCert({ ...customCert, course: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <input required placeholder="Metrics Pill Text" value={customCert.metrics} onChange={(e) => setCustomCert({ ...customCert, metrics: e.target.value })} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs" />
                <button type="submit" className="w-full py-2.5 rounded-xl text-white font-bold text-xs" style={{ background: accent }}>Save &amp; Issue QR Certificate</button>

                {issuedCerts.length > 0 && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 max-h-56 overflow-y-auto">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Live Supabase Registry ({issuedCerts.length})</div>
                    {issuedCerts.map((c) => (
                      <button type="button" key={c.certId} onClick={() => setActiveCert(c)} className="w-full text-left p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs hover:border-emerald-500">
                        <div className="font-mono font-bold">{c.certId}</div>
                        <div className="truncate opacity-75">{c.recipientName}</div>
                      </button>
                    ))}
                  </div>
                )}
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
                <a key={v.id} href={v.url} target="_blank" rel="noreferrer" className="glass-panel rounded-2xl p-6 block">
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

      {authModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setAuthModal(false)}>
          <form onSubmit={handleSignIn} onClick={(e) => e.stopPropagation()} className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-3">
            <h3 className="font-extrabold text-base">CEO / Staff Supabase Sign In</h3>
            <p className="text-xs text-slate-500">Use the email &amp; password created in Supabase Authentication → Users.</p>
            <input required type="email" placeholder="Email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs" />
            <input required type="password" placeholder="Password" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs" />
            {authErr && <div className="text-xs font-bold text-rose-500">{authErr}</div>}
            <button type="submit" className="w-full py-2.5 rounded-xl text-white font-bold text-xs" style={{ background: accent }}>Sign In to Live ERP</button>
          </form>
        </div>
      )}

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

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl text-white text-xs font-bold shadow-xl animate-enter" style={{ background: accent }}>
          {toast}
        </div>
      )}
    </div>
  );
}
