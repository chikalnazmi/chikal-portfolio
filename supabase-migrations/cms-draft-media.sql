-- =========================================================================
-- MIGRASI NON-DESTRUKTIF: DRAFT, ATOMIC PUBLISH, BACKUP & MEDIA LIBRARY
-- =========================================================================
-- Catatan Keamanan:
-- 1. Jalankan file ini di Supabase Dashboard -> SQL Editor -> New Query.
-- 2. Migrasi ini TIDAK menghapus atau menimpa data Live (id = 'main').
-- 3. Baris id = 'draft' hanya di-seed dari id = 'main' jika belum ada.
-- =========================================================================

-- 1. Pastikan tabel portfolio_content ada
create table if not exists public.portfolio_content (
  id text primary key default 'main',
  content jsonb not null default '{}'::jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- 2. Non-destruktif: seed baris 'draft' dari 'main' hanya jika 'draft' belum ada
insert into public.portfolio_content (id, content, updated_at)
select 'draft', content, updated_at
from public.portfolio_content
where id = 'main'
on conflict (id) do nothing;

-- 3. Tabel indeks Media Library untuk aset yang diunggah melalui CMS
create table if not exists public.portfolio_media (
  id uuid primary key default gen_random_uuid(),
  url text not null unique,
  storage_path text,
  filename text not null,
  mime_type text,
  size_bytes bigint,
  source text not null default 'upload',
  created_at timestamp with time zone not null default timezone('utc'::text, now())
);

alter table public.portfolio_media enable row level security;

-- 4. Fungsi RPC PostgreSQL Atomik: Publish Draft -> Live + Backup Live Sebelumnya
--    Seluruh langkah berjalan dalam 1 transaksi atomik. Jika gagal, semua di-rollback.
create or replace function public.publish_portfolio_content(
  p_content jsonb,
  p_updated_at timestamp with time zone default timezone('utc'::text, now())
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prev_content jsonb;
  v_prev_updated_at timestamp with time zone;
  v_has_backup boolean := false;
begin
  if p_content is null or p_content = '{}'::jsonb then
    raise exception 'EMPTY_CONTENT_NOT_ALLOWED';
  end if;
  -- Ambil data Live ('main') saat ini dengan row lock untuk konsistensi transaksi
  select content, updated_at
  into v_prev_content, v_prev_updated_at
  from public.portfolio_content
  where id = 'main'
  for update;

  -- Simpan tepat satu tingkat backup ke 'main_backup' hanya jika 'main' sudah ada dan tidak kosong
  if found and v_prev_content is not null and v_prev_content <> '{}'::jsonb then
    insert into public.portfolio_content (id, content, updated_at)
    values ('main_backup', v_prev_content, coalesce(v_prev_updated_at, p_updated_at))
    on conflict (id) do update
      set content = excluded.content,
          updated_at = excluded.updated_at;
    v_has_backup := true;
  end if;

  -- Perbarui baris Live ('main')
  insert into public.portfolio_content (id, content, updated_at)
  values ('main', p_content, p_updated_at)
  on conflict (id) do update
    set content = excluded.content,
        updated_at = excluded.updated_at;

  -- Sinkronkan baris 'draft' dengan konten yang baru dipublikasikan
  insert into public.portfolio_content (id, content, updated_at)
  values ('draft', p_content, p_updated_at)
  on conflict (id) do update
    set content = excluded.content,
        updated_at = excluded.updated_at;

  return jsonb_build_object(
    'success', true,
    'updated_at', p_updated_at,
    'backed_up', v_has_backup
  );
end;
$$;

-- 5. Fungsi RPC PostgreSQL Atomik: Restore 'main_backup' -> 'main' & 'draft'
create or replace function public.restore_portfolio_backup(
  p_updated_at timestamp with time zone default timezone('utc'::text, now())
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_backup_content jsonb;
begin
  select content
  into v_backup_content
  from public.portfolio_content
  where id = 'main_backup'
  for update;

  if not found or v_backup_content is null or v_backup_content = '{}'::jsonb then
    raise exception 'BACKUP_NOT_FOUND';
  end if;

  insert into public.portfolio_content (id, content, updated_at)
  values ('main', v_backup_content, p_updated_at)
  on conflict (id) do update
    set content = excluded.content,
        updated_at = excluded.updated_at;

  insert into public.portfolio_content (id, content, updated_at)
  values ('draft', v_backup_content, p_updated_at)
  on conflict (id) do update
    set content = excluded.content,
        updated_at = excluded.updated_at;

  return v_backup_content;
end;
$$;

-- 6. Fungsi RPC PostgreSQL Atomik: Discard Draft (salin 'main' -> 'draft')
create or replace function public.discard_portfolio_draft(
  p_updated_at timestamp with time zone default timezone('utc'::text, now())
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_live_content jsonb;
begin
  select content
  into v_live_content
  from public.portfolio_content
  where id = 'main'
  for update;

  if not found or v_live_content is null then
    raise exception 'MAIN_NOT_FOUND';
  end if;

  insert into public.portfolio_content (id, content, updated_at)
  values ('draft', v_live_content, p_updated_at)
  on conflict (id) do update
    set content = excluded.content,
        updated_at = excluded.updated_at;

  return v_live_content;
end;
$$;

-- 7. Batasi eksekusi fungsi RPC hanya untuk server-side service_role
revoke all on function public.publish_portfolio_content(jsonb, timestamp with time zone) from public, anon, authenticated;
revoke all on function public.restore_portfolio_backup(timestamp with time zone) from public, anon, authenticated;
revoke all on function public.discard_portfolio_draft(timestamp with time zone) from public, anon, authenticated;

grant execute on function public.publish_portfolio_content(jsonb, timestamp with time zone) to service_role;
grant execute on function public.restore_portfolio_backup(timestamp with time zone) to service_role;
grant execute on function public.discard_portfolio_draft(timestamp with time zone) to service_role;
