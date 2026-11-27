<template>
  <div class="skeleton-list" aria-busy="true" aria-label="Carregando">
    <div v-for="n in rows" :key="n" class="skeleton-row">
      <div class="skeleton avatar" />
      <div class="lines">
        <div class="skeleton line" style="width: 55%" />
        <div class="skeleton line" style="width: 35%" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ rows?: number }>(), { rows: 4 });
</script>

<style scoped>
.skeleton-list {
  display: flex;
  flex-direction: column;
}

.skeleton-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
}

.skeleton-row + .skeleton-row {
  border-top: 1px solid var(--border);
}

.avatar {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  flex-shrink: 0;
}

.lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.line {
  height: 12px;
}
</style>
