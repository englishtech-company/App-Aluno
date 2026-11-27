<template>
  <div class="terms-page">
    <main class="terms-card card">
      <header class="terms-head">
        <img src="/brand/iconewhite.png" alt="" width="44" height="44" class="terms-logo" />
        <div>
          <h1>{{ term?.title ?? "Termos de Uso" }}</h1>
          <p v-if="term" class="muted small">
            Versão {{ term.version }}<template v-if="term.published_at">
              · publicada em {{ formatDate(term.published_at) }}</template>
          </p>
        </div>
      </header>

      <div v-if="loadingInitial" class="skeleton" style="height: 260px" />
      <ErrorState v-else-if="!term" message="Não foi possível carregar os termos." :retry="load" />

      <template v-else>
        <div v-if="mustAccept" class="alert alert-info">
          <AppIcon name="alert" :size="18" />
          <span>Para continuar usando a Área do Aluno, leia e aceite os termos abaixo.</span>
        </div>
        <div v-else class="alert alert-info">
          <AppIcon name="check-circle" :size="18" />
          <span>Você aceitou estes termos em {{ formatDate(terms.status?.accepted_at) }}.</span>
        </div>

        <div class="terms-scroll" tabindex="0" aria-label="Texto dos termos de uso">
          <TermsContent :content="term.content" />
        </div>

        <form v-if="mustAccept" class="terms-actions" @submit.prevent="submit">
          <label class="check">
            <input v-model="agreed" type="checkbox" />
            <span>Li e concordo com os Termos de Uso da plataforma.</span>
          </label>

          <p v-if="error" class="alert alert-danger" role="alert">{{ error }}</p>

          <button type="submit" class="btn btn-primary btn-block" :disabled="!agreed || terms.loading">
            <AppIcon v-if="terms.loading" name="refresh" :size="18" class="spin" />
            {{ terms.loading ? "Registrando..." : "Aceitar e continuar" }}
          </button>
          <button type="button" class="btn btn-ghost btn-block" @click="logout">Sair</button>
        </form>

        <RouterLink v-else :to="{ name: 'Profile' }" class="btn btn-outline btn-block">
          <AppIcon name="chevron-left" :size="16" /> Voltar ao perfil
        </RouterLink>
      </template>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppIcon from "@/components/AppIcon.vue";
import ErrorState from "@/components/ErrorState.vue";
import TermsContent from "@/components/TermsContent.vue";
import { formatDate } from "@/lib/format";
import { useAuthStore } from "@/stores/auth";
import { useTermsStore } from "@/stores/terms";

const terms = useTermsStore();
const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const agreed = ref(false);
const error = ref("");
const loadingInitial = ref(true);

const term = computed(() => terms.status?.term ?? null);
const mustAccept = computed(() => terms.needsAcceptance);

async function load() {
  loadingInitial.value = true;
  await terms.load(true);
  loadingInitial.value = false;
}

async function submit() {
  error.value = "";

  try {
    await terms.accept();
    const redirect = typeof route.query.redirect === "string" ? route.query.redirect : "";
    router.replace(redirect.startsWith("/") && !redirect.startsWith("//") ? redirect : { name: "Dashboard" });
  } catch {
    error.value = "Não foi possível registrar o aceite. Tente novamente.";
  }
}

async function logout() {
  await auth.logout();
  router.replace({ name: "Login" });
}

onMounted(load);
</script>

<style scoped>
.terms-page {
  min-height: 100dvh;
  display: grid;
  place-items: start center;
  padding: max(16px, env(safe-area-inset-top)) 16px 24px;
  background: var(--bg);
}

.terms-card {
  width: 100%;
  max-width: 720px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.terms-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.terms-head h1 {
  font-size: 1.15rem;
}

.terms-logo {
  border-radius: 12px;
  background: var(--brand);
}

.terms-scroll {
  max-height: 46dvh;
  overflow-y: auto;
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface-muted);
}

.terms-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.check {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.92rem;
  cursor: pointer;
}

.check input {
  width: 20px;
  height: 20px;
  margin-top: 1px;
  accent-color: var(--brand);
  flex-shrink: 0;
}
</style>
