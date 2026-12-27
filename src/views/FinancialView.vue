<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>Financeiro</h1>
        <p>Suas mensalidades, vencimentos e pagamentos.</p>
      </div>
    </header>

    <!-- Resumo -->
    <section class="summary" aria-label="Resumo financeiro">
      <div class="tile tile-wine circuit summary-main">
        <p class="eyebrow tile-soft">Total em aberto</p>
        <div v-if="!summary" class="skeleton" style="height: 48px; width: 60%" />
        <p v-else class="summary-total display tabular">{{ formatMoney(summary.total_due) }}</p>
        <p v-if="summary" class="summary-sub">
          <span v-if="summary.open_count === 0" class="all-paid">
            <AppIcon name="check-circle" :size="16" /> Nenhuma mensalidade pendente
          </span>
          <template v-else>
            {{ summary.open_count }} {{ summary.open_count === 1 ? "mensalidade" : "mensalidades" }} em aberto
            <span v-if="summary.overdue_count" class="late-chip">{{ summary.overdue_count }} vencida(s)</span>
          </template>
        </p>
      </div>

      <RouterLink
        v-if="summary?.next_charge"
        :to="{ name: 'ChargeDetail', params: { id: summary.next_charge.id } }"
        class="tile tile-butter circuit summary-next"
      >
        <p class="eyebrow tile-soft">Próximo vencimento</p>
        <p class="summary-next-date display">{{ formatDate(summary.next_charge.due_date) }}</p>
        <div class="summary-next-foot">
          <span class="tabular">{{ formatMoney(summary.next_charge.total_due) }}</span>
          <StatusBadge v-bind="chargeStatus(summary.next_charge.status)" tilt />
        </div>
      </RouterLink>
    </section>

    <SegmentedTabs v-model="filter" :options="filters" />

    <section class="card">
      <div v-if="error" class="card-body"><ErrorState :message="error" :retry="() => load()" /></div>
      <SkeletonList v-else-if="loading && !charges" />
      <template v-else-if="charges?.data.length">
        <ul class="list" :class="{ dimmed: loading }">
          <li v-for="charge in charges.data" :key="charge.id">
            <RouterLink :to="{ name: 'ChargeDetail', params: { id: charge.id } }" class="charge-row">
              <DateLeaf :value="charge.due_date" :tone="leafTone(charge)" />
              <div class="charge-info">
                <p class="charge-title">{{ monthLabel(charge.due_date) }}</p>
                <p class="muted small">Vence em {{ formatDate(charge.due_date) }}</p>
              </div>
              <div class="charge-amount">
                <p class="tabular charge-value">{{ formatMoney(isOpen(charge) ? charge.total_due : charge.expected_amount) }}</p>
                <StatusBadge v-bind="chargeStatus(charge.status)" tilt />
              </div>
              <AppIcon name="chevron-right" :size="18" class="soft chevron" />
            </RouterLink>
          </li>
        </ul>
        <PagerControl :page="charges.current_page" :last-page="charges.last_page" @change="load" />
      </template>
      <EmptyState
        v-else-if="charges"
        icon="wallet"
        :title="filter === 'pending' ? 'Nenhuma pendência' : 'Nenhuma mensalidade encontrada'"
        :text="filter === 'pending' ? 'Você está em dia com suas mensalidades.' : ''"
      />
    </section>

    <p class="soft small help">
      Dúvidas sobre valores ou formas de pagamento? Fale com o setor financeiro da escola.
    </p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import DateLeaf from "@/components/DateLeaf.vue";
import EmptyState from "@/components/EmptyState.vue";
import ErrorState from "@/components/ErrorState.vue";
import PagerControl from "@/components/PagerControl.vue";
import SegmentedTabs from "@/components/SegmentedTabs.vue";
import SkeletonList from "@/components/SkeletonList.vue";
import StatusBadge from "@/components/StatusBadge.vue";
import { errorMessage } from "@/lib/api";
import { chargeStatus, formatDate, formatMoney, parseDate } from "@/lib/format";
import { listCharges } from "@/lib/portal";
import type { Charge, FinancialSummary, Paginated } from "@/lib/types";

const filters = [
  { value: "", label: "Todas" },
  { value: "pending", label: "Pendentes" },
  { value: "paid", label: "Pagas" },
];

const filter = ref("");
const charges = ref<Paginated<Charge> | null>(null);
const summary = ref<FinancialSummary | null>(null);
const loading = ref(false);
const error = ref("");

const OPEN = ["open", "partial", "overdue", "partial_overdue"];
const isOpen = (charge: Charge) => OPEN.includes(charge.status);

function leafTone(charge: Charge) {
  if (!isOpen(charge)) return "muted" as const;
  return chargeStatus(charge.status).tone === "danger" ? ("light" as const) : ("brand" as const);
}

function monthLabel(value: string | null) {
  const date = parseDate(value);
  if (!date) return "—";
  const label = date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

async function load(page = 1) {
  loading.value = true;
  error.value = "";

  try {
    const result = await listCharges({ page, limit: 12, status: filter.value || undefined });
    charges.value = result.charges;
    summary.value = result.summary;
  } catch (e) {
    error.value = errorMessage(e, "Não foi possível carregar as mensalidades.");
  } finally {
    loading.value = false;
  }
}

watch(filter, () => load());
onMounted(load);
</script>

<style scoped>
.summary {
  display: grid;
  gap: 12px;
}

@media (min-width: 768px) {
  .summary {
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
    gap: 16px;
  }
}

.summary-main {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 22px;
}

.summary-main .skeleton {
  opacity: 0.3;
}

.summary-total {
  font-size: 3rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.05em;
  margin: 4px 0;
}

.summary-sub {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  font-weight: 600;
}

.late-chip {
  padding: 2px 10px;
  border-radius: 999px;
  background: #e8465f;
  color: #fff;
  font-size: 0.78rem;
  font-weight: 800;
}

.all-paid {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.summary-next {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 6px;
  padding: 22px;
  transition: transform 0.15s;
}

.summary-next:active {
  transform: scale(0.98);
}

.summary-next-date {
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.summary-next-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 800;
}

.charge-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  padding-block: 14px;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  transition: background-color 0.15s;
}

.charge-row:hover {
  background: var(--surface-muted);
}

.charge-title {
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.charge-value {
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.charge-amount {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  font-weight: 700;
}

.chevron {
  display: none;
}

@media (min-width: 640px) {
  .chevron {
    display: block;
  }
}

.dimmed {
  opacity: 0.55;
}

.help {
  text-align: center;
}
</style>
