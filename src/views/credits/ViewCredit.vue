<template>
  <div class="container-fluid mt-4">
    <div class="row" v-if="credit">
      <!-- Member Information Card -->
      <div class="col-md-4 mb-3">
        <div class="card shadow-sm border-0 h-100">
          <div class="card-header bg-light fw-bold text-primary">
            <i class="bi bi-person-badge me-2"></i>Information Membre
          </div>
          <div class="card-body text-center" v-if="credit.membre">
            <div
              class="avatar-placeholder mb-3 mx-auto bg-primary text-white d-flex align-items-center justify-content-center rounded-circle"
              style="width: 80px; height: 80px; font-size: 2rem"
            >
              {{ credit.membre.nom.charAt(0)
              }}{{ credit.membre.prenom.charAt(0) }}
            </div>
            <h5 class="card-title">{{ credit.membre.full_name }}</h5>
            <p class="text-muted mb-1">{{ credit.membre.matricule }}</p>
            <hr />
            <div class="text-start">
              <p class="mb-2">
                <i class="bi bi-telephone me-2 text-muted"></i>
                {{ credit.membre.telephone }}
              </p>
              <p class="mb-2">
                <i class="bi bi-envelope me-2 text-muted"></i>
                {{ credit.membre.email }}
              </p>
              <p class="mb-0">
                <i class="bi bi-geo-alt me-2 text-muted"></i> Catégorie:
                {{ credit.membre.categorie_id }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Credit Details Card -->
      <div class="col-md-8 mb-3">
        <div class="card shadow-sm border-0 h-100">
          <div
            class="card-header bg-white py-3 d-flex justify-content-between align-items-center"
          >
            <h5 class="mb-0 text-primary fw-bold">
              <i class="bi bi-cash-stack me-2"></i>Détails du Crédit
            </h5>
            <div class="d-flex align-items-center gap-2">
              <span
                class="badge rounded-pill"
                :class="getStatusBadge(credit.statut)"
              >
                {{ formatStatus(credit.statut) }}
              </span>
              <button
                class="btn btn-sm btn-outline-dark"
                @click="imprimerDemandeCredit(credit)"
                title="Imprimer la fiche de demande de crédit"
              >
                <i class="bi bi-printer me-1"></i>Imprimer la demande
              </button>
            </div>
          </div>
          <div class="card-body">
            <div class="row g-3">
              <div class="col-md-6">
                <div class="p-3 bg-light rounded">
                  <small class="text-muted d-block uppercase"
                    >Montant Demandé</small
                  >
                  <span class="fw-bold fs-5">{{
                    formatCurrency(credit.montant_demande)
                  }}</span>
                </div>
              </div>
              <div class="col-md-6">
                <div class="p-3 bg-light rounded">
                  <small class="text-muted d-block uppercase"
                    >Montant Accordé</small
                  >
                  <span class="fw-bold fs-5 text-success">{{
                    formatCurrency(credit.montant_accorde)
                  }}</span>
                </div>
              </div>

              <div class="col-md-4">
                <label class="text-muted text-small">Taux d'intérêt</label>
                <p class="fw-bold">{{ credit.taux_interet }}%</p>
              </div>
              <div class="col-md-4">
                <label class="text-muted text-small">Durée</label>
                <p class="fw-bold">{{ credit.duree_mois }} mois</p>
              </div>
              <div class="col-md-4">
                <label class="text-muted text-small">Mensualité estimée</label>
                <p class="fw-bold">
                  {{ formatCurrency(credit.montant_mensualite) }}
                </p>
              </div>

              <div class="col-md-6">
                <label class="text-muted text-small"
                  >Montant Total à Rembourser</label
                >
                <p class="fw-bold text-dark">
                  {{ formatCurrency(credit.montant_total_rembourser) }}
                </p>
              </div>
              <div class="col-md-6">
                <label class="text-muted text-small">Montant Restant</label>
                <p class="fw-bold text-danger">
                  {{ formatCurrency(credit.montant_restant) }}
                </p>
              </div>

              <div class="col-12">
                <hr class="my-2" />
              </div>

              <div class="col-md-6">
                <small class="text-muted"
                  ><i class="bi bi-calendar-event me-1"></i> Date Demande</small
                >
                <p>{{ formatDate(credit.date_demande) }}</p>
              </div>
              <div class="col-md-6" v-if="credit.date_approbation">
                <small class="text-muted"
                  ><i class="bi bi-check-circle me-1"></i> Date
                  Approbation</small
                >
                <p>{{ formatDate(credit.date_approbation) }}</p>
              </div>

              <div class="col-md-6" v-if="credit.date_fin">
                <small class="text-muted"
                  ><i class="bi bi-check-circle me-1"></i> Date Fin</small
                >
                <p>{{ formatDate(credit.date_fin) }}</p>
              </div>

              <div class="col-12" v-if="credit.motif">
                <label class="fw-bold mb-1">Motif</label>
                <p class="bg-light p-2 rounded fst-italic mb-0">
                  {{ credit.motif }}
                </p>
              </div>

              <div class="col-12" v-if="credit.commentaire">
                <label class="fw-bold mb-1">Commentaire</label>
                <p class="bg-light p-2 rounded fst-italic mb-0">
                  {{ credit.commentaire }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Échéancier -->
      <div class="col-12 mb-3" v-if="echeances.length">
        <div class="card shadow-sm border-0">
          <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center">
            <h5 class="mb-0 text-primary fw-bold">
              <i class="bi bi-calendar3 me-2"></i>Échéancier de remboursement
            </h5>
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-outline-success" @click="exporterEcheancier('excel')">
                <i class="bi bi-file-earmark-excel me-1"></i>Excel
              </button>
              <button class="btn btn-sm btn-outline-danger" @click="exporterEcheancier('pdf')">
                <i class="bi bi-file-earmark-pdf me-1"></i>PDF
              </button>
            </div>
          </div>
          <div class="card-body">
            <div class="row g-3 mb-3">
              <div class="col-md-3">
                <small class="text-muted d-block">Solde restant dû</small>
                <span class="fw-bold text-danger">{{ formatCurrency(credit.montant_restant) }}</span>
              </div>
              <div class="col-md-3">
                <small class="text-muted d-block">Déjà payé</small>
                <span class="fw-bold text-success">{{ formatCurrency(credit.montant_deja_paye) }}</span>
              </div>
              <div class="col-md-3">
                <small class="text-muted d-block">Prochaine échéance</small>
                <span class="fw-bold" v-if="prochaineEcheance">
                  {{ formatCurrency(resteEcheance(prochaineEcheance)) }} le
                  {{ formatDate(prochaineEcheance.date_echeance) }}
                </span>
                <span class="fw-bold" v-else>-</span>
              </div>
              <div class="col-md-3" v-if="Number(credit.total_penalites) > 0">
                <small class="text-muted d-block">Pénalités de retard</small>
                <span class="fw-bold text-danger">{{ formatCurrency(credit.total_penalites) }}</span>
              </div>
              <div class="col-md-3">
                <small class="text-muted d-block">Échéances restantes / en retard</small>
                <span class="fw-bold">{{ credit.echeances_restantes }}</span> /
                <span class="fw-bold" :class="{ 'text-danger': credit.echeances_en_retard }">{{
                  credit.echeances_en_retard
                }}</span>
              </div>
            </div>

            <div class="table-responsive">
              <table class="table table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th>N°</th>
                    <th>Date d'échéance</th>
                    <th class="text-end">Montant prévu</th>
                    <th class="text-end">Pénalité</th>
                    <th class="text-end">Montant payé</th>
                    <th>Date de paiement</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="e in echeances"
                    :key="e.id"
                    :class="{ 'table-primary': prochaineEcheance && e.id === prochaineEcheance.id }"
                  >
                    <td>{{ e.numero_echeance }}</td>
                    <td>{{ formatDate(e.date_echeance) }}</td>
                    <td class="text-end">{{ formatCurrency(e.montant_prevu) }}</td>
                    <td class="text-end text-nowrap">
                      <template v-if="penaliteEnEdition === e.id">
                        <input
                          v-model.number="nouvellePenalite"
                          type="number"
                          min="0"
                          class="form-control form-control-sm d-inline-block text-end"
                          style="width: 110px"
                          aria-label="Nouvelle pénalité"
                        />
                        <button class="btn btn-sm btn-success ms-1" :disabled="enregistrement" @click="enregistrerPenalite(e)" title="Enregistrer">
                          <i class="bi bi-check-lg"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-secondary ms-1" @click="penaliteEnEdition = null" title="Annuler">
                          <i class="bi bi-x-lg"></i>
                        </button>
                      </template>
                      <template v-else>
                        <span :class="{ 'text-danger fw-semibold': Number(e.penalite) > 0 }">
                          {{ Number(e.penalite) > 0 ? formatCurrency(e.penalite) : "-" }}
                        </span>
                        <button
                          v-if="estPersonnel && e.statut !== 'paye' && Number(e.penalite) > 0"
                          class="btn btn-sm btn-link p-0 ms-1"
                          @click="modifierPenalite(e)"
                          title="Modifier ou annuler la pénalité"
                        >
                          <i class="bi bi-pencil"></i>
                        </button>
                      </template>
                    </td>
                    <td class="text-end">{{ formatCurrency(e.montant_paye) }}</td>
                    <td>{{ formatDate(e.date_paiement) }}</td>
                    <td>
                      <span class="badge" :class="getRemboursementStatusBadge(e.statut)">
                        {{ formatStatus(e.statut) }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Prolongation -->
      <div class="col-12 mb-3" v-if="peutVoirProlongation">
        <div class="card shadow-sm border-0">
          <div class="card-header bg-white py-3">
            <h5 class="mb-0 text-primary fw-bold">
              <i class="bi bi-calendar-plus me-2"></i>Prolongation du remboursement
            </h5>
          </div>
          <div class="card-body">
            <form v-if="peutDemanderProlongation" class="row g-3 align-items-end mb-3" @submit.prevent="demanderProlongation">
              <div class="col-sm-4 col-md-3">
                <label for="mois_supplementaires" class="form-label">Mois supplémentaires</label>
                <input
                  id="mois_supplementaires"
                  v-model.number="demande.mois_supplementaires"
                  type="number"
                  min="1"
                  max="60"
                  class="form-control"
                  required
                />
              </div>
              <div class="col-sm-8 col-md-6">
                <label for="motif_prolongation" class="form-label">Motif (facultatif)</label>
                <input id="motif_prolongation" v-model="demande.motif" type="text" class="form-control" maxlength="1000" />
              </div>
              <div class="col-md-3 d-grid">
                <button type="submit" class="btn btn-primary" :disabled="enregistrement || !demande.mois_supplementaires">
                  <i class="bi bi-send me-1"></i>Demander
                </button>
              </div>
              <div class="col-12" v-if="apercu">
                <div class="alert alert-light border mb-0 small">
                  Reste dû aujourd'hui : <strong>{{ formatCurrency(credit.montant_restant) }}</strong>.
                  Supplément de {{ tauxProlongation }} % par année de prolongation commencée
                  ({{ apercu.annees }} an{{ apercu.annees > 1 ? "s" : "" }}) :
                  <strong>{{ formatCurrency(apercu.supplement) }}</strong>.
                  Nouveau reste dû : <strong>{{ formatCurrency(apercu.nouveauReste) }}</strong>
                  en {{ apercu.echeances }} mensualités d'environ <strong>{{ formatCurrency(apercu.mensualite) }}</strong>.
                  <span class="text-muted">Le montant exact est calculé à l'approbation.</span>
                </div>
              </div>
            </form>
            <p v-else-if="demandeEnAttente" class="text-muted mb-3">
              <i class="bi bi-hourglass-split me-1"></i>Une demande de prolongation est en attente de décision.
            </p>

            <div class="table-responsive" v-if="prolongations.length">
              <table class="table table-sm align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th>Date</th>
                    <th>Durée</th>
                    <th>Motif</th>
                    <th class="text-end">Supplément</th>
                    <th class="text-end">Reste dû après</th>
                    <th>Statut</th>
                    <th v-if="peutDecider"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in prolongations" :key="p.id">
                    <td>{{ formatDate(p.created_at) }}</td>
                    <td>+{{ p.mois_supplementaires }} mois</td>
                    <td>
                      {{ p.motif || "-" }}
                      <small v-if="p.commentaire" class="d-block text-muted">Décision : {{ p.commentaire }}</small>
                    </td>
                    <td class="text-end">{{ formatCurrency(p.supplement) }}</td>
                    <td class="text-end">{{ p.montant_restant_apres ? formatCurrency(p.montant_restant_apres) : "-" }}</td>
                    <td>
                      <span class="badge" :class="getProlongationBadge(p.statut)">{{ formatStatus(p.statut) }}</span>
                    </td>
                    <td v-if="peutDecider" class="text-end text-nowrap">
                      <template v-if="p.statut === 'en_attente'">
                        <input
                          v-model="commentaireDecision"
                          type="text"
                          class="form-control form-control-sm d-inline-block me-1"
                          style="width: 180px"
                          placeholder="Commentaire (facultatif)"
                          aria-label="Commentaire de la décision"
                        />
                        <button class="btn btn-sm btn-success me-1" :disabled="enregistrement" @click="deciderProlongation(p, 'approuver')">
                          <i class="bi bi-check-lg me-1"></i>Approuver
                        </button>
                        <button class="btn btn-sm btn-outline-danger" :disabled="enregistrement" @click="deciderProlongation(p, 'rejeter')">
                          <i class="bi bi-x-lg me-1"></i>Refuser
                        </button>
                      </template>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p v-else-if="!peutDemanderProlongation" class="text-muted mb-0">Aucune demande de prolongation.</p>
          </div>
        </div>
      </div>
    </div>

    <div
      v-else
      class="d-flex justify-content-center align-items-center"
      style="min-height: 200px"
    >
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Chargement...</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, computed, ref } from "vue";
import { useRoute } from "vue-router";
import { useToast } from "vue-toastification";
import api from "../../services/api";
import { useStore } from "vuex";
import useAuthStore from "../../stores/auth";
import { exportExcel, exportPdf, formatMontant, formatDateExport } from "../../utils/useExport";
import useFichesImpression from "../../utils/useFichesImpression";

const { imprimerDemandeCredit } = useFichesImpression();

const route = useRoute();
const store = useStore();
const toast = useToast();
const auth = useAuthStore();

const estPersonnel = computed(() => auth.hasAnyRole(["admin", "gestionnaire", "responsable"]));
const peutDecider = computed(() => auth.hasAnyRole(["admin", "responsable"]));
const enregistrement = ref(false);

const messageErreur = (error, defaut) => {
  const data = error?.response?.data;
  const premiere = data?.errors ? Object.values(data.errors).flat()[0] : null;
  return premiere || data?.message || defaut;
};

const credit = computed(() => store.state.credit);

const echeances = computed(() =>
  [...(credit.value?.remboursements || [])].sort(
    (a, b) => (a.numero_echeance || 0) - (b.numero_echeance || 0),
  ),
);

// Ce qui reste dû sur une échéance, pénalité de retard comprise.
const resteEcheance = (e) =>
  Math.max(
    0,
    parseFloat(e.montant_prevu || 0) + parseFloat(e.penalite || 0) - parseFloat(e.montant_paye || 0),
  );

// Pénalités : le personnel peut modifier ou annuler celle d'une échéance non payée.
const penaliteEnEdition = ref(null);
const nouvellePenalite = ref(0);
const modifierPenalite = (e) => {
  penaliteEnEdition.value = e.id;
  nouvellePenalite.value = parseFloat(e.penalite || 0);
};
const enregistrerPenalite = async (e) => {
  enregistrement.value = true;
  try {
    await api.post(`/remboursements/${e.id}/penalite`, { penalite: nouvellePenalite.value || 0 });
    toast.success("Pénalité mise à jour.");
    penaliteEnEdition.value = null;
    await chargerCredit();
  } catch (error) {
    toast.error(messageErreur(error, "Impossible de modifier la pénalité."));
  } finally {
    enregistrement.value = false;
  }
};

// Prolongation
const tauxProlongation = ref(3);
const demande = ref({ mois_supplementaires: 6, motif: "" });
const commentaireDecision = ref("");
const prolongations = computed(() => credit.value?.prolongations || []);
const demandeEnAttente = computed(() => prolongations.value.some((p) => p.statut === "en_attente"));
const enRemboursement = computed(() => {
  const c = credit.value;
  if (!c || !(parseFloat(c.montant_restant) > 0)) return false;
  return c.statut === "approuve" || (c.statut === "en_cours" && !!c.date_approbation);
});
const estProprietaire = computed(
  () => !!credit.value?.membre?.user_id && credit.value.membre.user_id === auth.user?.id,
);
const peutVoirProlongation = computed(
  () => (estPersonnel.value || estProprietaire.value) && (enRemboursement.value || prolongations.value.length > 0),
);
const peutDemanderProlongation = computed(
  () => (estPersonnel.value || estProprietaire.value) && enRemboursement.value && !demandeEnAttente.value,
);
// Même calcul que l'API (ProlongationService) : taux % du reste dû par année commencée.
const apercu = computed(() => {
  const mois = parseInt(demande.value.mois_supplementaires, 10);
  if (!credit.value || !(mois > 0)) return null;
  const reste = parseFloat(credit.value.montant_restant) || 0;
  const annees = Math.ceil(mois / 12);
  const supplement = Math.round((reste * tauxProlongation.value * annees) / 100);
  const ouvertes = echeances.value.filter((e) => e.statut !== "paye" && !(parseFloat(e.montant_paye) > 0)).length;
  const nombre = Math.max(1, ouvertes + mois);
  return {
    annees,
    supplement,
    nouveauReste: reste + supplement,
    echeances: nombre,
    mensualite: Math.round((reste + supplement) / nombre),
  };
});
const demanderProlongation = async () => {
  enregistrement.value = true;
  try {
    await api.post(`/credits/${credit.value.id}/prolongations`, demande.value);
    toast.success("Demande de prolongation envoyée.");
    demande.value = { mois_supplementaires: 6, motif: "" };
    await chargerCredit();
  } catch (error) {
    toast.error(messageErreur(error, "Impossible d'envoyer la demande."));
  } finally {
    enregistrement.value = false;
  }
};
const deciderProlongation = async (p, action) => {
  enregistrement.value = true;
  try {
    const res = await api.post(`/prolongations/${p.id}/${action}`, {
      commentaire: commentaireDecision.value || null,
    });
    toast.success(res?.message || "Décision enregistrée.");
    commentaireDecision.value = "";
    await chargerCredit();
  } catch (error) {
    toast.error(messageErreur(error, "Impossible d'enregistrer la décision."));
  } finally {
    enregistrement.value = false;
  }
};
const getProlongationBadge = (statut) =>
  ({ en_attente: "bg-warning text-dark", approuve: "bg-success", rejete: "bg-danger" })[statut] || "bg-secondary";

// Première échéance non soldée, dans l'ordre des dates.
const prochaineEcheance = computed(() =>
  echeances.value.find((e) => e.statut !== "paye" && resteEcheance(e) > 0) || null,
);

const formatCurrency = (value) => {
  if (!value) return "0 FBU";
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "BIF",
  }).format(value);
};

const formatDate = (dateString) => {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatStatus = (status) => {
  if (!status) return "";
  return status.replace(/_/g, " ").toUpperCase();
};

const getStatusBadge = (status) => {
  switch (status) {
    case "en_attente":
      return "bg-warning text-dark";
    case "approuve":
      return "bg-success";
    case "rejete":
      return "bg-danger";
    case "paye":
      return "bg-info";
    default:
      return "bg-secondary";
  }
};

const getRemboursementStatusBadge = (status) => {
  switch (status) {
    case "prevu":
      return "bg-secondary";
    case "paye":
      return "bg-success";
    case "en_retard":
      return "bg-danger";
    default:
      return "bg-light text-dark";
  }
};

const exporterEcheancier = (format) => {
  const c = credit.value;
  const columns = [
    { label: "N°", value: (e) => e.numero_echeance },
    { label: "Date d'échéance", value: (e) => formatDateExport(e.date_echeance) },
    { label: "Montant prévu", value: (e) => parseFloat(e.montant_prevu) || 0, pdf: (e) => formatMontant(e.montant_prevu) },
    { label: "Pénalité", value: (e) => parseFloat(e.penalite) || 0, pdf: (e) => formatMontant(e.penalite) },
    { label: "Montant payé", value: (e) => parseFloat(e.montant_paye) || 0, pdf: (e) => formatMontant(e.montant_paye) },
    { label: "Date de paiement", value: (e) => formatDateExport(e.date_paiement) },
    { label: "Statut", value: (e) => formatStatus(e.statut) },
  ];
  const fileName = `echeancier_credit_${c.id}`;
  if (format === "excel") {
    exportExcel({ fileName, sheetName: "Échéancier", columns, rows: echeances.value });
    return;
  }
  exportPdf({
    fileName,
    title: `Échéancier du crédit n° ${c.id}`,
    membre: c.membre ? { nom: `${c.membre.nom} ${c.membre.prenom}`, matricule: c.membre.matricule } : null,
    summary: [
      ["Montant accordé", formatMontant(c.montant_accorde)],
      ["Taux / durée", `${c.taux_interet} % sur ${c.duree_mois} mois`],
      ["Total à rembourser", formatMontant(c.montant_total_rembourser)],
      ["Déjà payé", formatMontant(c.montant_deja_paye)],
      ["Pénalités de retard", formatMontant(c.total_penalites)],
      ["Solde restant dû", formatMontant(c.montant_restant)],
      [
        "Prochaine échéance",
        prochaineEcheance.value
          ? `${formatMontant(resteEcheance(prochaineEcheance.value))} le ${formatDateExport(prochaineEcheance.value.date_echeance)}`
          : "-",
      ],
    ],
    tables: [{ columns, rows: echeances.value }],
  });
};

const chargerCredit = async () => {
  try {
    const response = await api.get(`/credits/${route.params.id}`);
    store.state.credit = response.data;
  } catch (error) {
    console.error("Erreur lors du chargement du crédit:", error);
  }
};

const chargerTauxProlongation = async () => {
  try {
    const res = await api.get("/configurations");
    const settings = res.data?.data || res.data || [];
    const taux = Array.isArray(settings) ? settings.find((s) => s.cle === "taux_prolongation_credit") : null;
    if (taux && !isNaN(parseFloat(taux.valeur))) {
      tauxProlongation.value = parseFloat(taux.valeur);
    }
  } catch (error) {
    console.error("Erreur lors du chargement du taux de prolongation:", error);
  }
};

onMounted(() => {
  // Ne pas afficher le crédit précédemment ouvert pendant le chargement.
  store.state.credit = null;
  chargerCredit();
  chargerTauxProlongation();
});
</script>

<style scoped>
.text-small {
  font-size: 0.85rem;
}
.avatar-placeholder {
  background: linear-gradient(45deg, #0d6efd, #0dcaf0);
}
</style>
