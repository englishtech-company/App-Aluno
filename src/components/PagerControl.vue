<template>
  <nav v-if="lastPage > 1" class="pager" aria-label="Paginação">
    <button
      type="button"
      class="icon-btn"
      :disabled="page <= 1"
      aria-label="Página anterior"
      @click="emit('change', page - 1)"
    >
      <AppIcon name="chevron-left" />
    </button>
    <span class="pager-info tabular">Página {{ page }} de {{ lastPage }}</span>
    <button
      type="button"
      class="icon-btn"
      :disabled="page >= lastPage"
      aria-label="Próxima página"
      @click="emit('change', page + 1)"
    >
      <AppIcon name="chevron-right" />
    </button>
  </nav>
</template>

<script setup lang="ts">
import AppIcon from "@/components/AppIcon.vue";

defineProps<{
  page: number;
  lastPage: number;
}>();

const emit = defineEmits<{ change: [page: number] }>();
</script>

<style scoped>
.pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 14px;
  border-top: 1px solid var(--border);
}

.pager-info {
  font-size: 0.875rem;
  color: var(--text-muted);
  font-weight: 600;
}

.icon-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
