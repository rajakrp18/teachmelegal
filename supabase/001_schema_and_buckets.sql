-- TeachMeLegal — Complete Supabase PostgreSQL Schema, RLS Lockdown & Storage Buckets
-- Run this script once in your Supabase Dashboard -> SQL Editor on a fresh project.

-- ============================================================================
-- 1. TABLES & INDEXES
-- ============================================================================

create table if not exists public.books (
  id text primary key,
  title text not null,
  category text not null default 'Exam Materials',
  original_price text not null default '₹299.00',
  sale_price text not null default '₹99.00',
  numeric_price numeric(10, 2) not null default 99.00,
  badge text not null default 'Sale!',
  image text not null default '',
  author text not null default 'Adv. Prashant Jha',
  icon text not null default '📘',
  edition text not null default '',
  drive_url text not null default '',
  pdf_url text not null default '',
  date text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists books_active_created_idx on public.books (active, created_at desc);

create table if not exists public.courses (
  id text primary key,
  title text not null,
  category text not null default 'Course',
  image text not null default '',
  price text not null default '₹499',
  numeric_price numeric(10, 2) not null default 499.00,
  rating text not null default '4.8',
  students text not null default '100+',
  description text not null default '',
  drive_url text not null default '',
  pdf_url text not null default '',
  date text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists courses_active_created_idx on public.courses (active, created_at desc);

create table if not exists public.blogs (
  id text primary key,
  slug text not null unique,
  category text not null default 'Legal Brief',
  category_color text not null default 'gold',
  title text not null,
  author text not null default 'Adv. Prashant Jha',
  date text not null default '',
  read_time text not null default '5 min read',
  comments_count integer not null default 0,
  views integer not null default 0,
  published boolean not null default true,
  tags jsonb not null default '[]'::jsonb,
  excerpt text not null default '',
  content text not null default '',
  image text not null default '',
  pdf_url text not null default '',
  drive_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists blogs_published_created_idx on public.blogs (published, created_at desc);

create table if not exists public.blog_comments (
  id text primary key,
  slug text not null,
  post_title text not null default '',
  name text not null,
  initials text not null default 'LS',
  email text not null default '',
  website text not null default '',
  comment text not null,
  date text not null default '',
  status text not null default 'APPROVED' check (status in ('APPROVED', 'HIDDEN')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists blog_comments_slug_status_created_idx on public.blog_comments (slug, status, created_at desc);
create index if not exists blog_comments_created_idx on public.blog_comments (created_at desc);

create table if not exists public.testimonials (
  id text primary key,
  name text not null,
  initials text not null default 'LS',
  gradient text not null default 'linear-gradient(135deg, #1e3a8a, #2563eb)',
  role text not null default 'Law Scholar',
  content text not null,
  rating integer not null default 5 check (rating >= 1 and rating <= 5),
  course text not null default 'TeachMeLegal Student',
  source text not null default 'Student Feedback',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists testimonials_created_idx on public.testimonials (created_at desc);

create table if not exists public.book_reviews (
  id text primary key,
  book_id text not null,
  user_name text not null default 'Verified Student',
  rating integer not null default 5 check (rating >= 1 and rating <= 5),
  comment text not null,
  created_at timestamptz not null default now()
);
create index if not exists book_reviews_book_id_created_idx on public.book_reviews (book_id, created_at desc);

create table if not exists public.users (
  id text primary key,
  name text not null,
  email text not null,
  phone text not null default '',
  profession text not null default 'Law Student',
  target_exam text not null default 'Judicial Services Examination',
  university text not null default '',
  year_of_study text not null default 'Final Year',
  state text not null default 'Delhi NCR',
  bio text not null default '',
  member_since text not null default '',
  role text not null default 'ENROLLED SCHOLAR',
  password_hash text,
  google_id text not null default '',
  avatar text not null default '',
  auth_provider text not null default 'email',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists users_email_lower_uidx on public.users (lower(email));
create index if not exists users_google_id_idx on public.users (google_id) where google_id <> '';

create table if not exists public.orders (
  id text primary key,
  user_id text not null references public.users(id) on delete cascade,
  user_email text not null,
  order_date text not null,
  items_summary text not null default '',
  items jsonb not null default '[]'::jsonb,
  amount_display text not null default '₹0.00',
  amount_paise bigint not null default 0,
  status text not null default 'COMPLETED',
  razorpay_order_id text not null default '',
  razorpay_payment_id text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists orders_user_id_created_idx on public.orders (user_id, created_at desc);
create index if not exists orders_user_email_idx on public.orders (lower(user_email));

create table if not exists public.enrollments (
  id text primary key,
  user_id text not null references public.users(id) on delete cascade,
  user_email text not null,
  item_id text not null,
  title text not null,
  category text not null default 'Study Material',
  image text not null default '',
  pdf_url text not null default '/books/sample.pdf',
  drive_url text not null default '',
  enrolled_date text not null,
  created_at timestamptz not null default now(),
  unique (user_id, item_id)
);
create index if not exists enrollments_user_email_idx on public.enrollments (lower(user_email));
create index if not exists enrollments_item_id_idx on public.enrollments (item_id);

create table if not exists public.sessions (
  sid text primary key,
  scope text not null check (scope in ('USER', 'ADMIN')),
  principal_key text not null,
  email text not null default '',
  name text not null default '',
  cred_version text not null default '',
  refresh_token_hash text not null,
  created_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now(),
  expires_at timestamptz not null,
  absolute_expires_at timestamptz not null,
  revoked_at timestamptz,
  revoke_reason text,
  user_agent text not null default '',
  ip text not null default ''
);
create index if not exists sessions_scope_principal_idx on public.sessions (scope, principal_key, revoked_at);
create index if not exists sessions_expires_idx on public.sessions (expires_at);

create table if not exists public.password_resets (
  id text primary key,
  email text not null,
  token_hash text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz
);
create index if not exists password_resets_email_idx on public.password_resets (lower(email), used_at, expires_at);

create table if not exists public.enquiries (
  id text primary key,
  name text not null,
  email text not null,
  phone text not null default '',
  subject text not null default 'General Legal Enquiry',
  message text not null,
  status text not null default 'NEW' check (status in ('NEW', 'IN_PROGRESS', 'RESOLVED')),
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists enquiries_status_created_idx on public.enquiries (status, created_at desc);

create table if not exists public.analytics_events (
  id text primary key,
  path text not null default '/',
  referrer text not null default 'direct',
  visitor_id text not null default 'anon',
  duration_sec integer not null default 0,
  user_agent text not null default 'unknown',
  created_at timestamptz not null default now()
);
create index if not exists analytics_events_created_idx on public.analytics_events (created_at desc);
create index if not exists analytics_events_visitor_path_idx on public.analytics_events (visitor_id, path, created_at desc);

-- ============================================================================
-- 2. ROW LEVEL SECURITY & LEAST-PRIVILEGE DATA API LOCKDOWN
-- ============================================================================

alter table public.books enable row level security;
alter table public.courses enable row level security;
alter table public.blogs enable row level security;
alter table public.blog_comments enable row level security;
alter table public.testimonials enable row level security;
alter table public.book_reviews enable row level security;
alter table public.users enable row level security;
alter table public.orders enable row level security;
alter table public.enrollments enable row level security;
alter table public.sessions enable row level security;
alter table public.password_resets enable row level security;
alter table public.enquiries enable row level security;
alter table public.analytics_events enable row level security;

revoke all on table
  public.books,
  public.courses,
  public.blogs,
  public.blog_comments,
  public.testimonials,
  public.book_reviews,
  public.users,
  public.orders,
  public.enrollments,
  public.sessions,
  public.password_resets,
  public.enquiries,
  public.analytics_events
from anon, authenticated;

grant all on table
  public.books,
  public.courses,
  public.blogs,
  public.blog_comments,
  public.testimonials,
  public.book_reviews,
  public.users,
  public.orders,
  public.enrollments,
  public.sessions,
  public.password_resets,
  public.enquiries,
  public.analytics_events
to service_role;

drop policy if exists "deny_public_api_access" on public.books;
create policy "deny_public_api_access" on public.books for all to anon, authenticated using (false) with check (false);
drop policy if exists "deny_public_api_access" on public.courses;
create policy "deny_public_api_access" on public.courses for all to anon, authenticated using (false) with check (false);
drop policy if exists "deny_public_api_access" on public.blogs;
create policy "deny_public_api_access" on public.blogs for all to anon, authenticated using (false) with check (false);
drop policy if exists "deny_public_api_access" on public.blog_comments;
create policy "deny_public_api_access" on public.blog_comments for all to anon, authenticated using (false) with check (false);
drop policy if exists "deny_public_api_access" on public.testimonials;
create policy "deny_public_api_access" on public.testimonials for all to anon, authenticated using (false) with check (false);
drop policy if exists "deny_public_api_access" on public.book_reviews;
create policy "deny_public_api_access" on public.book_reviews for all to anon, authenticated using (false) with check (false);
drop policy if exists "deny_public_api_access" on public.users;
create policy "deny_public_api_access" on public.users for all to anon, authenticated using (false) with check (false);
drop policy if exists "deny_public_api_access" on public.orders;
create policy "deny_public_api_access" on public.orders for all to anon, authenticated using (false) with check (false);
drop policy if exists "deny_public_api_access" on public.enrollments;
create policy "deny_public_api_access" on public.enrollments for all to anon, authenticated using (false) with check (false);
drop policy if exists "deny_public_api_access" on public.sessions;
create policy "deny_public_api_access" on public.sessions for all to anon, authenticated using (false) with check (false);
drop policy if exists "deny_public_api_access" on public.password_resets;
create policy "deny_public_api_access" on public.password_resets for all to anon, authenticated using (false) with check (false);
drop policy if exists "deny_public_api_access" on public.enquiries;
create policy "deny_public_api_access" on public.enquiries for all to anon, authenticated using (false) with check (false);
drop policy if exists "deny_public_api_access" on public.analytics_events;
create policy "deny_public_api_access" on public.analytics_events for all to anon, authenticated using (false) with check (false);

-- ============================================================================
-- 3. STORAGE BUCKETS (Cover Images + Gated Course/Book PDFs)
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'teachmelegal-media',
  'teachmelegal-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'teachmelegal-documents',
  'teachmelegal-documents',
  false,
  52428800,
  array['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
