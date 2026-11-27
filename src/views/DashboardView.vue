<template>
  <div class="page">
    <header class="greeting">
      <div>
        <p class="greeting-eyebrow">
          <AppIcon :name="greeting.icon" :size="16" />
          {{ greeting.text }},
        </p>
        <h1>{{ firstName(dashboard?.student.name ?? auth.user?.name) }}</h1>
      </div>
      <p v-if="dashboard?.plan?.plan" class="greeting-plan">
        <AppIcon name="graduation" :size="16" />
        {{ dashboard.plan.plan.name }}
        <template v-if="dashboard.plan.workload"> · {{ dashboard.plan.workload.name }}</template>
      </p>
    </header>

    <ErrorState v-if="error" :message="error" :retry="load" />

    <!-- Alerta de pendência financeira -->
    <RouterLink
      v-if="dashboard && dashboard.financial.overdue_count > 0"
      :to="{ name: 'Financial' }"
      class="alert alert-danger overdue-alert"
    >
      <AppIcon name="alert" :size="18" />
      <span>
        Você tem <strong>{{ dashboard.financial.overdue_count }}</strong>
        {{ dashboard.financial.overdue_count === 1 ? "mensalidade vencida" : "mensalidades vencidas" }}.
        Toque para ver os detalhes.
      </span>
      <AppIcon name="chevron-right" :size="18" class="push" />
    </RouterLink>

    <!-- Indicadores -->
    <section class="stats" aria-label="Resumo">
      <template v-if="loading && !dashboard">
        <div v-for="n in 4" :key="n" class="card stat"><div class="skeleton" style="height: 64px" /></div>
      </template>
      <template v-else-if="dashboard">
        <RouterLink :to="{ name: 'Lessons' }" class="card stat">
          <span class="stat-icon tone-brand"><AppIcon name="calendar" /></span>
          <span class="stat-value tabular">{{ dashboard.lessons.upcoming }}</span>
          <span class="stat-label">Próximas aulas</span>
        </RouterLink>
        <RouterLink :to="{ name: 'Lessons', query: { tab: 'past' } }" class="card stat">
          <span class="stat-icon tone-success"><AppIcon name="check-circle" /></span>
          <span class="stat-value tabular">{{ dashboard.lessons.completed }}</span>
          <span class="stat-label">Aulas concluídas</span>
        </RouterLink>
        <RouterLink :to="{ name: 'Lessons', query: { tab: 'makeup' } }" class="card stat">
          <span class="stat-icon tone-info"><AppIcon name="repeat" /></span>
          <span class="stat-value tabular">{{ dashboard.makeup.remaining }}</span>
          <span class="stat-label">Reposições restantes</span>
        </RouterLink>
        <RouterLink :to="{ name: 'Library' }" class="card stat">
          <span class="stat-icon tone-warning"><AppIcon name="book" /></span>
          <span class="stat-value tabular">{{ dashboard.library_count }}</span>
          <span class="stat-label">Materiais</span>
        </RouterLink>
      </template>
    </section>

    <div class="grid grid-main-aside">
      <!-- Próximas aulas -->
      <section class="card">
        <div class="card-head">
          <h2>Próximas aulas</h2>
          <RouterLink :to="{ name: 'Lessons' }" class="btn btn-ghost btn-sm">
            Ver todas <AppIcon name="arrow-right" :size="16" />
          </RouterLink>
        </div>
        <SkeletonList v-if="loading && !dashboard" :rows="3" />
        <ul v-else-if="dashboard?.next_lessons.length" class="list">
          <li v-for="lesson in dashboard.next_lessons" :key="lesson.id">
            <LessonRow :lesson="lesson" />
          </li>
        </ul>
        <EmptyState
          v-else-if="dashboard"
          icon="calendar"
          title="Nenhuma aula agendada"
          text="Quando a escola agendar suas próximas aulas, elas aparecem aqui."
        />
      </section>

      <div class="aside">
        <!-- Financeiro -->
        <section class="card">
          <div class="card-head">
            <h2>Financeiro</h2>
            <RouterLink :to="{ name: 'Financial' }" class="btn btn-ghost btn-sm">
              Detalhes <AppIcon name="arrow-right" :size="16" />
            </RouterLink>
          </div>
          <div class="card-body">
            <div v-if="loading && !dashboard" class="skeleton" style="height: 88px" />
            <template v-else-if="dashboard">
              <template v-if="dashboard.financial.next_charge">
                <p class="muted small">Próximo vencimento</p>
                <p class="due-amount tabular">{{ formatMoney(dashboard.financial.next_charge.total_due) }}</p>
                <div class="due-meta">
                  <span class="muted small">{{ formatDate(dashboard.financial.next_charge.due_date) }}</span>
                  <StatusBadge v-bind="chargeStatus(dashboard.financial.next_charge.status)" />
                </div>
                <p v-if="dashboard.financial.open_count > 1" class="soft small total-open">
                  Total em aberto: <strong class="tabular">{{ formatMoney(dashboard.financial.total_due) }}</strong>
                  ({{ dashboard.financial.open_count }} mensalidades)
                </p>
              </template>
              <div v-else class="all-good">
                <span class="stat-icon tone-success"><AppIcon name="check" /></span>
                <div>
                  <p><strong>Tudo em dia!</strong></p>
                  <p class="muted small">Nenhuma mensalidade em aberto.</p>
                </div>
              </div>
            </template>
          </div>
        </section>

        <!-- Professor / plano -->
        <section v-if="dashboard" class="card">
          <div class="card-head"><h2>Seu curso</h2></div>
          <ul class="list info-list">
            <li>
              <span class="info-icon"><AppIcon name="user" :size="18" /></span>
              <div>
                <p class="soft small">Professor(a)</p>
                <p class="info-value">{{ dashboard.teacher?.name ?? "A definir" }}</p>
              </div>
            </li>
            <li>
              <span class="info-icon"><AppIcon name="graduation" :size="18" /></span>
              <div>
                <p class="soft small">Plano</p>
                <p class="info-value">
                  {{ dashboard.plan?.plan?.name ?? "—" }}
                  <span v-if="dashboard.plan?.workload" class="muted">
                    · {{ dashboard.plan.workload.name }}
                  </span>
                </p>
              </div>
            </li>
            <li>
              <span class="info-icon"><AppIcon name="calendar" :size="18" /></span>
              <div>
                <p class="soft small">Vigência</p>
                <p class="info-value">
                  {{ formatDate(dashboard.student.start_date) }} até {{ formatDate(dashboard.student.end_date) }}
                </p>
              </div>
            </li>
          </ul>
        </section>

        <!-- Atalhos -->
        <nav class="shortcuts" aria-label="Atalhos">
          <RouterLink :to="{ name: 'Documents' }" class="card shortcut">
            <AppIcon name="file" />
            <span>Meus documentos</span>
            <AppIcon name="chevron-right" :size="18" class="push" />
          </RouterLink>
          <RouterLink :to="{ name: 'Profile' }" class="card shortcut">
            <AppIcon name="user" />
            <span>Meus dados</span>
            <AppIcon name="chevron-right" :size="18" class="push" />
          </RouterLink>
        </nav>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import AppIcon, { type IconName } from "@/components/AppIcon.vue";
import EmptyState from "@/components/EmptyState.vue";
import ErrorState from "@/components/ErrorState.vue";
import LessonRow from "@/components/LessonRow.vue";
import SkeletonList from "@/components/SkeletonList.vue";
import StatusBadge from "@/components/StatusBadge.vue";
import { errorMessage } from "@/lib/api";
import { chargeStatus, firstName, formatDate, formatMoney } from "@/lib/format";
import { getDashboard } from "@/lib/portal";
import type { Dashboard } from "@/lib/types";
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();

const dashboard = ref<Dashboard | null>(null);
const loading = ref(true);
const error = ref("");

const greeting = computed<{ text: string; icon: IconName }>(() => {
  const hour = new Date().getHours();
  if (hour < 12) return { text: "Bom dia", icon: "sun" };
  if (hour < 18) return { text: "Boa tarde", icon: "sunset" };
  return { text: "Boa noite", icon: "moon" };
});

async function load() {
  loading.value = true;
  error.value = "";

  try {
    dashboard.value = await getDashboard();
  } catch (e) {
    error.value = errorMessage(e, "Não foi possível carregar o resumo.");
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<style scoped>
.greeting {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
}

.greeting-eyebrow {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-muted);
  font-weight: 500;
}

.greeting-eyebrow svg {
  color: var(--brand);
}

.greeting h1 {
  font-size: 1.6rem;
  font-weight: 800;
}

@media (min-width: 768px) {
  .greeting h1 {
    font-size: 2rem;
  }
}

.greeting-plan {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--brand-soft);
  color: var(--brand);
  font-weight: 600;
  font-size: 0.85rem;
}

.overdue-alert {
  align-items: center;
}

.push {
  margin-left: auto;
  flex-shrink: 0;
}

/* Indicadores */
.stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (min-width: 900px) {
  .stats {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
  }
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 16px;
  transition: border-color 0.15s, transform 0.15s;
}

a.stat:hover {
  border-color: var(--brand);
}

.stat-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  margin-bottom: 8px;
  flex-shrink: 0;
}

.stat-value {
  font-size: 1.6rem;
  font-weight: 800;
  line-height: 1.1;
}

.stat-label {
  color: var(--text-muted);
  font-size: 0.82rem;
  font-weight: 500;
}

/* Coluna lateral */
.aside {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.due-amount {
  font-size: 1.75rem;
  font-weight: 800;
  margin: 2px 0 6px;
}

.due-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.total-open {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed var(--border);
}

.all-good {
  display: flex;
  align-items: center;
  gap: 12px;
}

.all-good .stat-icon {
  margin: 0;
}

.info-list li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 18px;
}

.info-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--surface-muted);
  border: 1px solid var(--border);
  color: var(--text-muted);
  flex-shrink: 0;
}

.info-value {
  font-weight: 600;
}

.shortcuts {
  display: grid;
  gap: 12px;
}

.shortcut {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  font-weight: 600;
  color: var(--text);
}

.shortcut > svg:first-child {
  color: var(--brand);
}

.shortcut:hover {
  border-color: var(--brand);
}
</style>
