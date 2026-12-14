-- Autorisations explicites (les nouveaux projets Supabase n'ouvrent aucune table par défaut).
-- Les règles fines (qui voit quoi) restent celles des « policies » de 20261212120000_stock.sql.

-- Site public : lecture du stock uniquement
grant select on public.articles to anon;

-- Bureau connecté (page de gestion)
grant select, insert, update, delete on public.articles to authenticated;
grant select, insert on public.mouvements to authenticated;
grant usage on sequence public.mouvements_id_seq to authenticated;
grant select, insert, update, delete on public.sumup_inconnus to authenticated;
grant select, insert, update, delete on public.alias to authenticated;
grant select on public.sumup_ventes to authenticated;
grant select on public.sync_etat to authenticated;

-- Programme de synchronisation SumUp (clé de service, côté serveur uniquement)
grant all on public.articles, public.mouvements, public.sumup_inconnus, public.alias, public.sumup_ventes, public.sync_etat to service_role;
grant usage on sequence public.mouvements_id_seq to service_role;
