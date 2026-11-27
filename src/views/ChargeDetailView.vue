<template>
  <div class="page">
    <RouterLink :to="{ name: 'Financial' }" class="back-link">
      <AppIcon name="chevron-left" :size="18" /> Voltar ao financeiro
    </RouterLink>

    <ErrorState v-if="error" :message="error" :retry="load" />

    <template v-else-if="charge">
      <section class="card hero">
        <div class="hero-top">
          <div>
            <p class="muted small">Mensalidade</p>
            <h1>Vencimento {{ formatDate(charge.due_date) }}</h1>
          </div>
          <StatusBadge v-bind="chargeStatus(charge.status)" />
        </div>

        <div class="hero-amounts">
          <div>
            <p class="muted small">Valor da mensalidade</p>
            <p class="amount tabular">{{ formatMoney(charge.expected_amount) }}</p>
          </div>
          <div v-if="isOpen">
            <p class="muted small">Valor atualizado hoje</p>
            <p class="amount amount-due tabular">{{ formatMoney(charge.total_due) }}</p>
          </div>
        </div>
      </section>

      <div class="grid grid-2">
        <section class="card">
          <div class="card-head"><h2>Composição</h2></div>
          <table class="breakdown tabular">
            <thead>
              <tr>
                <th scope="col"><span class="sr-only">Item</span></th>
                <th scope="col">Pago</th>
                <th scope="col">Em aberto</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Valor principal</th>
                <td>{{ formatMoney(charge.summary.principal.paid_amount) }}</td>
                <td>{{ formatMoney(charge.summary.principal.remaining_amount) }}</td>
              </tr>
              <tr>
                <th scope="row">Multa</th>
                <td>{{ formatMoney(charge.summary.late_fee.paid_amount) }}</td>
                <td>{{ formatMoney(charge.summary.late_fee.remaining_amount) }}</td>
              </tr>
              <tr>
                <th scope="row">Juros</th>
                <td>{{ formatMoney(charge.summary.interest.paid_amount) }}</td>
                <td>{{ formatMoney(charge.summary.interest.remaining_amount) }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Total em aberto</th>
                <td></td>
                <td>{{ formatMoney(charge.total_due) }}</td>
              </tr>
            </tfoot>
          </table>
        </section>

        <section class="card">
          <div class="card-head"><h2>Pagamentos</h2></div>
          <ul v-if="charge.payments.length" class="list">
            <li v-for="payment in charge.payments" :key="payment.id" class="payment-row">
              <span class="payment-icon"><AppIcon name="check" :size="18" /></span>
              <div>
                <p class="payment-amount tabular">{{ formatMoney(payment.amount) }}</p>
                <p class="muted small">{{ formatDate(payment.paid_at) }}</p>
              </div>
            </li>
          </ul>
          <EmptyState v-else icon="receipt" title="Nenhum pagamento registrado" />
        </section>
      </div>

      <PixPaymentCard v-if="isOpen" :charge-id="charge.id" @paid="onPaid" />

    </template>

    <div v-else class="card card-body">
      <div class="skeleton" style="height: 140px" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import AppIcon from "@/components/AppIcon.vue";
import EmptyState from "@/components/EmptyState.vue";
import ErrorState from "@/components/ErrorState.vue";
import PixPaymentCard from "@/components/PixPaymentCard.vue";
import StatusBadge from "@/components/StatusBadge.vue";
import { useNoticesStore } from "@/stores/notices";
import { errorMessage } from "@/lib/api";
import { chargeStatus, formatDate, formatMoney } from "@/lib/format";
import { getCharge } from "@/lib/portal";
import type { ChargeDetail } from "@/lib/types";

const route = useRoute();
const notices = useNoticesStore();

const charge = ref<ChargeDetail | null>(null);
const error = ref("");

const isOpen = computed(() =>
  ["open", "partial", "overdue", "partial_overdue"].includes(charge.value?.status ?? "")
);

async function load() {
  error.value = "";
  charge.value = null;

  try {
    charge.value = await getCharge(Number(route.params.id));
  } catch (e) {
    error.value = errorMessage(e, "Não foi possível carregar a mensalidade.");
  }
}

function onPaid(updated: ChargeDetail) {
  charge.value = updated;
  notices.load(true);
}

watch(() => route.params.id, load, { immediate: true });
</script>

<style scoped>
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--brand);
  font-weight: 600;
  font-size: 0.9rem;
  align-self: flex-start;
}

.hero {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.hero-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.hero h1 {
  font-size: 1.35rem;
  font-weight: 800;
}

.hero-amounts {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 40px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
}

.amount {
  font-size: 1.5rem;
  font-weight: 800;
}

.amount-due {
  color: var(--brand);
}

.breakdown {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.breakdown th,
.breakdown td {
  padding: 12px 18px;
  text-align: right;
}

.breakdown th[scope="row"] {
  text-align: left;
  font-weight: 600;
}

.breakdown thead th {
  font-size: 0.78rem;
  color: var(--text-soft);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding-bottom: 4px;
}

.breakdown tbody tr + tr {
  border-top: 1px solid var(--border);
}

.breakdown tfoot {
  border-top: 2px solid var(--border-strong);
  font-weight: 800;
}

.payment-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 18px;
}

.payment-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--success-soft);
  color: var(--success);
}

.payment-amount {
  font-weight: 700;
}

.alert > svg {
  flex-shrink: 0;
  margin-top: 2px;
}
</style>
