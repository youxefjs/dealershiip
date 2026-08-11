-- AUTONUMS SHOWROOM - SUPABASE DATABASE MIGRATION SCRIPT
-- Execute this script in your Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql)

-- 1. CARS TABLE
create table if not exists public.cars (
  id text primary key,
  make text not null,
  model text not null,
  year integer not null,
  price integer not null,
  condition text not null check (condition in ('New', 'Used', 'CPO')),
  body text not null check (body in ('Sedan', 'Coupe', 'SUV', 'Hatchback', 'Wagon')),
  transmission text not null check (transmission in ('Automatic', 'Manual')),
  fuel text not null check (fuel in ('Petrol', 'Electric', 'Hybrid')),
  mileage integer not null default 0,
  seats integer not null default 5,
  power integer not null default 0,
  drivetrain text not null check (drivetrain in ('FWD', 'RWD', 'AWD')),
  image text not null,
  blurb text not null default '',
  created_at timestamptz not null default now()
);

-- 2. BOOKINGS TABLE
create table if not exists public.bookings (
  id text primary key default ('bk-' || extract(epoch from now())::bigint || '-' || substr(md5(random()::text), 1, 6)),
  type text not null check (type in ('test-drive', 'visit')),
  car_id text references public.cars(id) on delete set null,
  car_label text not null,
  date date not null,
  time text not null check (time in ('09:30', '11:00', '12:30', '14:00', '15:30', '17:00')),
  name text not null,
  email text not null,
  phone text not null default '',
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

-- Critical Rule: Slot Blocking Index
-- Prevents double-accepting the same (date, time) slot across concurrent staff sessions
create unique index if not exists bookings_one_active_slot
on public.bookings (date, time)
where status = 'accepted';

-- 3. SAVED CARS TABLE (FOR AUTHENTICATED USERS)
create table if not exists public.saved_cars (
  user_id uuid references auth.users(id) on delete cascade,
  car_id text references public.cars(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, car_id)
);

-- 4. STORAGE BUCKET FOR CAR IMAGES
insert into storage.buckets (id, name, public)
values ('car-images', 'car-images', true)
on conflict (id) do nothing;

-- 5. ROW LEVEL SECURITY (RLS) POLICIES
alter table public.cars enable row level security;
alter table public.bookings enable row level security;
alter table public.saved_cars enable row level security;

-- Cars Policies
create policy "Public can view cars"
  on public.cars for select
  using (true);

create policy "Staff can manage cars"
  on public.cars for all
  to authenticated
  using (true)
  with check (true);

-- Bookings Policies
create policy "Anyone can create bookings"
  on public.bookings for insert
  with check (true);

create policy "Public can view accepted slots for availability check"
  on public.bookings for select
  using (true);

create policy "Staff can update bookings"
  on public.bookings for update
  to authenticated
  using (true)
  with check (true);

create policy "Staff can delete bookings"
  on public.bookings for delete
  to authenticated
  using (true);

-- Saved Cars Policies
create policy "Users can manage their own saved cars"
  on public.saved_cars for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Storage bucket RLS policies
create policy "Public Access to Car Images"
  on storage.objects for select
  using (bucket_id = 'car-images');

create policy "Authenticated Users Upload Car Images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'car-images');

-- 6. SEED DATA FOR THE 12 INVENTORY VEHICLES
insert into public.cars (id, make, model, year, price, condition, body, transmission, fuel, mileage, seats, power, drivetrain, image, blurb)
values
  ('porsche-911', 'Porsche', '911 Carrera S', 2024, 128400, 'New', 'Coupe', 'Automatic', 'Petrol', 12, 4, 443, 'RWD', '/cars/porsche-911.png', 'The benchmark sports coupe in GT Silver over black leather. PDK, Sport Chrono and rear-axle steering specified from new.'),
  ('audi-rs6', 'Audi', 'RS6 Avant', 2024, 126900, 'New', 'Wagon', 'Automatic', 'Petrol', 8, 5, 621, 'AWD', '/cars/audi-rs6.png', 'Nardo Grey, 621 hp, and room for the dog. The super-estate that quietly embarrasses supercars.'),
  ('tesla-model-3', 'Tesla', 'Model 3 Long Range', 2025, 44900, 'New', 'Sedan', 'Automatic', 'Electric', 5, 5, 498, 'AWD', '/cars/tesla-model-3.png', 'Dual-motor long range in Pearl White. 341 miles of EPA range and the quietest cabin in the segment.'),
  ('bmw-m4', 'BMW', 'M4 Competition', 2022, 72800, 'Used', 'Coupe', 'Automatic', 'Petrol', 18450, 4, 503, 'RWD', '/cars/bmw-m4.png', 'Portimao Blue over Silverstone leather. One owner, full BMW service history, carbon bucket seats.'),
  ('range-rover', 'Land Rover', 'Range Rover Autobiography', 2024, 108000, 'New', 'SUV', 'Automatic', 'Petrol', 15, 5, 523, 'AWD', '/cars/range-rover.png', 'Champagne silver, executive rear seating, and the most composed ride on sale. The long way home, on purpose.'),
  ('amg-gt', 'Mercedes-AMG', 'GT 63 4MATIC+', 2021, 98400, 'Used', 'Coupe', 'Automatic', 'Petrol', 22900, 4, 577, 'AWD', '/cars/amg-gt.png', 'Graphite grey with a hand-built biturbo V8. Ceramic brakes, Burmester audio, documented AMG service.'),
  ('audi-a4', 'Audi', 'A4 45 TFSI quattro', 2020, 28900, 'Used', 'Sedan', 'Automatic', 'Petrol', 41200, 5, 261, 'AWD', '/cars/audi-a4.png', 'Glacier white, quattro all-wheel drive, virtual cockpit. The sensible choice that never feels like one.'),
  ('golf-gti', 'Volkswagen', 'Golf GTI', 2021, 24500, 'Used', 'Hatchback', 'Manual', 'Petrol', 35600, 5, 241, 'FWD', '/cars/golf-gti.png', 'Kings Red, six-speed manual, tartan seats. The hot hatch formula, uncorrupted after five decades.'),
  ('mini-cooper', 'MINI', 'Cooper S', 2022, 27900, 'CPO', 'Hatchback', 'Manual', 'Petrol', 19800, 4, 189, 'FWD', '/cars/mini-cooper.png', 'British Racing Green with white roof and mirror caps. Certified pre-owned with two years of warranty remaining.'),
  ('mustang-gt', 'Ford', 'Mustang GT Fastback', 2023, 42300, 'CPO', 'Coupe', 'Manual', 'Petrol', 9400, 4, 486, 'RWD', '/cars/mustang-gt.png', 'Antimatter Blue, 5.0 V8, six-speed manual, active exhaust. Certified, inspected, and properly run in.'),
  ('tesla-model-y', 'Tesla', 'Model Y Long Range', 2023, 38900, 'CPO', 'SUV', 'Automatic', 'Electric', 12700, 5, 425, 'AWD', '/cars/tesla-model-y.png', 'Pearl White dual motor with tow package. Certified battery health report included at handover.'),
  ('mazda-3', 'Mazda', 'Mazda3 Hatchback', 2022, 19800, 'Used', 'Hatchback', 'Automatic', 'Petrol', 28750, 5, 191, 'FWD', '/cars/mazda-3.png', 'Soul Red Crystal — the paint that started a thousand configurator sessions. Bose audio, heads-up display.')
on conflict (id) do update set
  make = excluded.make,
  model = excluded.model,
  year = excluded.year,
  price = excluded.price,
  condition = excluded.condition,
  body = excluded.body,
  transmission = excluded.transmission,
  fuel = excluded.fuel,
  mileage = excluded.mileage,
  seats = excluded.seats,
  power = excluded.power,
  drivetrain = excluded.drivetrain,
  image = excluded.image,
  blurb = excluded.blurb;
