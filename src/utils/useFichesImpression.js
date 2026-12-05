// Fiches imprimables : demande de crédit et demande d'assistance.
// Chaque fiche s'ouvre dans une fenêtre dédiée avec l'en-tête de la caisse,
// les informations de la demande, la décision et des cases de signature.

const STATUTS = {
  en_attente: "En attente",
  en_cours: "En cours de validation",
  approuve: "Approuvée",
  rejete: "Rejetée",
  verse: "Versée",
  termine: "Terminé",
};

const echapper = (valeur) =>
  String(valeur ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const montant = (valeur) =>
  valeur === null || valeur === undefined || valeur === ""
    ? "-"
    : `${Number(valeur).toLocaleString("fr-FR")} FBU`;

const date = (valeur) =>
  valeur
    ? new Date(valeur).toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "-";

const statut = (valeur) => STATUTS[valeur] || valeur || "-";

// lignes : [[libellé, valeur], ...] ; les valeurs sont échappées ici.
const tableau = (lignes) =>
  `<table class="infos">${lignes
    .map(([l, v]) => `<tr><th>${echapper(l)}</th><td>${echapper(v)}</td></tr>`)
    .join("")}</table>`;

const signatures = (roles) =>
  `<div class="signatures">${roles
    .map(
      (r) =>
        `<div class="signature"><div class="role">${echapper(r)}</div>
         <div class="mention">Nom, date et signature</div></div>`
    )
    .join("")}</div>`;

const ouvrirFiche = (titre, reference, corps) => {
  const fenetre = window.open("", "_blank", "width=900,height=1000");
  if (!fenetre) {
    alert("Autorisez les fenêtres pop-up pour imprimer la fiche.");
    return;
  }
  fenetre.document.write(`<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>${echapper(titre)} ${echapper(reference)}</title>
<style>
  @page { size: A4; margin: 15mm; }
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; font-size: 12px; color: #000; margin: 0; padding: 20px; }
  .entete { display: flex; justify-content: space-between; border-bottom: 2px solid #000; padding-bottom: 8px; }
  .entete .org { font-weight: bold; line-height: 1.5; }
  .entete .ref { text-align: right; line-height: 1.5; }
  h1 { text-align: center; font-size: 18px; text-transform: uppercase; margin: 22px 0 18px; letter-spacing: 1px; }
  h2 { font-size: 13px; text-transform: uppercase; background: #eee; padding: 5px 8px; margin: 18px 0 6px; border: 1px solid #999; }
  table.infos { width: 100%; border-collapse: collapse; }
  table.infos th, table.infos td { border: 1px solid #999; padding: 6px 8px; text-align: left; vertical-align: top; }
  table.infos th { width: 38%; background: #fafafa; font-weight: 600; }
  .texte { border: 1px solid #999; padding: 8px; min-height: 50px; white-space: pre-wrap; }
  .decision { display: flex; gap: 28px; padding: 8px 0; }
  .case { display: inline-block; width: 13px; height: 13px; border: 1px solid #000; margin-right: 6px; vertical-align: middle; text-align: center; line-height: 11px; font-size: 11px; }
  .signatures { display: flex; gap: 14px; margin-top: 10px; }
  .signature { flex: 1; border: 1px solid #999; height: 120px; padding: 6px; display: flex; flex-direction: column; justify-content: space-between; }
  .signature .role { font-weight: bold; text-align: center; }
  .signature .mention { font-size: 10px; color: #555; text-align: center; }
  .pied { margin-top: 24px; font-size: 10px; color: #555; text-align: center; border-top: 1px solid #ccc; padding-top: 6px; }
  .actions { text-align: right; margin-bottom: 12px; }
  @media print { .actions { display: none; } body { padding: 0; } }
</style></head>
<body>
  <div class="actions"><button onclick="window.print()">Imprimer</button></div>
  <div class="entete">
    <div class="org">MINISTÈRE DES RELATIONS EXTÉRIEURES<br>CAISSE SOCIALE — CASOMIREC</div>
    <div class="ref">Réf. : ${echapper(reference)}<br>Imprimé le ${echapper(date(new Date()))}</div>
  </div>
  <h1>${echapper(titre)}</h1>
  ${corps}
  <div class="pied">Document généré par CASOMIREC — ${echapper(reference)}</div>
</body></html>`);
  fenetre.document.close();
  fenetre.focus();
  setTimeout(() => fenetre.print(), 400);
};

const caseCochee = (cochee) => `<span class="case">${cochee ? "X" : ""}</span>`;

const blocDecision = (statutActuel, motifRejet, roles) => {
  const approuve = ["approuve", "verse", "termine"].includes(statutActuel);
  return `<h2>Décision</h2>
  <div class="decision">
    <span>${caseCochee(approuve)}Accordée</span>
    <span>${caseCochee(statutActuel === "rejete")}Rejetée</span>
  </div>
  <div><strong>Observations / motif :</strong></div>
  <div class="texte">${echapper(motifRejet || "")}</div>
  <h2>Validation</h2>
  ${signatures(roles)}`;
};

const membreLignes = (m = {}) => [
  ["Nom et prénom", m.full_name || [m.nom, m.prenom].filter(Boolean).join(" ") || "-"],
  ["Matricule", m.matricule || "-"],
  ["Téléphone", m.telephone || "-"],
  ["E-mail", m.email || "-"],
];

export default function useFichesImpression() {
  const imprimerDemandeCredit = (credit) => {
    if (!credit) return;
    const reference = `CRÉDIT N° ${credit.id}`;
    const corps = `
      <h2>Demandeur</h2>
      ${tableau(membreLignes(credit.membre))}
      <h2>Crédit demandé</h2>
      ${tableau([
        ["Date de la demande", date(credit.date_demande)],
        ["Montant demandé", montant(credit.montant_demande)],
        ["Montant accordé", montant(credit.montant_accorde)],
        ["Taux d'intérêt", credit.taux_interet != null ? `${credit.taux_interet} %` : "-"],
        ["Durée de remboursement", credit.duree_mois ? `${credit.duree_mois} mois` : "-"],
        ["Mensualité", montant(credit.montant_mensualite)],
        ["Montant total à rembourser", montant(credit.montant_total_rembourser)],
        ["Statut", statut(credit.statut)],
        ["Date d'approbation", date(credit.date_approbation)],
      ])}
      <h2>Motif de la demande</h2>
      <div class="texte">${echapper(credit.motif || "")}</div>
      ${blocDecision(credit.statut, credit.commentaire, [
        "Le demandeur",
        "Le gestionnaire",
        "Le responsable",
      ])}`;
    ouvrirFiche("Fiche de demande de crédit", reference, corps);
  };

  const imprimerDemandeAssistance = (assistance) => {
    if (!assistance) return;
    const type = assistance.type_assistance || {};
    const reference = `ASSISTANCE N° ${assistance.id}`;
    const corps = `
      <h2>Demandeur</h2>
      ${tableau(membreLignes(assistance.membre))}
      <h2>Assistance demandée</h2>
      ${tableau([
        ["Type d'assistance", type.nom || "-"],
        ["Montant standard du type", montant(type.montant_standard)],
        ["Montant demandé", montant(assistance.montant)],
        ["Date de la demande", date(assistance.date_demande || assistance.created_at)],
        ["Justificatif fourni", assistance.justificatif ? "Oui" : "Non"],
        ["Statut", statut(assistance.statut)],
        ["Date d'approbation", date(assistance.date_approbation)],
        ["Date de versement", date(assistance.date_versement)],
      ])}
      ${assistance.motif ? `<h2>Motif de la demande</h2><div class="texte">${echapper(assistance.motif)}</div>` : ""}
      ${blocDecision(assistance.statut, assistance.motif_rejet, [
        "Le demandeur",
        "Le gestionnaire",
        "Le responsable",
      ])}`;
    ouvrirFiche("Fiche de demande d'assistance", reference, corps);
  };

  return { imprimerDemandeCredit, imprimerDemandeAssistance };
}
