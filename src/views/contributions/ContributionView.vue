<template>
  <div>
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="mb-0">Toutes les cotisations</h2>
      <router-link
        to="/contributions/mensuelle"
        class="btn btn-primary"
        v-if="auth.hasAnyRole('admin')"
      >
        <i class="fas fa-list me-2"></i>Lignes des fichiers importés
      </router-link>
      <router-link
        to="/contributions/add"
        class="btn btn-primary"
        v-if="auth.hasAnyRole('admin')"
      >
        <i class="fas fa-plus me-2"></i>Ajouter une cotisation
      </router-link>
    </div>

    <div class="btn-group btn-group-sm mb-3" role="group" aria-label="Source des cotisations">
      <button
        v-for="option in sourceOptions"
        :key="option.value"
        type="button"
        class="btn"
        :class="source === option.value ? 'btn-primary' : 'btn-outline-primary'"
        @click="changeSource(option.value)"
      >
        {{ option.label }}
      </button>
    </div>

    <div class="card">
      <AdvancedTable
        :data="tableData"
        :columns="columns"
        :loading="loading"
        search-placeholder="Rechercher des cotisations..."
        no-data-message="Aucune cotisation trouvée"
        :show-filters="true"
        :has-actions="true"
        row-key="id"
        details-endpoint="cotisations"
        details-title="Détails de la cotisation"
        @edit="handleEdit"
        @delete="handleDelete"
        @search="handleSearch"
        @sort="handleSort"
        @filter="handleFilter"
        @page-change="handlePageChange"
        @per-page-change="handlePerPageChange"
      >
        <template #column-source="{ value }">
          <span class="badge" :class="value === 'importation' ? 'bg-info text-dark' : 'bg-secondary'">
            {{ value === "importation" ? "Importation" : "Saisie" }}
          </span>
        </template>
        <template #column-statut="{ value }">
          <span class="badge rounded-1" :class="getClassByStatut(value)">
            {{ ucFirst(value) }}
          </span>
        </template>
      </AdvancedTable>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useStore } from "vuex";
import api from "../../services/api";
import AdvancedTable from "../../components/advancedTable/AdvancedTable.vue";
import router from "../../router";
import useAuthStore from "../../stores/auth";

const auth = useAuthStore();
const store = useStore();
const cotisations = ref([]);
const loading = ref(false);

const queryParams = ref({
  page: 1,
  per_page: 15,
  search: "",
  sort_field: "",
  sort_order: "asc",
  filters: {},
});

// Imported and entered cotisations are shown together; "source" tells them apart.
const source = ref("");
const sourceOptions = [
  { value: "", label: "Toutes" },
  { value: "importation", label: "Importées" },
  { value: "application", label: "Saisies dans l'application" },
];
const changeSource = (value) => {
  source.value = value;
  queryParams.value.page = 1;
  fetchCotisations();
};

const columns = [
  { key: "id", label: "ID", sortable: true },
  { key: "membre_nom", label: "Membre" },
  { key: "matricule", label: "Matricule", sortable: true },
  {
    key: "montant",
    label: "Montant",
    sortable: true,
    filterable: true,
    // formatter: (value) => formatMontant(value),
  },
  {
    key: "devise",
    label: "Devise",
    sortable: true,
    filterable: true,
  },
  {
    key: "mode_paiement",
    label: "Mode de paiement",
    sortable: true,
    filterable: true,
    formatter: (value) => getModePaiement(value),
  },
  {
    key: "statut",
    label: "Statut",
    sortable: true,
    filterable: true,
  },
  {
    key: "date_paiement",
    label: "Date de paiement",
    sortable: true,
    formatter: (value) => (value ? new Date(value).toLocaleDateString("fr-FR") : "-"),
  },
  { key: "source", label: "Source" },
];

const formatMontant = (montant, devise) => {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: devise || "XAF",
  }).format(montant);
};

const getModePaiement = (mode) => {
  const modes = {
    1: "Espèces",
    2: "Virement",
    3: "Chèque",
    4: "Mobile Money",
  };
  // Imported rows carry the mode as text ("Banque").
  return modes[mode] || mode || "Inconnu";
};

const ucFirst = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

const fetchCotisations = async () => {
  loading.value = true;

  let response = null;

  try {
    const params = {};

    params.page = queryParams.value.page;
    params.per_page = queryParams.value.per_page;

    if (queryParams.value.search) {
      params.search = queryParams.value.search;
    }

    if (queryParams.value.sort_field) {
      params.sort_field = queryParams.value.sort_field;
      params.sort_order = queryParams.value.sort_order;
    }

    Object.entries(queryParams.value.filters).forEach(([key, value]) => {
      if (value) {
        params[`filter[${key}]`] = value;
        // /cotisations reads its filters by name (statut, devise, mode_paiement).
        params[key] = value;
      }
    });

    if (source.value) {
      params.source = source.value;
    }

    let response = null;
    // Tout le personnel voit toutes les cotisations ; un membre ne voit que les siennes.
    if (!auth.hasAnyRole(["admin", "gestionnaire", "responsable"])) {
      response = await api.get("/mescotisations", { params });
    } else {
      response = await api.get("/cotisations", { params });
    }

    if (response && response.data) {
      cotisations.value = response.data.data || response.data || [];
      store.state.cotisations = response.data;
    } else {
      console.error("API Error: Réponse non valide ou vide.");
    }
  } catch (error) {
    console.error("Error fetching cotisations:", error);
  } finally {
    loading.value = false;
  }
};

const getClassByStatut = (statut) => {
  if (statut === "paye") {
    return "bg-success";
  } else if (statut === "en_attente") {
    return "bg-danger";
  } else if (statut === "en_retard") {
    return "bg-warning";
  } else {
    return "bg-secondary";
  }
};

const handleSearch = (searchTerm) => {
  queryParams.value.search = searchTerm;
  queryParams.value.page = 1;
  fetchCotisations();
};

const handleSort = (sortData) => {
  queryParams.value.sort_field = sortData.field;
  queryParams.value.sort_order = sortData.order;
  queryParams.value.page = 1;
  fetchCotisations();
};

const handleFilter = (filters) => {
  queryParams.value.filters = filters;
  queryParams.value.page = 1;
  fetchCotisations();
};

const handlePageChange = (page) => {
  queryParams.value.page = page;
  fetchCotisations();
};

const handlePerPageChange = (perPage) => {
  queryParams.value.per_page = perPage;
  queryParams.value.page = 1;
  fetchCotisations();
};

const handleEdit = (cotisation) => {
  console.log("Cotisation : ", cotisation);
  router.push({ name: "contributionsEdit", params: { id: cotisation.id } });
};

const handleDelete = (cotisation) => {
  if (confirm("Etês-vous sûr de vouloir supprimer ce cotisation?")) {
    api
      .delete(`/cotisations/${cotisation.id}`)
      .then(() => {
        console.log("Cotisation supprimée avec succès!");
        fetchCotisations();
      })
      .catch((error) => {
        console.error(
          "Une erreur est survenue lors de la suppression du membre:",
          error,
        );
      });
  }
};

onMounted(() => {
  fetchCotisations();
});

const tableData = computed(() => {
  return store.state.cotisations || [];
});
</script>
