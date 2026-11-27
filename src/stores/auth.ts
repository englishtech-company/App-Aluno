import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { api, getToken, setToken } from "@/lib/api";
import type { AuthUser } from "@/lib/types";
import { clearCovers } from "@/lib/thumbnails";
import { useNoticesStore } from "@/stores/notices";
import { useTermsStore } from "@/stores/terms";

const STUDENT_ROLE = "student";

type LoginResponse = {
  token: string;
  user: AuthUser;
};

type MeResponse = {
  user: AuthUser;
};

export class NotStudentError extends Error {
  constructor() {
    super("Esta área é exclusiva para alunos. Use o painel administrativo para outros perfis.");
  }
}

function isStudent(user: AuthUser | null | undefined): boolean {
  return Boolean(user?.roles?.includes(STUDENT_ROLE));
}

export const useAuthStore = defineStore("auth", () => {
  const user = ref<AuthUser | null>(null);
  const token = ref<string | null>(getToken());
  const loading = ref(false);
  const bootstrapped = ref(false);

  const isAuthenticated = computed(() => Boolean(token.value && user.value));

  function clearSession() {
    useTermsStore().reset();
    useNoticesStore().reset();
    void clearCovers();
    token.value = null;
    user.value = null;
    setToken(null);
  }

  async function revokeToken() {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {
      // token já inválido ou rede indisponível — sessão local é limpa de qualquer forma
    }
  }

  async function login(email: string, password: string) {
    loading.value = true;

    try {
      const response = await api<LoginResponse>("/auth/login", {
        method: "POST",
        body: { email, password },
        auth: false,
      });

      token.value = response.token;
      setToken(response.token);

      if (!isStudent(response.user)) {
        await revokeToken();
        clearSession();
        throw new NotStudentError();
      }

      user.value = response.user;
      bootstrapped.value = true;
      return response.user;
    } finally {
      loading.value = false;
    }
  }

  async function fetchMe() {
    if (!token.value) {
      user.value = null;
      bootstrapped.value = true;
      return null;
    }

    try {
      const response = await api<MeResponse>("/auth/me");

      if (!isStudent(response.user)) {
        await revokeToken();
        clearSession();
        return null;
      }

      user.value = response.user;
      return user.value;
    } catch {
      clearSession();
      return null;
    } finally {
      bootstrapped.value = true;
    }
  }

  async function logout() {
    if (token.value) {
      await revokeToken();
    }
    clearSession();
  }

  return {
    user,
    token,
    loading,
    bootstrapped,
    isAuthenticated,
    login,
    fetchMe,
    logout,
    clearSession,
  };
});
