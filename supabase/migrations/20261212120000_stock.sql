-- =========================================================
-- STOCK DE LA COOP
-- Une ligne par bouton de la caisse SumUp (« articles »).
-- Le site additionne ces lignes pour chaque fiche et variante.
-- quantite NULL = pas encore compté (le site affiche alors « En stock »).
-- =========================================================

create table public.articles (
  nom_caisse  text primary key,                 -- nom exact du bouton sur la caisse SumUp
  ordre       integer not null,                 -- ordre des écrans de caisse
  ecran       text not null,                    -- écran de la caisse (Crayon Feutre, Papeterie…)
  nom_detaille text not null,                   -- nom complet affiché dans la page de gestion
  produit_id  text,                             -- fiche du site (produits.js), NULL = pas en ligne
  variantes   text[] not null default '{}',     -- variante(s) de la fiche concernées ({} = toute la fiche)
  quantite    integer check (quantite is null or quantite >= 0),
  seuil       integer not null default 3 check (seuil >= 0),  -- « Plus que N » à partir de ce seuil
  maj         timestamptz not null default now()
);

-- Journal de tous les mouvements (ventes SumUp, remboursements, corrections à la main)
create table public.mouvements (
  id          bigserial primary key,
  nom_caisse  text not null references public.articles(nom_caisse) on update cascade on delete cascade,
  delta       integer not null,
  source      text not null check (source in ('sumup', 'remboursement', 'gestion', 'inventaire')),
  reference   text,
  quand       timestamptz not null default now(),
  auteur      uuid default auth.uid()
);
create index on public.mouvements (quand desc);

-- Noms vus dans SumUp qui ne correspondent à aucun bouton connu (à relier dans la page de gestion)
create table public.sumup_inconnus (
  nom_sumup        text primary key,
  quantite_vendue  integer not null default 0,
  derniere_vente   timestamptz
);

-- Autres noms SumUp pour un même article (si un bouton est renommé sur la caisse)
create table public.alias (
  nom_sumup   text primary key,
  nom_caisse  text not null references public.articles(nom_caisse) on update cascade on delete cascade
);

-- Ventes SumUp déjà traitées (évite de compter deux fois ; gère les remboursements)
create table public.sumup_ventes (
  transaction_id text primary key,
  statut         text not null,
  lignes         jsonb not null default '[]',
  traite         timestamptz not null default now()
);

-- État de la synchronisation (dernière lecture, dernière erreur)
create table public.sync_etat (
  cle    text primary key,
  valeur text,
  maj    timestamptz not null default now()
);
insert into public.sync_etat (cle, valeur) values
  ('derniere_lecture', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')),
  ('derniere_erreur', null);

-- ---------- Droits ----------
alter table public.articles       enable row level security;
alter table public.mouvements     enable row level security;
alter table public.sumup_inconnus enable row level security;
alter table public.alias          enable row level security;
alter table public.sumup_ventes   enable row level security;
alter table public.sync_etat      enable row level security;

-- Tout le monde (le site public) peut LIRE le stock
create policy "lecture publique du stock" on public.articles for select to anon, authenticated using (true);
-- Seules les personnes connectées (le bureau) peuvent le modifier
create policy "bureau : modifier le stock" on public.articles for update to authenticated using (true) with check (true);
create policy "bureau : ajouter un article" on public.articles for insert to authenticated with check (true);
create policy "bureau : supprimer un article" on public.articles for delete to authenticated using (true);
create policy "bureau : journal" on public.mouvements for select to authenticated using (true);
create policy "bureau : écrire au journal" on public.mouvements for insert to authenticated with check (true);
create policy "bureau : inconnus" on public.sumup_inconnus for all to authenticated using (true) with check (true);
create policy "bureau : alias" on public.alias for all to authenticated using (true) with check (true);
create policy "bureau : ventes" on public.sumup_ventes for select to authenticated using (true);
create policy "bureau : état synchro" on public.sync_etat for select to authenticated using (true);

-- ---------- Ajuster un stock (page de gestion) : met à jour + note au journal ----------
create or replace function public.ajuster_stock(p_nom text, p_delta integer, p_source text default 'gestion')
returns integer language plpgsql security invoker as $$
declare q integer;
begin
  update public.articles
     set quantite = greatest(coalesce(quantite, 0) + p_delta, 0), maj = now()
   where nom_caisse = p_nom
  returning quantite into q;
  insert into public.mouvements (nom_caisse, delta, source) values (p_nom, p_delta, p_source);
  return q;
end $$;

create or replace function public.fixer_stock(p_nom text, p_quantite integer)
returns integer language plpgsql security invoker as $$
declare avant integer;
begin
  select quantite into avant from public.articles where nom_caisse = p_nom;
  update public.articles set quantite = greatest(p_quantite, 0), maj = now() where nom_caisse = p_nom;
  insert into public.mouvements (nom_caisse, delta, source, reference)
  values (p_nom, greatest(p_quantite, 0) - coalesce(avant, 0), 'inventaire', 'avant : ' || coalesce(avant::text, 'non compté'));
  return p_quantite;
end $$;

grant execute on function public.ajuster_stock(text, integer, text) to authenticated;
grant execute on function public.fixer_stock(text, integer) to authenticated;
revoke execute on function public.ajuster_stock(text, integer, text) from anon, public;
revoke execute on function public.fixer_stock(text, integer) from anon, public;

-- ---------- Temps réel : le site et la page de gestion sont prévenus à chaque changement ----------
alter publication supabase_realtime add table public.articles;
alter publication supabase_realtime add table public.sumup_inconnus;
