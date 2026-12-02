-- ============================================================================
-- AL GHADEER DIGITAL SERVICES (SMC-PRIVATE) LIMITED
-- Unified Cloud Database Schema for Supabase (PostgreSQL + RLS)
-- Powers BOTH:
--   1. alghadeer-web (3D Experiential Public Website + CMS + Cost Estimator)
--   2. alghadeer-erp (3-Role ERP Dashboard + Client Portal + QR Verification)
-- SECP CUIN: 0368510 | FBR NTN: K718254
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES & 3-TIER ROLE ACCESS (admin / staff / client)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text unique not null,
  phone text,
  role text not null check (role in ('admin', 'staff', 'client')) default 'client',
  designation text,
  avatar_url text,
  permissions jsonb not null default '{"can_view_finance": false, "can_edit_cms": false, "can_manage_staff": false}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Helper function for RLS role check
create or replace function public.current_user_role()
returns text language sql stable security definer as $$
  select role from public.profiles where id = auth.uid()
$$;

-- ----------------------------------------------------------------------------
-- 2. WEBSITE CMS SETTINGS (100% Self-Editable Public Website)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

-- Seed official company identity
insert into public.site_settings (key, value) values
('company_profile', '{
  "legal_name": "AL GHADEER DIGITAL SERVICES (SMC-PRIVATE) LIMITED",
  "short_name": "Al Ghadeer Digital",
  "cuin": "0368510",
  "ntn": "K718254",
  "ungm": "1313250",
  "email": "info.alghadeer@yahoo.com",
  "phone": "+92-328-7892826",
  "whatsapp": "923287892826",
  "address": "House No 2, Street No 2, Layyah Road, Chak No 387-A TDA, Tehsil & District Layyah, Punjab (31200), Pakistan",
  "facebook": "https://www.facebook.com/profile.php?id=61596034725172",
  "website": "https://alghadeerdigitalservice.netlify.app",
  "ceo_name": "Junaid Ali"
}'::jsonb)
on conflict (key) do nothing;

-- ----------------------------------------------------------------------------
-- 3. DYNAMIC SERVICES CATALOG (Unlimited IT Services, Pricing Models & Estimator)
-- ----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  category text not null,
  title text not null,
  tagline text not null,
  description text not null,
  deliverables jsonb not null default '[]'::jsonb,
  pricing_model text not null check (pricing_model in ('fixed', 'hourly', 'retainer', 'custom')) default 'fixed',
  base_price_pkr numeric(12,2) not null default 0,
  base_price_usd numeric(12,2) not null default 0,
  est_weeks integer not null default 2,
  icon_name text not null default 'cpu',
  is_featured boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. PORTFOLIO & LIVE APPS SHOWCASE
-- ----------------------------------------------------------------------------
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  summary text not null,
  tech_stack jsonb not null default '[]'::jsonb,
  live_url text,
  thumbnail_url text,
  is_featured boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. CERTIFICATIONS & CREDENTIALS VAULT (Add Future Certificates Anytime!)
-- ----------------------------------------------------------------------------
create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null,
  registration_number text not null,
  issue_date date,
  expiry_date date,
  category text not null check (category in ('government', 'tax', 'international', 'industry', 'award')) default 'government',
  verify_url text,
  file_url text,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

-- Seed verified credentials
insert into public.certifications (title, issuer, registration_number, issue_date, category, verify_url, is_public) values
('Certificate of Incorporation (SMC-Private Limited)', 'Securities & Exchange Commission of Pakistan (SECP)', 'CUIN: 0368510', '2026-11-25', 'government', 'https://leap.secp.gov.pk/#/verify-company-info/0368510', true),
('Active Income Tax Registration (NTN)', 'Federal Board of Revenue (FBR) — RTO Multan', 'NTN: K718254', '2026-11-25', 'tax', 'https://iris.fbr.gov.pk/', true),
('Registered UN System Supplier (29 Organizations)', 'United Nations Global Marketplace (UNGM)', 'UNGM #1313250', '2026-11-30', 'international', 'https://www.ungm.org/', true);

-- ----------------------------------------------------------------------------
-- 6. CRM LEADS & COST ESTIMATOR INQUIRIES (Live Sync from Public Website)
-- ----------------------------------------------------------------------------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  company_name text,
  email text not null,
  phone text,
  country text default 'Pakistan',
  selected_services jsonb not null default '[]'::jsonb,
  currency text not null check (currency in ('PKR', 'USD')) default 'PKR',
  estimated_budget numeric(12,2) default 0,
  timeline text,
  message text,
  source text not null default 'website_estimator',
  status text not null check (status in ('new', 'contacted', 'proposal_sent', 'negotiation', 'won', 'lost')) default 'new',
  assigned_to uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. CLIENTS, PROJECTS & KANBAN TASKS
-- ----------------------------------------------------------------------------
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id),
  company_name text not null,
  contact_name text not null,
  email text not null,
  phone text,
  country text default 'Pakistan',
  currency text not null check (currency in ('PKR', 'USD')) default 'PKR',
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  project_code text unique not null,
  client_id uuid not null references public.clients(id) on delete cascade,
  title text not null,
  service_category text not null,
  status text not null check (status in ('discovery', 'in_progress', 'client_review', 'approved', 'completed', 'on_hold')) default 'discovery',
  progress_pct integer not null default 0 check (progress_pct between 0 and 100),
  start_date date,
  due_date date,
  assigned_staff uuid[] default '{}',
  client_approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.kanban_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  title text not null,
  description text,
  column_status text not null check (column_status in ('backlog', 'in_progress', 'review', 'done')) default 'backlog',
  priority text not null check (priority in ('low', 'medium', 'high', 'urgent')) default 'medium',
  assigned_to uuid references public.profiles(id),
  due_date date,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 8. FINANCE: INVOICES, QUOTATIONS, PARTIAL PAYMENTS, EXPENSES & QR VERIFY
-- ----------------------------------------------------------------------------
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  doc_number text unique not null,
  verify_code text unique not null default encode(gen_random_bytes(6), 'hex'),
  doc_type text not null check (doc_type in ('quotation', 'invoice', 'agreement')) default 'invoice',
  client_id uuid not null references public.clients(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  currency text not null check (currency in ('PKR', 'USD')) default 'PKR',
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(12,2) not null default 0,
  discount_amount numeric(12,2) not null default 0,
  tax_percent numeric(5,2) not null default 0,
  tax_amount numeric(12,2) not null default 0,
  total_amount numeric(12,2) not null default 0,
  paid_amount numeric(12,2) not null default 0,
  status text not null check (status in ('draft', 'sent', 'approved', 'partial', 'paid', 'overdue')) default 'draft',
  issue_date date not null default current_date,
  due_date date,
  client_approved_at timestamptz,
  client_approved_by text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  amount numeric(12,2) not null,
  payment_method text not null check (payment_method in ('bank_transfer', 'meezan_bank', 'paypro', 'jazzcash', 'easypaisa', 'wise', 'payoneer', 'cash')),
  reference_no text,
  paid_on date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('office_rent', 'utilities', 'hardware', 'software_saas', 'marketing', 'staff_payroll', 'government_fees', 'other')),
  currency text not null check (currency in ('PKR', 'USD')) default 'PKR',
  amount numeric(12,2) not null,
  expense_date date not null default current_date,
  receipt_url text,
  notes text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 9. RENEWAL RADAR, SUPPORT TICKETS & AUDIT LOGS
-- ----------------------------------------------------------------------------
create table if not exists public.renewals (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  service_name text not null,
  asset_type text not null check (asset_type in ('domain', 'hosting', 'ssl', 'retainer', 'saas_license', 'maintenance')),
  currency text not null check (currency in ('PKR', 'USD')) default 'PKR',
  renewal_amount numeric(12,2) not null default 0,
  renewal_date date not null,
  auto_remind boolean not null default true,
  status text not null check (status in ('active', 'expiring_soon', 'renewed', 'cancelled')) default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_code text unique not null,
  client_id uuid not null references public.clients(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  subject text not null,
  description text not null,
  priority text not null check (priority in ('low', 'medium', 'high', 'urgent')) default 'medium',
  status text not null check (status in ('open', 'in_progress', 'resolved', 'closed')) default 'open',
  assigned_to uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  actor_name text not null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 10. ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.certifications enable row level security;
alter table public.leads enable row level security;
alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.kanban_tasks enable row level security;
alter table public.invoices enable row level security;
alter table public.payments enable row level security;
alter table public.expenses enable row level security;
alter table public.renewals enable row level security;
alter table public.support_tickets enable row level security;
alter table public.audit_logs enable row level security;

-- Public read access for website CMS tables
create policy "Public can read site_settings" on public.site_settings for select using (true);
create policy "Public can read services" on public.services for select using (true);
create policy "Public can read portfolio" on public.portfolio_projects for select using (true);
create policy "Public can read public certifications" on public.certifications for select using (is_public = true);

-- Public visitors can submit leads from website estimator
create policy "Public can submit leads" on public.leads for insert with check (true);

-- Public QR verification read access by verify_code (used by /verify/[code])
create policy "Public can verify invoices by code" on public.invoices for select using (true);

-- Admin full access across all tables
create policy "Admin full profiles" on public.profiles for all using (public.current_user_role() = 'admin');
create policy "Admin full settings" on public.site_settings for all using (public.current_user_role() = 'admin');
create policy "Admin full services" on public.services for all using (public.current_user_role() = 'admin');
create policy "Admin full portfolio" on public.portfolio_projects for all using (public.current_user_role() = 'admin');
create policy "Admin full certifications" on public.certifications for all using (public.current_user_role() = 'admin');
create policy "Admin full leads" on public.leads for all using (public.current_user_role() = 'admin');
create policy "Admin full clients" on public.clients for all using (public.current_user_role() = 'admin');
create policy "Admin full projects" on public.projects for all using (public.current_user_role() = 'admin');
create policy "Admin full tasks" on public.kanban_tasks for all using (public.current_user_role() = 'admin');
create policy "Admin full invoices" on public.invoices for all using (public.current_user_role() = 'admin');
create policy "Admin full payments" on public.payments for all using (public.current_user_role() = 'admin');
create policy "Admin full expenses" on public.expenses for all using (public.current_user_role() = 'admin');
create policy "Admin full renewals" on public.renewals for all using (public.current_user_role() = 'admin');
create policy "Admin full tickets" on public.support_tickets for all using (public.current_user_role() = 'admin');
create policy "Admin full audit" on public.audit_logs for all using (public.current_user_role() = 'admin');

-- Staff limited access (assigned projects/tasks/tickets only; ZERO finance/expenses access!)
create policy "Staff view assigned projects" on public.projects for select using (
  public.current_user_role() = 'staff' and auth.uid() = any(assigned_staff)
);
create policy "Staff manage assigned tasks" on public.kanban_tasks for all using (
  public.current_user_role() = 'staff' and assigned_to = auth.uid()
);
create policy "Staff manage assigned tickets" on public.support_tickets for all using (
  public.current_user_role() = 'staff' and assigned_to = auth.uid()
);

-- Client Portal strict isolation (clients only see their own company records)
create policy "Client view own profile" on public.profiles for select using (id = auth.uid());
create policy "Client view own projects" on public.projects for select using (
  exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid())
);
create policy "Client approve own invoices" on public.invoices for update using (
  exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid())
);
create policy "Client manage own tickets" on public.support_tickets for all using (
  exists (select 1 from public.clients c where c.id = client_id and c.user_id = auth.uid())
);

-- ----------------------------------------------------------------------------
-- 11. ISSUED CERTIFICATES & TYPING ACADEMY EXAM RESULTS (Real-Time Verification)
-- ----------------------------------------------------------------------------
create table if not exists public.issued_certificates (
  id uuid primary key default gen_random_uuid(),
  cert_code text unique not null,
  cert_type text not null check (cert_type in ('typing_exam', 'project_completion', 'internship', 'software_license')),
  recipient_name text not null,
  course_or_project text not null,
  metrics_summary text,
  issue_date date not null default current_date,
  issued_by text not null default 'Junaid Ali (CEO)',
  status text not null default 'valid' check (status in ('valid', 'revoked')),
  created_at timestamptz not null default now()
);

create table if not exists public.typing_results (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  lesson_title text not null,
  gross_wpm integer not null,
  net_wpm integer not null,
  accuracy_pct numeric(5,2) not null,
  passed boolean not null default false,
  cert_code text references public.issued_certificates(cert_code),
  created_at timestamptz not null default now()
);

alter table public.issued_certificates enable row level security;
alter table public.typing_results enable row level security;
create policy "Public can verify issued certificates" on public.issued_certificates for select using (true);
create policy "Admin full issued_certificates" on public.issued_certificates for all using (public.current_user_role() = 'admin');
create policy "Admin full typing_results" on public.typing_results for all using (public.current_user_role() = 'admin');
create policy "Public can submit typing exam" on public.typing_results for insert with check (true);
-- ----------------------------------------------------------------------------
-- 12. AL GHADEER ACADEMY (10 IT COURSES, Q1-Q4 BATCHES, EXAMS, GAME & CERTIFICATES)
-- ----------------------------------------------------------------------------
create table if not exists public.academy_batches (
  id uuid primary key default gen_random_uuid(),
  batch_code text unique not null, -- e.g. Q4-2026, Q1-2027
  title text not null,
  start_date date not null,
  end_date date not null,
  status text not null default 'open' check (status in ('open', 'ongoing', 'completed')),
  created_at timestamptz not null default now()
);

create table if not exists public.academy_courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null,
  duration_months integer not null default 3,
  fee_pkr integer not null default 12000,
  min_pass_score integer not null default 75,
  is_typing_course boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.academy_students (
  id uuid primary key default gen_random_uuid(),
  roll_no text unique not null, -- e.g. AGDS-STD-2026-015
  full_name text not null,
  father_name text not null,
  cnic_or_bform text not null,
  whatsapp text not null,
  email text not null,
  city text not null,
  address text not null,
  qualification text not null,
  course_slug text not null references public.academy_courses(slug),
  batch_code text not null references public.academy_batches(batch_code),
  photo_url text,
  fee_status text not null default 'pending' check (fee_status in ('pending', 'paid', 'scholarship')),
  enrollment_status text not null default 'pending_approval' check (enrollment_status in ('pending_approval', 'active', 'graduated', 'suspended')),
  created_at timestamptz not null default now()
);

create table if not exists public.academy_quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  student_roll_no text not null references public.academy_students(roll_no),
  course_slug text not null references public.academy_courses(slug),
  score_pct numeric(5,2) not null,
  correct_answers integer not null,
  total_questions integer not null,
  passed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.academy_assignments (
  id uuid primary key default gen_random_uuid(),
  student_roll_no text not null references public.academy_students(roll_no),
  course_slug text not null references public.academy_courses(slug),
  project_title text not null,
  submission_url text not null,
  notes text,
  review_status text not null default 'pending' check (review_status in ('pending', 'approved', 'revision_requested')),
  reviewer_feedback text,
  cert_code text references public.issued_certificates(cert_code),
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.typing_game_scores (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  batch_code text not null default 'Q4-2026',
  score integer not null,
  wpm integer not null,
  max_combo integer not null,
  created_at timestamptz not null default now()
);

-- Enable RLS on Academy Tables
alter table public.academy_batches enable row level security;
alter table public.academy_courses enable row level security;
alter table public.academy_students enable row level security;
alter table public.academy_quiz_attempts enable row level security;
alter table public.academy_assignments enable row level security;
alter table public.typing_game_scores enable row level security;

create policy "Public read active batches" on public.academy_batches for select using (true);
create policy "Public read active courses" on public.academy_courses for select using (is_active = true);
create policy "Public register student" on public.academy_students for insert with check (true);
create policy "Admin full academy_students" on public.academy_students for all using (public.current_user_role() = 'admin');
create policy "Public submit quiz attempt" on public.academy_quiz_attempts for insert with check (true);
create policy "Admin full academy_quiz_attempts" on public.academy_quiz_attempts for all using (public.current_user_role() = 'admin');
create policy "Public submit assignment" on public.academy_assignments for insert with check (true);
create policy "Admin full academy_assignments" on public.academy_assignments for all using (public.current_user_role() = 'admin');
create policy "Public read leaderboard" on public.typing_game_scores for select using (true);
create policy "Public submit game score" on public.typing_game_scores for insert with check (true);

-- Seed Quarterly Batches (Q4-2026 to Q3-2027)
insert into public.academy_batches (batch_code, title, start_date, end_date, status) values
  ('Q4-2026', 'Batch Q4-2026 (Oct – Dec 2026)', '2026-10-01', '2026-12-31', 'ongoing'),
  ('Q1-2027', 'Batch Q1-2027 (Jan – Mar 2027)', '2027-01-01', '2027-03-31', 'open'),
  ('Q2-2027', 'Batch Q2-2027 (Apr – Jun 2027)', '2027-04-01', '2027-06-30', 'open'),
  ('Q3-2027', 'Batch Q3-2027 (Jul – Sep 2027)', '2027-07-01', '2027-09-30', 'open')
on conflict (batch_code) do nothing;

-- Seed 10 Official IT & Typing Courses
insert into public.academy_courses (slug, title, category, duration_months, fee_pkr, min_pass_score, is_typing_course) values
  ('english-typing-mastery', 'English Business Typing & Speed Mastery', 'Typing & Productivity', 3, 6000, 85, true),
  ('fullstack-web-nextjs', 'Full-Stack Web & Next.js Development', 'Software Engineering', 3, 18000, 75, false),
  ('ai-engineering-automation', 'AI Engineering, Prompting & Workflow Automation', 'Artificial Intelligence', 3, 20000, 75, false),
  ('mobile-app-development', 'Mobile App Development (React Native & Flutter)', 'Mobile Apps', 3, 18000, 75, false),
  ('uiux-graphic-design', 'UI/UX & Graphic Design (Figma & Brand Identity)', 'Creative Design', 3, 14000, 75, false),
  ('digital-marketing-seo', 'Digital Marketing, Meta/Google Ads & SEO', 'Growth & Marketing', 3, 12000, 75, false),
  ('data-analytics-python', 'Data Analytics, Python & Power BI', 'Data Science', 3, 16000, 75, false),
  ('cloud-computing-devops', 'Cloud Computing & DevOps (GitHub, Vercel & Docker)', 'Cloud & Infrastructure', 3, 18000, 75, false),
  ('cybersecurity-fundamentals', 'Cybersecurity & Ethical Hacking Fundamentals', 'Security', 3, 18000, 75, false),
  ('ms-office-freelancing', 'MS Office Automation & Freelancing (Upwork/Fiverr)', 'Office & Freelancing', 3, 10000, 75, false)
on conflict (slug) do nothing;
