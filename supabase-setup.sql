-- AUTONUMS · Supabase setup — run once in the SQL editor
-- https://supabase.com/dashboard/project/YOUR-PROJECT-REF/sql

-- ============ TABLES ============
create table if not exists cars (
  id            uuid primary key default gen_random_uuid(),
  make          text not null check (char_length(make) <= 40),
  model         text not null check (char_length(model) <= 60),
  year          int  not null check (year between 1990 and 2030),
  price         int  not null check (price > 0),
  condition     text not null check (condition in ('New','Used','CPO')),
  body          text not null check (body in ('Sedan','Coupe','SUV','Hatchback','Wagon')),
  transmission  text not null check (transmission in ('Automatic','Manual')),
  fuel          text not null check (fuel in ('Petrol','Electric','Hybrid')),
  mileage       int  not null default 0 check (mileage >= 0),
  seats         int  not null check (seats between 1 and 9),
  power         int  not null check (power > 0),
  drivetrain    text not null check (drivetrain in ('RWD','AWD','FWD')),
  image         text not null default '',
  blurb         text not null default '' check (char_length(blurb) <= 300),
  created_at    timestamptz not null default now()
);

create table if not exists bookings (
  id          uuid primary key default gen_random_uuid(),
  type        text not null check (type in ('test-drive','visit')),
  car_id      text,
  car_label   text not null default '' check (char_length(car_label) <= 120),
  date        date not null,
  time        text not null check (time in ('09:30','11:00','12:30','14:00','15:30','17:00')),
  name        text not null check (char_length(name) between 2 and 80),
  email       text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 120),
  phone       text not null default '' check (char_length(phone) <= 40),
  status      text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at  timestamptz not null default now()
);

-- One accepted booking per slot — blocks double-booking even with concurrent staff
create unique index if not exists bookings_one_active_slot
  on bookings (date, time) where status = 'accepted';

-- Basic brute-force brake: max 5 pending requests per email per day
create or replace function bookings_rate_limit() returns trigger as $$
begin
  if (select count(*) from bookings
      where email = new.email and created_at > now() - interval '1 day') >= 5 then
    raise exception 'Too many booking requests — please call the showroom.';
  end if;
  return new;
end $$ language plpgsql security definer;

drop trigger if exists trg_bookings_rate_limit on bookings;
create trigger trg_bookings_rate_limit before insert on bookings
  for each row execute function bookings_rate_limit();

-- ============ ROW LEVEL SECURITY (least privilege) ============
alter table cars enable row level security;
alter table bookings enable row level security;

-- cars: world-readable, staff-only writes (staff = authenticated users)
drop policy if exists cars_read on cars;
create policy cars_read on cars for select using (true);
drop policy if exists cars_write on cars;
create policy cars_write on cars for all to authenticated using (true) with check (true);

-- bookings: anyone may REQUEST (insert), only staff may read/update
drop policy if exists bookings_insert on bookings;
create policy bookings_insert on bookings for insert with check (true);
drop policy if exists bookings_read on bookings;
create policy bookings_read on bookings for select to authenticated using (true);
drop policy if exists bookings_update on bookings;
create policy bookings_update on bookings for update to authenticated using (true) with check (true);

-- NOTE: until staff auth exists, temporarily allow anon read/update so the
-- dashboard works. REMOVE these two once you add Supabase Auth:
drop policy if exists bookings_read_temp on bookings;
create policy bookings_read_temp on bookings for select using (true);
drop policy if exists bookings_update_temp on bookings;
create policy bookings_update_temp on bookings for update using (true) with check (true);

-- ============ SEED (optional): the 12 showroom cars live in src/data/cars.ts ============
-- Import them via the dashboard's add-listing, or ask me to generate INSERTs.

-- ============ SECURITY NOTES (checklist you sent) ============
-- • Encryption: TLS in transit + AES-256 at rest are on by default (Supabase platform).
-- • SQL injection: app uses the typed client only (parameterized) — no raw SQL from the browser.
-- • Passwords/sessions/MFA/short tokens: handled by Supabase Auth when you enable it
--   (bcrypt hashing, JWT sessions, MFA TOTP in project Auth settings).
-- • XSS: React escapes all rendered values; inputs are trimmed/length-capped client + CHECK constraints.
-- • CORS: locked to your domains in Dashboard → Settings → API.
-- • Rate limiting: trigger above + Supabase edge rate limits.
-- • Secrets: anon key only in .env (git-ignored); service-role key never ships to the browser.
-- • Debug/logging: Vite debug off in production builds; audit via Dashboard → Logs.

-- ============ ROLES & PERMISSIONS ============
create table if not exists user_roles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'staff' check (role in ('admin', 'staff')),
  can_add_listings boolean not null default false,
  can_manage_bookings boolean not null default false,
  created_at timestamptz not null default now()
);

alter table user_roles enable row level security;

-- Only admins can read all roles, but users can read their own role.
drop policy if exists user_roles_read on user_roles;
create policy user_roles_read on user_roles for select using (
  auth.uid() = id or exists (select 1 from user_roles where id = auth.uid() and role = 'admin')
);

drop policy if exists user_roles_write on user_roles;
create policy user_roles_write on user_roles for all using (
  exists (select 1 from user_roles where id = auth.uid() and role = 'admin')
) with check (
  exists (select 1 from user_roles where id = auth.uid() and role = 'admin')
);

-- Trigger to auto-create user_roles on signup
create or replace function public.handle_new_user()
returns trigger as $$
declare
  is_admin boolean;
begin
  is_admin := new.email = 'youcefkamel229@gmail.com';
  insert into public.user_roles (id, email, role, can_add_listings, can_manage_bookings)
  values (
    new.id,
    new.email,
    case when is_admin then 'admin' else 'staff' end,
    is_admin,
    is_admin
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
