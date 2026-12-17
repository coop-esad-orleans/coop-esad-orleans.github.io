-- =========================================================
-- Seuls les membres du bureau (liste d'e-mails ci-dessous) peuvent
-- modifier le stock, même si quelqu'un réussit à se créer un compte.
-- À coller dans Supabase > SQL Editor > Run.
-- Le site public garde la lecture du stock ; la synchro SumUp
-- (fonction serveur) n'est pas concernée.
-- =========================================================
begin;

create table if not exists public.bureau (email text primary key check (email = lower(email)));
alter table public.bureau enable row level security;
revoke all on public.bureau from anon, authenticated;

-- Vrai si la personne connectée est dans la liste du bureau
create or replace function public.est_bureau() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.bureau where email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke execute on function public.est_bureau() from public, anon;
grant execute on function public.est_bureau() to authenticated;

-- Les règles « bureau » : connecté·e ET dans la liste
drop policy if exists "bureau : modifier le stock" on public.articles;
drop policy if exists "bureau : ajouter un article" on public.articles;
drop policy if exists "bureau : supprimer un article" on public.articles;
drop policy if exists "bureau : journal" on public.mouvements;
drop policy if exists "bureau : écrire au journal" on public.mouvements;
drop policy if exists "bureau : inconnus" on public.sumup_inconnus;
drop policy if exists "bureau : alias" on public.alias;
drop policy if exists "bureau : ventes" on public.sumup_ventes;
drop policy if exists "bureau : état synchro" on public.sync_etat;
create policy "bureau : modifier le stock" on public.articles for update to authenticated using (public.est_bureau()) with check (public.est_bureau());
create policy "bureau : ajouter un article" on public.articles for insert to authenticated with check (public.est_bureau());
create policy "bureau : supprimer un article" on public.articles for delete to authenticated using (public.est_bureau());
create policy "bureau : journal" on public.mouvements for select to authenticated using (public.est_bureau());
create policy "bureau : écrire au journal" on public.mouvements for insert to authenticated with check (public.est_bureau());
create policy "bureau : inconnus" on public.sumup_inconnus for all to authenticated using (public.est_bureau()) with check (public.est_bureau());
create policy "bureau : alias" on public.alias for all to authenticated using (public.est_bureau()) with check (public.est_bureau());
create policy "bureau : ventes" on public.sumup_ventes for select to authenticated using (public.est_bureau());
create policy "bureau : état synchro" on public.sync_etat for select to authenticated using (public.est_bureau());

-- Les membres du bureau (en minuscules). Pour ajouter quelqu'un plus tard :
--   insert into public.bureau (email) values ('prenom.nom@exemple.fr');
-- Pour retirer quelqu'un :
--   delete from public.bureau where email = 'prenom.nom@exemple.fr';
insert into public.bureau (email) values
  ('A_REMPLACER@exemple.fr')
on conflict do nothing;

commit;
