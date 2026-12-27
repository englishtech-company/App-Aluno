<template>
  <div
    class="pips"
    role="img"
    :aria-label="`${filled} de ${total}`"
    :style="{ '--n': pipCount }"
  >
    <span v-for="n in pipCount" :key="n" class="pip" :class="{ on: n <= onCount }" />
  </div>
</template>

<script setup lang="ts">
/** Indicador de progresso em pílulas (cada pílula = uma aula, até 24). */
import { computed } from "vue";

const props = defineProps<{ filled: number; total: number }>();

const MAX = 24;
const pipCount = computed(() => Math.max(1, Math.min(props.total, MAX)));
const onCount = computed(() => {
  if (props.total <= MAX) return Math.min(props.filled, props.total);
  return Math.round((props.filled / props.total) * MAX);
});
</script>

<style scoped>
.pips {
  display: grid;
  grid-template-columns: repeat(var(--n), minmax(0, 1fr));
  gap: 3px;
}

.pip {
  height: 22px;
  border-radius: 6px;
  background: color-mix(in srgb, currentColor 16%, transparent);
}

.pip.on {
  background: currentColor;
}
</style>
