-- Migration 016 -- the Dokkai Reader's three stages.
--
-- Run once in the Supabase SQL editor, after 015. Safe to run again.
--
-- The Reader had two tracks (foundation, advanced) and now has three stages: n5n4 (Basic, N5–N4),
-- n3n2 (Intermediate, N3–N2) and n1 (Advanced, N1), 12 levels of 3 texts each, 108 texts in all
-- (reading-texts.js). reading_progress.track holds the stage id, so the check on it has to allow
-- the new ids; until this runs, a signed-in reader's finished texts are not saved.
--
-- The stages start fresh (the owner's choice, 2026-12-26): the old rows are deleted, since none
-- of their (track, text_id) pairs exists any more and they would still count towards the score,
-- which divides the number of rows by the 108 texts.

alter table public.reading_progress drop constraint if exists reading_progress_track_check;

delete from public.reading_progress where track not in ('n5n4', 'n3n2', 'n1');

alter table public.reading_progress
    add constraint reading_progress_track_check check (track in ('n5n4', 'n3n2', 'n1'));
