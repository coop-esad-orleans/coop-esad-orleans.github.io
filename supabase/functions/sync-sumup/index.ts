// =========================================================
// Synchronisation SumUp → stock de la COOP
// Lancée chaque minute (tâche planifiée dans Supabase).
// 1. lit les ventes SumUp modifiées depuis la dernière lecture (nouvelles ventes ET remboursements) ;
// 2. pour chaque vente réussie pas encore comptée : retire les quantités vendues du stock ;
// 3. pour chaque vente remboursée déjà comptée : remet les quantités en stock ;
// 4. les noms d'articles inconnus sont notés dans « sumup_inconnus » (à relier dans la page de gestion).
// La clé SumUp (SUMUP_API_KEY) reste secrète, dans les réglages de Supabase : elle n'est jamais dans le site.
// =========================================================
import { createClient } from "npm:@supabase/supabase-js@2";

const SUMUP = "https://api.sumup.com";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

// Compare les noms sans accents, majuscules, espaces ni ponctuation
const cle = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

// Clé SumUp : réglage SUMUP_API_KEY (ou « Stock site COOP », nom utilisé lors de l'installation du 14/12/2026)
const CLE_SUMUP = Deno.env.get("SUMUP_API_KEY") ?? Deno.env.get("Stock site COOP") ?? "";

async function sumup(chemin: string) {
  if (!CLE_SUMUP) throw new Error("clé SumUp absente : ajoutez le secret SUMUP_API_KEY dans Supabase");
  const r = await fetch(SUMUP + chemin, { headers: { Authorization: `Bearer ${CLE_SUMUP.trim()}` } });
  if (!r.ok) throw new Error(`SumUp ${r.status} sur ${chemin.split("?")[0]} : ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

async function etat(c: string, v: string | null) {
  await db.from("sync_etat").upsert({ cle: c, valeur: v, maj: new Date().toISOString() });
}

Deno.serve(async () => {
  const debut = new Date().toISOString();
  try {
    // Code marchand de la COOP (une seule fois, puis gardé)
    let { data: m } = await db.from("sync_etat").select("valeur").eq("cle", "code_marchand").maybeSingle();
    let marchand = m?.valeur as string | undefined;
    if (!marchand) {
      // réglage SUMUP_MERCHANT_CODE si fourni, sinon le compte marchand auquel la clé donne accès
      marchand = Deno.env.get("SUMUP_MERCHANT_CODE") ?? undefined;
      if (!marchand) {
        const mb = await sumup("/v0.1/memberships");
        const liste = (mb.items ?? mb ?? []) as { type?: string; resource_id?: string }[];
        marchand = liste.find((x) => (x.type ?? "").toLowerCase() === "merchant")?.resource_id ?? liste[0]?.resource_id;
      }
      if (!marchand) throw new Error("code marchand SumUp introuvable : ajoutez le réglage SUMUP_MERCHANT_CODE");
      await etat("code_marchand", marchand);
    }

    // Correspondance nom SumUp → bouton de caisse (noms des articles + alias)
    const [{ data: arts }, { data: als }] = await Promise.all([
      db.from("articles").select("nom_caisse"),
      db.from("alias").select("nom_sumup, nom_caisse"),
    ]);
    const corr = new Map<string, string>();
    for (const a of arts ?? []) corr.set(cle(a.nom_caisse), a.nom_caisse);
    for (const a of als ?? []) corr.set(cle(a.nom_sumup), a.nom_caisse);

    // Ventes modifiées depuis la dernière lecture (avec 2 minutes de recouvrement)
    const { data: d } = await db.from("sync_etat").select("valeur").eq("cle", "derniere_lecture").single();
    const depuis = new Date(new Date(d!.valeur).getTime() - 120_000).toISOString();
    let page = `/v2.1/merchants/${marchand}/transactions/history?changes_since=${encodeURIComponent(depuis)}&order=ascending&limit=100&types[]=PAYMENT&statuses[]=SUCCESSFUL&statuses[]=REFUNDED`;
    let traitees = 0, articlesBouges = 0;

    while (page) {
      const h = await sumup(page);
      for (const t of h.items ?? []) {
        const id = t.id ?? t.transaction_id;
        const { data: deja } = await db.from("sumup_ventes").select("statut, lignes").eq("transaction_id", id).maybeSingle();
        if (deja && deja.statut === t.status) continue;           // rien de nouveau

        // Détail de la vente (liste des articles et quantités)
        let lignes = deja?.lignes as { nom: string; quantite: number }[] | undefined;
        if (!lignes || !lignes.length) {
          const full = await sumup(`/v2.1/merchants/${marchand}/transactions?id=${encodeURIComponent(id)}`);
          lignes = (full.products ?? []).map((p: { name: string; quantity?: number }) => ({ nom: p.name, quantite: p.quantity ?? 1 }));
        }

        let sens = 0, source = "sumup";
        if (!deja && t.status === "SUCCESSFUL") sens = -1;                                  // nouvelle vente
        else if (deja?.statut === "SUCCESSFUL" && t.status === "REFUNDED") { sens = +1; source = "remboursement"; }

        if (sens !== 0) {
          for (const l of lignes!) {
            const nom = corr.get(cle(l.nom));
            if (!nom) {
              const { data: inc } = await db.from("sumup_inconnus").select("quantite_vendue").eq("nom_sumup", l.nom).maybeSingle();
              await db.from("sumup_inconnus").upsert({ nom_sumup: l.nom, quantite_vendue: (inc?.quantite_vendue ?? 0) - sens * l.quantite, derniere_vente: t.timestamp });
              continue;
            }
            const { data: a } = await db.from("articles").select("quantite").eq("nom_caisse", nom).single();
            if (a && a.quantite !== null) {                       // article pas encore compté : on ne touche pas
              await db.from("articles").update({ quantite: Math.max(0, a.quantite + sens * l.quantite), maj: new Date().toISOString() }).eq("nom_caisse", nom);
            }
            await db.from("mouvements").insert({ nom_caisse: nom, delta: sens * l.quantite, source, reference: t.transaction_code ?? id, auteur: null });
            articlesBouges++;
          }
        }
        await db.from("sumup_ventes").upsert({ transaction_id: id, statut: t.status, lignes, traite: new Date().toISOString() });
        traitees++;
      }
      const suivant = (h.links ?? []).find((l: { rel: string; href: string }) => l.rel === "next");
      page = suivant ? `/v2.1/merchants/${marchand}/transactions/history?${suivant.href.split("?")[1] ?? suivant.href}` : "";
    }

    await etat("derniere_lecture", debut);
    await etat("derniere_erreur", null);
    return new Response(JSON.stringify({ ok: true, ventes: traitees, lignes: articlesBouges }), { headers: { "Content-Type": "application/json" } });
  } catch (e) {
    await etat("derniere_erreur", `${new Date().toISOString()} · ${(e as Error).message}`);
    return new Response(JSON.stringify({ ok: false, erreur: (e as Error).message }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
});
