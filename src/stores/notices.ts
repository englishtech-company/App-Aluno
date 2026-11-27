import { defineStore } from "pinia";
import { computed, ref } from "vue";
import type { IconName } from "@/components/AppIcon.vue";
import { formatTime, parseDate, relativeDay } from "@/lib/format";
import { getDashboard } from "@/lib/portal";
import type { Dashboard } from "@/lib/types";
import type { Tone } from "@/lib/format";

export type Notice = {
  id: string;
  tone: Tone;
  icon: IconName;
  title: string;
  text: string;
  to: { name: string; params?: Record<string, string | number> };
};

const DAY_MS = 86_400_000;
const STALE_MS = 60_000;

/** Avisos derivados dos dados do aluno: somem sozinhos quando a pendência é resolvida. */
function buildNotices(dashboard: Dashboard): Notice[] {
  const notices: Notice[] = [];
  const { financial } = dashboard;

  if (financial.overdue_count > 0) {
    const plural = financial.overdue_count > 1;
    notices.push({
      id: "overdue",
      tone: "danger",
      icon: "alert",
      title: plural ? `${financial.overdue_count} mensalidades vencidas` : "Mensalidade vencida",
      text: "Toque para ver os detalhes e regularizar.",
      to: { name: "Financial" },
    });
  }

  const charge = financial.next_charge;
  const due = parseDate(charge?.due_date);
  if (charge && due && due.getTime() >= Date.now() - DAY_MS && due.getTime() - Date.now() <= 5 * DAY_MS) {
    notices.push({
      id: `due-${charge.id}`,
      tone: "warning",
      icon: "wallet",
      title: `Mensalidade vence ${relativeDay(charge.due_date).toLowerCase()}`,
      text: "Confira o valor e a forma de pagamento.",
      to: { name: "ChargeDetail", params: { id: charge.id } },
    });
  }

  for (const lesson of dashboard.next_lessons) {
    const start = parseDate(lesson.class_datetime);
    if (start && start.getTime() > Date.now() && start.getTime() - Date.now() <= DAY_MS) {
      notices.push({
        id: `lesson-${lesson.id}`,
        tone: "info",
        icon: "calendar",
        title: `Aula ${relativeDay(lesson.class_datetime).toLowerCase()} às ${formatTime(lesson.class_datetime)}`,
        text: lesson.topic,
        to: { name: "Lessons" },
      });
    }
  }

  return notices;
}

export const useNoticesStore = defineStore("notices", () => {
  const notices = ref<Notice[]>([]);
  const loadedAt = ref(0);

  const count = computed(() => notices.value.length);

  async function load(force = false) {
    if (!force && Date.now() - loadedAt.value < STALE_MS) return;

    loadedAt.value = Date.now();

    try {
      notices.value = buildNotices(await getDashboard());
    } catch {
      // sem rede: mantém os avisos anteriores
    }
  }

  function reset() {
    notices.value = [];
    loadedAt.value = 0;
  }

  return { notices, count, load, reset };
});
