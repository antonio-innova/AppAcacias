-- Enable necessary extensions
create extension if not exists "pgcrypto";

-- ENUMS
create type user_role as enum ('admin', 'profesor', 'representante', 'estudiante', 'nuevo_alumno');
create type inscripcion_status as enum ('pendiente', 'aprobada', 'rechazada');
create type pago_status as enum ('pendiente', 'verificado', 'rechazado');
create type pedido_status as enum ('carrito', 'pendiente', 'preparando', 'listo', 'entregado', 'cancelado');

-- PROFILES (Extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  full_name text,
  role user_role default 'nuevo_alumno'::user_role,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ALUMNOS
create table public.alumnos (
  id uuid default gen_random_uuid() primary key,
  profile_id uuid references public.profiles(id) on delete cascade, -- Link to parent/student user
  nombres text not null,
  apellidos text not null,
  fecha_nacimiento date,
  grado_actual text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- INSCRIPCIONES (Wizard Data)
create table public.inscripciones (
  id uuid default gen_random_uuid() primary key,
  alumno_id uuid references public.alumnos(id) on delete cascade,
  anio_escolar text not null,
  datos_personales jsonb, -- Store wizard step 1 data
  datos_academicos jsonb, -- Store wizard step 2 data
  status inscripcion_status default 'pendiente'::inscripcion_status,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- DOCUMENTOS
create table public.documentos (
  id uuid default gen_random_uuid() primary key,
  owner_id uuid references public.profiles(id),
  inscripcion_id uuid references public.inscripciones(id),
  nombre_archivo text not null,
  ruta_storage text not null,
  tipo_mime text,
  tamano_bytes bigint,
  created_at timestamptz default now()
);

-- PAGOS / COBRANZA
create table public.pagos (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id),
  monto numeric(10, 2) not null,
  moneda text default 'USD',
  metodo_pago text, -- 'transferencia', 'pago_movil', etc.
  referencia text,
  comprobante_url text,
  status pago_status default 'pendiente'::pago_status,
  concepto text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- CAFETIN: ITEMS
create table public.cafetin_items (
  id uuid default gen_random_uuid() primary key,
  nombre text not null,
  descripcion text,
  precio numeric(10, 2) not null,
  imagen_url text,
  disponible boolean default true,
  created_at timestamptz default now()
);

-- CAFETIN: PEDIDOS
create table public.cafetin_pedidos (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id),
  items jsonb not null, -- Array of {item_id, quantity, price}
  total numeric(10, 2) not null,
  status pedido_status default 'carrito'::pedido_status,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- SOCIAL: PUBLICACIONES
create table public.publicaciones (
  id uuid default gen_random_uuid() primary key,
  author_id uuid references public.profiles(id),
  content text,
  media_urls text[],
  likes_count int default 0,
  created_at timestamptz default now()
);

-- SOCIAL: CHAT MESSAGES
create table public.chat_messages (
  id uuid default gen_random_uuid() primary key,
  sender_id uuid references public.profiles(id),
  room_id text default 'general', -- Can be expanded for private chats
  content text not null,
  created_at timestamptz default now()
);

-- RLS POLICIES
alter table public.profiles enable row level security;
alter table public.alumnos enable row level security;
alter table public.inscripciones enable row level security;
alter table public.documentos enable row level security;
alter table public.pagos enable row level security;
alter table public.cafetin_items enable row level security;
alter table public.cafetin_pedidos enable row level security;
alter table public.publicaciones enable row level security;
alter table public.chat_messages enable row level security;

-- Profiles: Users can view their own profile. Admins can view all.
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Admins can view all profiles" on public.profiles
  for select using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- Alumnos: Parents/Students view their own. Admins/Professors view all.
create policy "View own alumnos" on public.alumnos
  for select using (profile_id = auth.uid());
create policy "Staff view all alumnos" on public.alumnos
  for select using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'profesor')));
create policy "Create alumnos" on public.alumnos
  for insert with check (auth.uid() = profile_id);

-- Inscripciones: Similar to Alumnos
create policy "View own inscripciones" on public.inscripciones
  for select using (created_by = auth.uid());
create policy "Staff view all inscripciones" on public.inscripciones
  for select using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'profesor')));
create policy "Create inscripciones" on public.inscripciones
  for insert with check (auth.uid() = created_by);

-- Documentos: Owners can view/create. Staff can view.
create policy "View own documents" on public.documentos
  for select using (owner_id = auth.uid());
create policy "Staff view documents" on public.documentos
  for select using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'profesor')));
create policy "Upload own documents" on public.documentos
  for insert with check (auth.uid() = owner_id);

-- Pagos: Users view own. Admins view all.
create policy "View own pagos" on public.pagos
  for select using (user_id = auth.uid());
create policy "Admins view all pagos" on public.pagos
  for select using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
create policy "Create own pagos" on public.pagos
  for insert with check (auth.uid() = user_id);

-- Cafetin: Everyone can view items.
create policy "View cafetin items" on public.cafetin_items
  for select using (true);
-- Only admins manage items
create policy "Manage cafetin items" on public.cafetin_items
  for all using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- Cafetin Pedidos: Users view own. Staff view all.
create policy "View own orders" on public.cafetin_pedidos
  for select using (user_id = auth.uid());
create policy "Staff view orders" on public.cafetin_pedidos
  for select using (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'profesor')));
create policy "Create own orders" on public.cafetin_pedidos
  for insert with check (auth.uid() = user_id);

-- Publicaciones: Everyone can view. Only staff/admins create (for now).
create policy "View posts" on public.publicaciones
  for select using (true);
create policy "Create posts" on public.publicaciones
  for insert with check (exists (select 1 from public.profiles where id = auth.uid() and role in ('admin', 'profesor')));

-- Chat: Authenticated users can view and create.
create policy "View chat" on public.chat_messages
  for select using (auth.role() = 'authenticated');
create policy "Send chat" on public.chat_messages
  for insert with check (auth.uid() = sender_id);

-- FUNCTIONS & TRIGGERS

-- Handle new user signup -> Create Profile
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', 'nuevo_alumno');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
