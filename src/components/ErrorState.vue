<template>
  <div class="alert alert-danger error-state" role="alert">
    <AppIcon name="alert" :size="18" />
    <div class="error-body">
      <p>{{ message }}</p>
      <button v-if="retry" type="button" class="btn btn-sm btn-outline" @click="retry">
        <AppIcon name="refresh" :size="16" />
        Tentar novamente
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppIcon from "@/components/AppIcon.vue";

defineProps<{
  message: string;
  retry?: () => void;
}>();
</script>

<style scoped>
.error-state > svg {
  flex-shrink: 0;
  margin-top: 2px;
}

.error-body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}
</style>
