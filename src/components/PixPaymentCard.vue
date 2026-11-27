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
      <p class="muted small">Escaneie o QR Code no app do seu banco.</p>

      <img :src="pix.qr_image" alt="QR Code PIX" class="pix-qr" width="220" height="220" />

      <div class="pix-copy">
        <label for="pix-code" class="small muted">PIX copia e cola</label>
        <textarea id="pix-code" class="input pix-code" :value="pix.copy_paste" readonly rows="3" />
        <button type="button" class="btn btn-outline btn-block" @click="copy">
          <AppIcon :name="copied ? 'check' : 'file'" :size="18" />
          {{ copied ? "Código copiado" : "Copiar código" }}
        </button>
      </div>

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
import { onMounted, ref } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import ErrorState from "@/components/ErrorState.vue";
import { errorMessage } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { confirmPixDemo, getPix } from "@/lib/portal";
import { notify } from "@/lib/toast";
import type { ChargeDetail, PixPayment } from "@/lib/types";

const props = defineProps<{ chargeId: number }>();
const emit = defineEmits<{ paid: [charge: ChargeDetail] }>();

const pix = ref<PixPayment | null>(null);
const loading = ref(true);
const error = ref("");
const paying = ref(false);
const copied = ref(false);

async function load() {
  loading.value = true;
  error.value = "";

  try {
    pix.value = await getPix(props.chargeId);
  } catch (e) {
    error.value = errorMessage(e, "Não foi possível carregar o PIX.");
  } finally {
    loading.value = false;
  }
}

async function copy() {
  if (!pix.value) return;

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
