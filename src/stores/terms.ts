import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { acceptTerms, getTerms } from "@/lib/portal";
import type { TermsStatus } from "@/lib/types";

/**
 * Estado do aceite dos Termos de Uso.
 * Falha de rede ao consultar NÃO bloqueia o aluno (o status fica desconhecido
 * e é consultado de novo na próxima navegação).
 */
export const useTermsStore = defineStore("terms", () => {
  const status = ref<TermsStatus | null>(null);
  const loading = ref(false);

  const needsAcceptance = computed(() => status.value?.requires_acceptance === true);

  async function load(force = false) {
    if (status.value && !force) return status.value;

    try {
      status.value = await getTerms();
    } catch {
      status.value = null;
    }

    return status.value;
  }

  async function accept() {
    loading.value = true;

    try {
      status.value = await acceptTerms();
    } finally {
      loading.value = false;
    }
  }

  function reset() {
    status.value = null;
  }

  return { status, loading, needsAcceptance, load, accept, reset };
});
