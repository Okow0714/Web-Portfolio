-- Migration 015 -- Kana Origins' typing and drawing progress follows the account.
--
-- Run once in the Supabase SQL editor, after 014. Safe to run again.
--
-- Until now the page kept its scores in the browser only (khanjp-origins-typing and
-- khanjp-origins-draw in localStorage). They still live there -- the page works without an
-- account, like every tool on this site -- and origins.js merges them with this row in both
-- directions while someone is signed in.
--
-- One row per account holding two jsonb documents, not a row per character or per round: the page
-- reads and merges the whole of both stores every time, and they are small (at most 36 typing
-- records, ten recent rounds and 182 drawn characters).
--
-- The merge happens in the browser and never subtracts, so that a second device cannot wipe out the
-- first one's work. That is also why a reset cannot simply delete this row: a device still holding
-- its copy would upload it straight back. reset_own_progress() below empties the row and stamps
-- reset_at instead, and a device whose copy was last merged before that stamp drops it.
--
-- Retention: the user's own study history. Deleted with the account (on delete cascade), emptied
-- on demand through reset_own_progress().

create table if not exists public.origins_progress (
    user_id uuid primary key references auth.users on delete cascade,
    -- { xp, xpBy: { <random label per browser>: points }, best: { <set>: { s, k, a } }, hist: [ { s, l, t } ] }
    typing jsonb not null default '{}'::jsonb,
    -- { <character>: [ best score, tries ] }
    drawing jsonb not null default '{}'::jsonb,
    -- set by reset_own_progress(); a device whose copy predates it drops that copy
    reset_at timestamptz,
    updated_at timestamptz not null default now(),
    -- an insert policy proves who you are, not how much you may write
    constraint origins_progress_typing_size check (pg_column_size(typing) < 16384),
    constraint origins_progress_drawing_size check (pg_column_size(drawing) < 16384)
);

alter table public.origins_progress enable row level security;

-- Same shape as the other progress tables: a row is yours or it is not yours.
drop policy if exists "Users manage their own origins progress" on public.origins_progress;
create policy "Users manage their own origins progress"
    on public.origins_progress for all
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

-- Every user table carries migration 014's two-step policy, and this one has to as well, or an
-- account with two-step turned on could read and write it with a password alone. Same expression
-- and same fallback as 014: if public.allowed_aal() is missing or cannot read auth.mfa_factors, no
-- policy is added, which is the state 014 leaves every other table in under that condition.
do $$
declare
    expr constant text := 'array[(select auth.jwt()->>''aal'')] <@ (select public.allowed_aal())';
begin
    drop policy if exists "two-step when enrolled" on public.origins_progress;
    begin
        perform public.allowed_aal();
    exception when undefined_function or insufficient_privilege then
        raise notice 'public.allowed_aal() is not usable (run migration 014 first): origins_progress has no two-step policy.';
        return;
    end;
    execute format('create policy "two-step when enrolled" on public.origins_progress as restrictive to authenticated using (%s) with check (%s)',
        expr, expr);
end $$;

-- ---------------------------------------------------------------------------------------------
-- reset_own_progress() has to learn about the new table. Redefined in full, as 008 and 011 did; the
-- body is 011's plus the last statement, which empties the row and stamps reset_at rather than
-- deleting it (see the top of this file). It inserts the row if there is none, so the stamp exists
-- even when an earlier upload failed.
--
-- Postgres grants EXECUTE to PUBLIC on a newly created function, so the revoke is not optional --
-- see supabase-migration-007-lock-function-grants.sql.
-- ---------------------------------------------------------------------------------------------
create or replace function public.reset_own_progress()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
    if auth.uid() is null then
        raise exception 'reset_own_progress requires an authenticated caller';
    end if;

    delete from public.game_progress       where user_id = auth.uid();
    delete from public.grammar_progress    where user_id = auth.uid();
    delete from public.reading_progress    where user_id = auth.uid();
    delete from public.word_stats          where user_id = auth.uid();
    delete from public.daily_activity      where user_id = auth.uid();
    delete from public.phonetics_progress  where user_id = auth.uid();

    insert into public.origins_progress (user_id, reset_at, updated_at)
    values (auth.uid(), now(), now())
    on conflict (user_id) do update
        set typing = '{}'::jsonb, drawing = '{}'::jsonb, reset_at = now(), updated_at = now();
end;
$$;

revoke execute on function public.reset_own_progress() from public, anon;
grant execute on function public.reset_own_progress() to authenticated;
