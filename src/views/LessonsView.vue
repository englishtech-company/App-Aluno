<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>Minhas aulas</h1>
        <p>Agenda, histórico e reposições das suas aulas.</p>
      </div>
    </header>

    <SegmentedTabs v-model="tab" :options="tabs" />

    <!-- Aulas (próximas / histórico) -->
    <section v-if="tab !== 'makeup'" class="card">
      <div v-if="tab === 'past'" class="card-head filters">
        <label class="sr-only" for="status-filter">Filtrar por status</label>
        <select id="status-filter" v-model="statusFilter" class="input select">
          <option value="">Todos os status</option>
          <option value="completed">Concluídas</option>
          <option value="cancelled">Canceladas</option>
          <option value="postponed">Adiadas</option>
          <option value="makeup">Reposição</option>
          <option value="scheduled">Agendadas</option>
        </select>
        <span v-if="lessons" class="muted small tabular">{{ lessons.total }} aula(s)</span>
      </div>

      <div v-if="error" class="card-body"><ErrorState :message="error" :retry="loadLessons" /></div>
      <SkeletonList v-else-if="loading && !lessons" />
      <template v-else-if="lessons?.data.length">
        <ul class="list" :class="{ dimmed: loading }">
          <li v-for="lesson in lessons.data" :key="lesson.id">
            <LessonRow :lesson="lesson" show-observation />
          </li>
        </ul>
        <PagerControl :page="lessons.current_page" :last-page="lessons.last_page" @change="changePage" />
      </template>
      <EmptyState
        v-else-if="lessons"
        icon="calendar"
        :title="tab === 'upcoming' ? 'Nenhuma aula agendada' : 'Nenhuma aula no histórico'"
        :text="
          tab === 'upcoming'
            ? 'Suas próximas aulas aparecerão aqui assim que forem agendadas.'
            : 'As aulas que você já fez aparecerão aqui.'
        "
      />
    </section>

    <!-- Reposições -->
    <template v-else>
      <section v-if="summary" class="makeup-summary" aria-label="Resumo de reposições">
        <div class="card summary-item">
          <span class="summary-value tabular">{{ summary.remaining }}</span>
          <span class="summary-label">Restantes</span>
        </div>
        <div class="card summary-item">
          <span class="summary-value tabular">{{ summary.used }}<small>/{{ summary.limit }}</small></span>
          <span class="summary-label">Utilizadas</span>
        </div>
        <div class="card summary-item">
          <span class="summary-value tabular">{{ summary.scheduled }}</span>
          <span class="summary-label">Agendadas</span>
        </div>
        <div class="card summary-item">
          <span class="summary-value tabular">{{ summary.available }}</span>
          <span class="summary-label">Disponíveis</span>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><h2>Histórico de reposições</h2></div>
        <div v-if="makeupError" class="card-body"><ErrorState :message="makeupError" :retry="loadMakeups" /></div>
        <SkeletonList v-else-if="makeupLoading && !makeups" :rows="3" />
        <template v-else-if="makeups?.data.length">
          <ul class="list">
            <li v-for="makeup in makeups.data" :key="makeup.id" class="makeup-row">
              <span class="makeup-icon"><AppIcon name="repeat" :size="18" /></span>
              <div class="makeup-info">
                <p class="makeup-title">
                  Aula de {{ formatDate(makeup.original_date) }}
                  <span v-if="makeup.group_class" class="muted">· {{ makeup.group_class.name }}</span>
                </p>
                <p class="muted small">
                  <template v-if="makeup.new_date">Reposição em {{ formatDate(makeup.new_date) }}</template>
                  <template v-else-if="makeup.status === 'available'">
                    Use até {{ formatDate(makeup.expired_date) }}
                  </template>
                  <template v-else>Validade: {{ formatDate(makeup.expired_date) }}</template>
                  <template v-if="makeup.teacher"> · {{ makeup.teacher.name }}</template>
                </p>
              </div>
              <StatusBadge v-bind="makeupStatus(makeup.status)" />
            </li>
          </ul>
          <PagerControl
            :page="makeups.current_page"
            :last-page="makeups.last_page"
            @change="(p) => loadMakeups(p)"
          />
        </template>
        <EmptyState
          v-else-if="makeups"
          icon="repeat"
          title="Nenhuma reposição"
          text="Quando você tiver aulas para repor, elas aparecerão aqui."
        />
        <p class="card-body soft small makeup-help">
          Para agendar uma reposição, fale com a secretaria ou com seu professor.
        </p>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppIcon from "@/components/AppIcon.vue";
import EmptyState from "@/components/EmptyState.vue";
import ErrorState from "@/components/ErrorState.vue";
import LessonRow from "@/components/LessonRow.vue";
import PagerControl from "@/components/PagerControl.vue";
import SegmentedTabs from "@/components/SegmentedTabs.vue";
import SkeletonList from "@/components/SkeletonList.vue";
import StatusBadge from "@/components/StatusBadge.vue";
import { errorMessage } from "@/lib/api";
import { formatDate, makeupStatus } from "@/lib/format";
import { listLessons, listMakeupClasses } from "@/lib/portal";
import type { Lesson, MakeupClass, MakeupSummary, Paginated } from "@/lib/types";

type Tab = "upcoming" | "past" | "makeup";

const route = useRoute();
const router = useRouter();

const tabs = [
  { value: "upcoming", label: "Próximas" },
  { value: "past", label: "Histórico" },
  { value: "makeup", label: "Reposições" },
];

const tab = computed<Tab>({
  get: () => {
    const value = route.query.tab;
    return value === "past" || value === "makeup" ? value : "upcoming";
  },
  set: (value) => {
    router.replace({ query: value === "upcoming" ? {} : { tab: value } });
  },
});

const statusFilter = ref("");
const lessons = ref<Paginated<Lesson> | null>(null);
const loading = ref(false);
const error = ref("");

const makeups = ref<Paginated<MakeupClass> | null>(null);
const summary = ref<MakeupSummary | null>(null);
const makeupLoading = ref(false);
const makeupError = ref("");

async function loadLessons(page = 1) {
  if (tab.value === "makeup") return;

  loading.value = true;
  error.value = "";

  try {
    lessons.value = await listLessons({
      page,
      limit: 15,
      period: tab.value,
      status: tab.value === "past" ? statusFilter.value || undefined : undefined,
    });
  } catch (e) {
    error.value = errorMessage(e, "Não foi possível carregar as aulas.");
  } finally {
    loading.value = false;
  }
}

async function loadMakeups(page = 1) {
  makeupLoading.value = true;
  makeupError.value = "";

  try {
    const result = await listMakeupClasses({ page, limit: 15 });
    makeups.value = result.makeupClasses;
    summary.value = result.summary;
  } catch (e) {
    makeupError.value = errorMessage(e, "Não foi possível carregar as reposições.");
  } finally {
    makeupLoading.value = false;
  }
}

function changePage(page: number) {
  loadLessons(page);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

watch(tab, (value) => {
  if (value === "makeup") {
    if (!makeups.value) loadMakeups();
    return;
  }
  lessons.value = null;
  statusFilter.value = "";
  loadLessons();
});

watch(statusFilter, () => loadLessons());

onMounted(() => {
  if (tab.value === "makeup") loadMakeups();
  else loadLessons();
});
</script>

<style scoped>
.filters {
  flex-wrap: wrap;
}

.select {
  width: auto;
  min-width: 200px;
  min-height: 40px;
  padding: 6px 12px;
  font-size: 0.9rem;
}

.dimmed {
  opacity: 0.55;
  transition: opacity 0.15s;
}

.makeup-summary {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (min-width: 768px) {
  .makeup-summary {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.summary-item {
  display: flex;
  flex-direction: column;
  padding: 16px;
}

.summary-value {
  font-size: 1.5rem;
  font-weight: 800;
}

.summary-value small {
  font-size: 0.95rem;
  color: var(--text-soft);
  font-weight: 600;
}

.summary-label {
  color: var(--text-muted);
  font-size: 0.82rem;
}

.makeup-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 12px;
  align-items: center;
  padding: 14px 18px;
}

.makeup-row > .badge {
  grid-column: 2;
  justify-self: start;
}

@media (min-width: 640px) {
  .makeup-row {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }

  .makeup-row > .badge {
    grid-column: auto;
  }
}

.makeup-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--info-soft);
  color: var(--info);
}

.makeup-title {
  font-weight: 700;
}

.makeup-help {
  border-top: 1px solid var(--border);
}
</style>
