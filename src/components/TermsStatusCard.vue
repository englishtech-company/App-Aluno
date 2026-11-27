<template>
  <section v-if="status?.term" class="card">
    <div class="card-head"><h2>Termos de uso</h2></div>
    <div class="card-body terms-status">
      <span class="terms-status-icon" :class="status.accepted ? 'tone-success' : 'tone-warning'">
        <AppIcon :name="status.accepted ? 'check-circle' : 'alert'" :size="20" />
      </span>
      <div class="terms-status-text">
        <p>
          <strong>{{ status.term.title }}</strong>
          <span class="muted"> · versão {{ status.term.version }}</span>
        </p>
        <p class="muted small">
          <template v-if="status.accepted">Aceito em {{ formatDate(status.accepted_at) }}</template>
          <template v-else>Aceite pendente</template>
        </p>
      </div>
      <RouterLink :to="{ name: 'Terms' }" class="btn btn-outline btn-sm">
        {{ status.accepted ? "Ler" : "Revisar" }}
      </RouterLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { storeToRefs } from "pinia";
import AppIcon from "@/components/AppIcon.vue";
import { formatDate } from "@/lib/format";
import { useTermsStore } from "@/stores/terms";

const { status } = storeToRefs(useTermsStore());
</script>

<style scoped>
.terms-status {
  display: flex;
  align-items: center;
  gap: 12px;
}

.terms-status-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  flex-shrink: 0;
}

.terms-status-text {
  flex: 1;
  min-width: 0;
}
</style>
