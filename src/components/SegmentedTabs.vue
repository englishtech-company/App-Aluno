<template>
  <div class="segmented" role="tablist">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="tab"
      :aria-selected="modelValue === option.value"
      :class="{ active: modelValue === option.value }"
      @click="emit('update:modelValue', option.value)"
    >
      {{ option.label }}
      <span v-if="option.count !== undefined" class="count tabular">{{ option.count }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: string;
  options: Array<{ value: string; label: string; count?: number }>;
}>();

const emit = defineEmits<{ "update:modelValue": [value: string] }>();
</script>

<style scoped>
.segmented {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  overflow-x: auto;
  scrollbar-width: none;
}

.segmented::-webkit-scrollbar {
  display: none;
}

button {
  flex: 1 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 14px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--text-muted);
  font-weight: 600;
  font-size: 0.9rem;
  white-space: nowrap;
}

button.active {
  background: var(--brand);
  color: var(--on-brand);
}

.count {
  font-size: 0.75rem;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--neutral-soft);
  color: var(--text-muted);
}

button.active .count {
  background: rgba(255, 255, 255, 0.22);
  color: inherit;
}
</style>
