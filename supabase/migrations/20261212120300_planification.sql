-- Lance la synchronisation SumUp chaque minute.
-- L'adresse du projet et la clé publique (anon) sont rangées dans le coffre-fort de Supabase (Vault).
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'sync-sumup-chaque-minute',
  '* * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'url_projet') || '/functions/v1/sync-sumup',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cle_anon')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 50000
  );
  $$
);

-- Ménage : on garde 60 jours de ventes traitées et l'historique des appels réseau reste léger
select cron.schedule('menage-ventes', '17 3 * * *', $$ delete from public.sumup_ventes where traite < now() - interval '60 days' $$);
