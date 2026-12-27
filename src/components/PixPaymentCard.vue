<template>
  <section class="card pix">
    <div class="card-head">
      <h2>Pagar com PIX</h2>
      <span v-if="pix?.demo" class="badge tone-warning">Demonstração</span>
    </div>

    <div v-if="loading" class="card-body"><div class="skeleton" style="height: 260px" /></div>
    <ErrorState v-else-if="error" :message="error" :retry="load" />

    <div v-else-if="pix" class="card-body pix-body">
      <p class="pix-amount tabular">{{ formatMoney(pix.amount) }}</p>

      <template v-if="isExpired">
        <p class="muted small">Este PIX expirou. Gere um novo para pagar.</p>
        <button type="button" class="btn btn-primary btn-block" @click="load">
          <AppIcon name="refresh" :size="18" />
          Gerar novo PIX
        </button>
      </template>

      <p v-else-if="pix.status === 'review'" class="muted small">
        Recebemos seu pagamento e ele está em conferência. Se não for baixado em breve, fale com a secretaria.
      </p>

      <template v-else>
      <p class="muted small">Escaneie o QR Code no app do seu banco.</p>

      <img
        v-if="pix.qr_image"
        :src="pix.qr_image"
        alt="QR Code PIX"
        class="pix-qr"
        width="220"
        height="220"
      />

      <div class="pix-copy">
        <label for="pix-code" class="small muted">PIX copia e cola</label>
        <textarea id="pix-code" class="input pix-code" :value="pix.copy_paste ?? ''" readonly rows="3" />
        <button type="button" class="btn btn-outline btn-block" @click="copy">
          <AppIcon :name="copied ? 'check' : 'file'" :size="18" />
          {{ copied ? "Código copiado" : "Copiar código" }}
        </button>
      </div>

      <p v-if="!pix.demo" class="soft small pix-note">
        <AppIcon name="refresh" :size="14" class="spin" />
        Aguardando pagamento. A confirmação é automática, não precisa sair desta tela.
      </p>
      </template>

      <button
        v-if="pix.demo"
        type="button"
        class="btn btn-primary btn-block"
        :disabled="paying"
        @click="pay"
      >
        <AppIcon v-if="paying" name="refresh" :size="18" class="spin" />
        {{ paying ? "Registrando..." : "Paguei" }}
      </button>
      <p v-if="pix.demo" class="soft small pix-note">
        Exemplo: o botão "Paguei" dá baixa na mensalidade sem cobrança real. Será substituído pela
        confirmação automática do PIX.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import ErrorState from "@/components/ErrorState.vue";
import { errorMessage } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { confirmPixDemo, getPix, getPixStatus } from "@/lib/portal";
import { notify } from "@/lib/toast";
import type { ChargeDetail, PixPayment } from "@/lib/types";

const props = defineProps<{ chargeId: number }>();
const emit = defineEmits<{ paid: [charge: ChargeDetail] }>();

const pix = ref<PixPayment | null>(null);
const loading = ref(true);
const error = ref("");
const paying = ref(false);
const copied = ref(false);
const POLL_MS = 5000;
let timer: ReturnType<typeof setInterval> | null = null;

const isExpired = computed(() => {
  if (!pix.value || pix.value.demo) return false;
  if (["expired", "cancelled"].includes(pix.value.status)) return true;
  if (!pix.value.expires_at) return false;
  // expires_at vem no fuso do servidor (UTC)
  return new Date(pix.value.expires_at.replace(" ", "T") + "Z").getTime() <= Date.now();
});

function stopPolling() {
  if (timer) clearInterval(timer);
  timer = null;
}

async function poll() {
  if (!pix.value || pix.value.demo || isExpired.value) return stopPolling();

  try {
    const result = await getPixStatus(props.chargeId);

    if (result.status === "paid") {
      stopPolling();
      notify("Pagamento confirmado! Obrigado.");
      emit("paid", result.charge);
    } else if (result.status === "review") {
      stopPolling();
      pix.value = { ...pix.value, status: "review" };
    }
  } catch {
    // falha momentânea: tenta de novo no próximo ciclo
  }
}

function startPolling() {
  stopPolling();
  if (pix.value && !pix.value.demo && pix.value.status === "pending") {
    timer = setInterval(poll, POLL_MS);
  }
}

async function load() {
  loading.value = true;
  error.value = "";

  try {
    pix.value = await getPix(props.chargeId);
    startPolling();
  } catch (e) {
    error.value = errorMessage(e, "Não foi possível carregar o PIX.");
  } finally {
    loading.value = false;
  }
}

async function copy() {
  if (!pix.value?.copy_paste) return;

  try {
    await navigator.clipboard.writeText(pix.value.copy_paste);
  } catch {
    // fallback: seleciona o campo para o aluno copiar manualmente
    const field = document.getElementById("pix-code") as HTMLTextAreaElement | null;
    field?.select();
    document.execCommand("copy");
  }

  copied.value = true;
  setTimeout(() => (copied.value = false), 2500);
}

async function pay() {
  paying.value = true;

  try {
    const charge = await confirmPixDemo(props.chargeId);
    notify("Pagamento registrado! Obrigado.");
    emit("paid", charge);
  } catch (e) {
    notify(errorMessage(e, "Não foi possível registrar o pagamento."), "error");
  } finally {
    paying.value = false;
  }
}

onMounted(load);
onBeforeUnmount(stopPolling);
</script>

<style scoped>
.pix-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  text-align: center;
}

.pix-amount {
  font-size: 1.7rem;
  font-weight: 800;
}

.pix-qr {
  width: 220px;
  height: 220px;
  padding: 8px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: #fff;
}

.pix-copy {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  text-align: left;
}

.pix-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.75rem;
  resize: none;
  word-break: break-all;
}

.pix-note {
  max-width: 40ch;
}
</style>
