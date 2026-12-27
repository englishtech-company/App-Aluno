<template>
  <div class="page">
    <header class="hello rise" style="--i: 0">
      <div>
        <p class="eyebrow hello-eyebrow">
          <AppIcon :name="greeting.icon" :size="15" />
          {{ greeting.en }} · {{ greeting.pt }}
        </p>
        <h1>{{ firstName(dashboard?.student.name ?? auth.user?.name) }}</h1>
      </div>
      <p v-if="dashboard?.plan?.plan" class="hello-plan">
        {{ dashboard.plan.plan.name }}
        <template v-if="dashboard.plan.workload"> · {{ dashboard.plan.workload.name }}</template>
      </p>
    </header>

    <ErrorState v-if="error" :message="error" :retry="load" />

    <div class="board">
      <!-- Próxima aula: o bloco principal -->
      <div class="area-lesson rise" style="--i: 1">
        <div v-if="loading && !dashboard" class="tile tile-wine hero-skeleton"><div class="skeleton" /></div>

        <RouterLink v-else-if="nextLesson" :to="{ name: 'Lessons' }" class="tile tile-wine circuit hero">
          <div class="hero-top">
            <p class="eyebrow tile-soft">Próxima aula</p>
            <DateLeaf :value="nextLesson.class_datetime" tone="light" large />
          </div>

          <p class="hero-when display">{{ heroWhen }}</p>
          <p class="hero-time">
            <span class="time-chip tabular">{{ formatTime(nextLesson.class_datetime) || "--:--" }}</span>
            <span class="tile-soft">{{ formatWeekday(nextLesson.class_datetime) }}</span>
          </p>

          <div class="hero-foot">
            <div class="hero-info">
              <h2>{{ nextLesson.topic }}</h2>
              <p class="tile-soft">
                <template v-if="nextLesson.teacher">com {{ nextLesson.teacher.name }}</template>
                <template v-if="nextLesson.group_class"> · {{ nextLesson.group_class.name }}</template>
              </p>
            </div>
            <span class="hero-go" aria-hidden="true"><AppIcon name="arrow-right" :size="22" /></span>
          </div>
          <p v-if="laterCount > 0" class="hero-later tile-soft">
            + {{ laterCount }} {{ laterCount === 1 ? "aula" : "aulas" }} na sequência
          </p>
        </RouterLink>

        <div v-else class="tile tile-wine circuit hero hero-empty">
          <p class="eyebrow tile-soft">Próxima aula</p>
          <p class="hero-when display">Sem aulas agendadas</p>
          <p class="tile-soft">Quando a escola marcar suas próximas aulas, elas aparecem aqui.</p>
        </div>
      </div>

      <!-- Números -->
      <div class="area-stats stats rise" style="--i: 2">
        <template v-if="loading && !dashboard">
          <div class="tile tile-lilac stat-skeleton"><div class="skeleton" /></div>
          <div class="tile tile-butter stat-skeleton"><div class="skeleton" /></div>
        </template>
        <template v-else-if="dashboard">
          <RouterLink :to="{ name: 'Lessons', query: { tab: 'past' } }" class="tile tile-lilac circuit stat stat-done">
            <p class="eyebrow tile-soft">Aulas feitas</p>
            <p class="stat-value display tabular">
              {{ dashboard.lessons.completed }}<small>/{{ dashboard.lessons.total }}</small>
            </p>
            <ProgressPips :filled="dashboard.lessons.completed" :total="dashboard.lessons.total" />
          </RouterLink>

          <RouterLink :to="{ name: 'Library' }" class="tile tile-butter circuit stat stat-lib">
            <p class="eyebrow tile-soft">Biblioteca</p>
            <p class="stat-value display tabular">{{ dashboard.library_count }}</p>
            <p class="tile-soft stat-note">materiais para estudar</p>
          </RouterLink>

          <RouterLink :to="{ name: 'Lessons', query: { tab: 'makeup' } }" class="stat-makeup">
            <span class="makeup-icon"><AppIcon name="repeat" :size="18" /></span>
            <span>
              <strong class="tabular">{{ dashboard.makeup.remaining }}</strong>
              {{ dashboard.makeup.remaining === 1 ? "reposição restante" : "reposições restantes" }}
            </span>
            <AppIcon name="chevron-right" :size="18" class="push" />
          </RouterLink>
        </template>
      </div>

      <!-- Financeiro: ticket com picote -->
      <section class="area-fin rise" style="--i: 3" aria-label="Financeiro">
        <div v-if="loading && !dashboard" class="tile tile-paper ticket"><div class="skeleton" style="height: 190px" /></div>

        <div
          v-else-if="dashboard"
          class="tile tile-paper ticket"
          :class="dashboard.financial.next_charge ? (isLate ? 'ticket-late' : 'ticket-open') : 'ticket-ok'"
        >
          <template v-if="dashboard.financial.next_charge">
            <div class="ticket-main">
              <p class="eyebrow">Próximo vencimento</p>
              <p class="ticket-amount display tabular">{{ formatMoney(dashboard.financial.next_charge.total_due) }}</p>
              <p class="ticket-meta">
                <span class="muted">{{ formatDate(dashboard.financial.next_charge.due_date) }}</span>
                <StatusBadge v-bind="chargeStatus(dashboard.financial.next_charge.status)" tilt />
              </p>
              <RouterLink
                :to="{ name: 'ChargeDetail', params: { id: dashboard.financial.next_charge.id } }"
                class="btn btn-butter btn-block ticket-cta"
              >
                Pagar com PIX <AppIcon name="arrow-right" :size="18" />
              </RouterLink>
            </div>

            <div class="ticket-foot">
              <p class="small muted">
                <template v-if="dashboard.financial.open_count > 1">
                  <strong class="tabular">{{ formatMoney(dashboard.financial.total_due) }}</strong>
                  em {{ dashboard.financial.open_count }} mensalidades
                </template>
                <template v-else>Única mensalidade em aberto</template>
                <template v-if="dashboard.financial.overdue_count">
                  · <span class="late-note">{{ dashboard.financial.overdue_count }} vencida(s)</span>
                </template>
              </p>
              <RouterLink :to="{ name: 'Financial' }" class="ticket-link">Ver todas</RouterLink>
            </div>
          </template>

          <div v-else class="ticket-clear">
            <span class="clear-seal"><AppIcon name="check" :size="30" :stroke-width="2.6" /></span>
            <div>
              <p class="clear-title display">Tudo em dia</p>
              <p class="muted small">Nenhuma mensalidade em aberto.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Agenda -->
      <section class="area-agenda card rise" style="--i: 4">
        <div class="card-head">
          <h2>Agenda</h2>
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

      <!-- Curso -->
      <section v-if="dashboard" class="area-course card card-body rise" style="--i: 5">
        <CourseTrack :start="dashboard.student.start_date" :end="dashboard.student.end_date" />
        <dl class="course-facts">
          <div>
            <dt class="eyebrow">Professor(a)</dt>
            <dd>{{ dashboard.teacher?.name ?? "A definir" }}</dd>
          </div>
          <div>
            <dt class="eyebrow">Plano</dt>
            <dd>
              {{ dashboard.plan?.plan?.name ?? "—" }}
              <span v-if="dashboard.plan?.workload" class="muted">· {{ dashboard.plan.workload.name }}</span>
            </dd>
          </div>
        </dl>
      </section>

      <!-- Atalhos -->
      <nav class="area-short shortcuts rise" style="--i: 6" aria-label="Atalhos">
        <RouterLink :to="{ name: 'Documents' }" class="btn btn-outline">
          <AppIcon name="file" :size="18" /> Documentos
        </RouterLink>
        <RouterLink :to="{ name: 'Profile' }" class="btn btn-outline">
          <AppIcon name="user" :size="18" /> Meus dados
        </RouterLink>
      </nav>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import AppIcon, { type IconName } from "@/components/AppIcon.vue";
import CourseTrack from "@/components/CourseTrack.vue";
import DateLeaf from "@/components/DateLeaf.vue";
import EmptyState from "@/components/EmptyState.vue";
import ErrorState from "@/components/ErrorState.vue";
import LessonRow from "@/components/LessonRow.vue";
import ProgressPips from "@/components/ProgressPips.vue";
import SkeletonList from "@/components/SkeletonList.vue";
import StatusBadge from "@/components/StatusBadge.vue";
import { errorMessage } from "@/lib/api";
import {
  chargeStatus,
  firstName,
  formatDate,
  formatMoney,
  formatTime,
  formatWeekday,
  relativeDay,
} from "@/lib/format";
import { getDashboard } from "@/lib/portal";
import type { Dashboard } from "@/lib/types";
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();

const dashboard = ref<Dashboard | null>(null);
const loading = ref(true);
const error = ref("");

const greeting = computed<{ en: string; pt: string; icon: IconName }>(() => {
  const hour = new Date().getHours();
  if (hour < 12) return { en: "Good morning", pt: "Bom dia", icon: "sun" };
  if (hour < 18) return { en: "Good afternoon", pt: "Boa tarde", icon: "sunset" };
  return { en: "Good evening", pt: "Boa noite", icon: "moon" };
});

const nextLesson = computed(() => dashboard.value?.next_lessons[0] ?? null);
const laterCount = computed(() => Math.max(0, (dashboard.value?.next_lessons.length ?? 0) - 1));
const isLate = computed(() => (dashboard.value?.financial.overdue_count ?? 0) > 0);

const heroWhen = computed(() => {
  const when = relativeDay(nextLesson.value?.class_datetime);
  return /^\d{2}\//.test(when) ? formatWeekday(nextLesson.value?.class_datetime) : when;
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
/* ---------- Saudação ---------- */

.hello {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
}

.hello-eyebrow {
  display: flex;
  align-items: center;
  gap: 7px;
}

.hello-eyebrow svg {
  color: var(--brand);
}

.hello h1 {
  margin-top: 2px;
  font-size: 3.1rem;
  font-weight: 800;
  line-height: 0.95;
  letter-spacing: -0.045em;
}

.hello-plan {
  padding: 6px 14px;
  border-radius: 999px;
  border: 2px solid var(--border-strong);
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-muted);
}

@media (min-width: 768px) {
  .hello h1 {
    font-size: 4rem;
  }
}

/* ---------- Grade de blocos ---------- */

.board {
  display: grid;
  gap: 16px;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas:
    "lesson"
    "stats"
    "fin"
    "agenda"
    "course"
    "short";
}

@media (min-width: 1024px) {
  .board {
    gap: 20px;
    grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
    grid-template-areas:
      "lesson fin"
      "stats stats"
      "agenda course"
      "agenda short";
    align-items: stretch;
  }
}

.area-lesson { grid-area: lesson; display: flex; }
.area-stats { grid-area: stats; }
.area-fin { grid-area: fin; display: flex; }
.area-agenda { grid-area: agenda; align-self: start; }
.area-course { grid-area: course; align-self: start; }
.area-short { grid-area: short; align-self: start; }

.area-lesson > *,
.area-fin > * {
  flex: 1;
}

/* ---------- Bloco da próxima aula ---------- */

.hero {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 22px;
  min-height: 268px;
  transition: transform 0.15s;
}

a.hero:active {
  transform: scale(0.985);
}

.hero-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.hero-when {
  margin-top: -6px;
  font-size: 3rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.045em;
}

.hero-time {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  font-weight: 700;
}

.hero-time > span:last-child::first-letter {
  text-transform: uppercase;
}

.time-chip {
  padding: 4px 12px;
  border-radius: 12px;
  background: var(--butter);
  color: #1b1220;
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  box-shadow: 0 3px 0 var(--butter-edge);
}

.hero-foot {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
  padding-top: 22px;
}

.hero-info h2 {
  font-size: 1.3rem;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.hero-info p {
  margin-top: 2px;
  font-size: 0.9rem;
}

.hero-go {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  flex-shrink: 0;
}

.hero-later {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed rgba(255, 255, 255, 0.3);
  font-size: 0.82rem;
  font-weight: 600;
}

.hero-empty .hero-when {
  font-size: 2rem;
  margin: 6px 0;
}

.hero-skeleton {
  min-height: 268px;
}

.hero-skeleton .skeleton {
  height: 100%;
  min-height: 230px;
  opacity: 0.25;
}

/* ---------- Números ---------- */

.stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

@media (min-width: 1024px) {
  .stats {
    gap: 20px;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .stats .stat-makeup {
    grid-column: auto;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    text-align: left;
  }

  .stats .stat-makeup .push {
    display: none;
  }
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px;
  transition: transform 0.15s;
}

.stat:active {
  transform: scale(0.97);
}

.stat-skeleton {
  min-height: 150px;
}

.stat-skeleton .skeleton {
  height: 110px;
  opacity: 0.3;
}

.stat-value {
  font-size: 2.9rem;
  font-weight: 800;
  line-height: 0.95;
  letter-spacing: -0.05em;
}

.stat-value small {
  font-size: 1.2rem;
  letter-spacing: -0.02em;
  opacity: 0.55;
}

.stat-done .pips,
.stat-done :deep(.pips) {
  margin-top: auto;
}

.stat-note {
  margin-top: auto;
  font-size: 0.85rem;
}

.stat-makeup {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 18px;
  border: 2px dashed var(--border-strong);
  color: var(--text-muted);
  font-weight: 600;
}

.stat-makeup strong {
  color: var(--text);
  font-family: var(--font-display);
  font-size: 1.1rem;
}

.makeup-icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent);
}

.push {
  margin-left: auto;
  flex-shrink: 0;
}

/* ---------- Ticket financeiro ---------- */

.ticket {
  display: flex;
  flex-direction: column;
  padding: 0;
  border-top-width: 10px;
  border-radius: var(--radius-lg);
}

.ticket-open { border-top-color: var(--lilac); }
.ticket-late { border-top-color: var(--danger); }
.ticket-ok { border-top-color: var(--success); }

.ticket-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 22px 22px 20px;
}

.ticket-amount {
  font-size: 3.2rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.05em;
  margin: 4px 0 2px;
}

.ticket-late .ticket-amount {
  color: var(--danger);
}

.ticket-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 600;
}

.ticket-cta {
  margin-top: 18px;
}

.ticket-foot {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
  padding: 16px 22px 18px;
  border-top: 2px dashed var(--border-strong);
}

/* furos laterais do picote */
.ticket-foot::before,
.ticket-foot::after {
  content: "";
  position: absolute;
  top: -12px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--bg);
  border: 1px solid var(--border);
}

.ticket-foot::before { left: -12px; }
.ticket-foot::after { right: -12px; }

.late-note {
  color: var(--danger);
  font-weight: 700;
}

.ticket-link {
  color: var(--accent);
  font-weight: 700;
  font-size: 0.85rem;
  white-space: nowrap;
}

.ticket-clear {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 36px 22px;
  margin: auto 0;
}

.clear-seal {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--success-soft);
  color: var(--success);
  box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--success) 40%, transparent);
  transform: rotate(-8deg);
  flex-shrink: 0;
}

.clear-title {
  font-size: 1.7rem;
  font-weight: 800;
}

/* ---------- Curso ---------- */

.course-facts {
  display: grid;
  gap: 14px;
  margin: 20px 0 0;
  padding-top: 18px;
  border-top: 2px dashed var(--border-strong);
}

@media (min-width: 480px) {
  .course-facts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.course-facts dd {
  margin: 2px 0 0;
  font-weight: 700;
}

/* ---------- Atalhos ---------- */

.shortcuts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
</style>
