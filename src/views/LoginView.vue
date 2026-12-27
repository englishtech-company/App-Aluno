<template>
  <div class="login">
    <main class="login-card">
      <img src="/brand/logo-transparent.png" alt="EnglishTech" class="logo" width="361" height="427" />

      <div class="login-head">
        <p class="eyebrow">Hello · Olá</p>
        <h1 class="display">Área do aluno</h1>
        <p class="muted">Entre com seu e-mail e senha da escola.</p>
      </div>

      <div v-if="expired" class="alert alert-info">
        <AppIcon name="clock" :size="18" />
        <span>Sua sessão expirou. Entre novamente para continuar.</span>
      </div>

      <div v-if="error" class="alert alert-danger" role="alert">
        <AppIcon name="alert" :size="18" />
        <span>{{ error }}</span>
      </div>

      <form class="login-form" novalidate @submit.prevent="submit">
        <div class="field">
          <label for="email">E-mail</label>
          <input
            id="email"
            v-model.trim="email"
            class="input"
            type="email"
            autocomplete="username"
            inputmode="email"
            placeholder="voce@email.com"
            required
          />
        </div>

        <div class="field">
          <label for="password">Senha</label>
          <div class="password-wrap">
            <input
              id="password"
              v-model="password"
              class="input"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              placeholder="Sua senha"
              required
            />
            <button
              type="button"
              class="toggle-password"
              :aria-label="showPassword ? 'Ocultar senha' : 'Mostrar senha'"
              @click="showPassword = !showPassword"
            >
              <AppIcon :name="showPassword ? 'eye-off' : 'eye'" :size="18" />
            </button>
          </div>
        </div>

        <button type="submit" class="btn btn-primary btn-block" :disabled="auth.loading">
          <AppIcon v-if="auth.loading" name="refresh" :size="18" class="spin" />
          {{ auth.loading ? "Entrando..." : "Entrar" }}
        </button>
      </form>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppIcon from "@/components/AppIcon.vue";
import { useAuthStore } from "@/stores/auth";
import type { ApiError } from "@/lib/api";

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const email = ref("");
const password = ref("");
const showPassword = ref(false);
const error = ref("");

const expired = computed(() => route.query.expired === "1" && !error.value);

async function submit() {
  error.value = "";

  if (!email.value || !password.value) {
    error.value = "Informe e-mail e senha.";
    return;
  }

  try {
    await auth.login(email.value, password.value);
    const redirect = typeof route.query.redirect === "string" ? route.query.redirect : "";
    router.replace(redirect.startsWith("/") ? redirect : { name: "Dashboard" });
  } catch (e) {
    const status = (e as ApiError).status;
    error.value =
      status === 401 || status === 422
        ? "E-mail ou senha incorretos."
        : e instanceof Error
          ? e.message
          : "Não foi possível entrar.";
  }
}
</script>

<style scoped>
.login {
  min-height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(env(safe-area-inset-top) + 24px) 16px calc(env(safe-area-inset-bottom) + 24px);
  position: relative;
  background: #600123;
}

.login::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: var(--circuit-dark);
  background-size: 420px;
  opacity: 0.9;
  pointer-events: none;
}

/* Card sempre claro, mesmo no modo escuro: o logo vinho precisa de fundo claro. */
.login-card {
  --brand: #600123;
  --brand-strong: #4a011c;
  --surface: #ffffff;
  --field: #efecf3;
  --btn-bg: #600123;
  --btn-edge: #330011;
  --accent: #5d61d6;
  --accent-soft: #e7e8fd;
  --lilac: #c9ccfb;
  --surface-muted: #faf7f8;
  --border: #ece3e6;
  --border-strong: #ddd0d5;
  --text: #1f1a1c;
  --text-muted: #6d6367;
  --text-soft: #988d91;
  --danger: #b42318;
  --danger-soft: #fdeceb;
  --info: #3b4fc4;
  --info-soft: #eceefe;
  color-scheme: light;
  color: var(--text);

  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 32px 24px 28px;
  position: relative;
  border-radius: 32px;
  background: var(--surface);
  border-bottom: 8px solid var(--lilac, #c9ccfb);
  box-shadow: 0 24px 60px -24px rgba(20, 0, 8, 0.7);
}

@media (min-width: 480px) {
  .login-card {
    padding: 40px 36px 32px;
  }
}

.logo {
  width: 104px;
  height: auto;
  margin: 0 auto;
}

.login-head {
  text-align: center;
}

.login-head h1 {
  margin-top: 4px;
  font-size: 2.1rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
}

.login-head p {
  margin-top: 4px;
  font-size: 0.92rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.login-form .btn {
  margin-top: 4px;
  min-height: 50px;
}

.password-wrap {
  position: relative;
}

.password-wrap .input {
  padding-right: 48px;
}

.toggle-password {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--text-soft);
}

.toggle-password:hover {
  color: var(--brand);
}

.alert > svg {
  flex-shrink: 0;
  margin-top: 2px;
}
</style>
