<template>
  <span class="leaf" :class="[`leaf-${tone}`, { 'leaf-lg': large }]" :aria-label="label">
    <span class="leaf-month">{{ date.month }}</span>
    <strong class="leaf-day tabular">{{ date.day }}</strong>
  </span>
</template>

<script setup lang="ts">
/** Folha de calendário: faixa com o mês no topo e o dia em destaque. */
import { computed } from "vue";
import { dayAndMonth, formatDate } from "@/lib/format";

const props = withDefaults(
  defineProps<{
    value: string | null | undefined;
    tone?: "brand" | "light" | "muted";
    large?: boolean;
  }>(),
  { tone: "brand", large: false }
);

const date = computed(() => dayAndMonth(props.value));
const label = computed(() => formatDate(props.value));
</script>

<style scoped>
.leaf {
  --leaf-top: var(--btn-bg);
  --leaf-top-fg: #fff;
  --leaf-body: var(--surface);
  --leaf-body-fg: var(--text);
  position: relative;
  display: inline-flex;
  flex-direction: column;
  width: 54px;
  flex-shrink: 0;
  border-radius: 14px;
  overflow: hidden;
  background: var(--leaf-body);
  color: var(--leaf-body-fg);
  box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--leaf-top) 35%, transparent), 0 3px 0 color-mix(in srgb, var(--leaf-top) 35%, transparent);
  text-align: center;
  line-height: 1;
}

.leaf-light {
  --leaf-top: var(--butter);
  --leaf-top-fg: #1b1220;
  --leaf-body: #fffdf6;
  --leaf-body-fg: #1b1220;
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.28);
}

.leaf-muted {
  --leaf-top: var(--neutral);
  --leaf-top-fg: var(--surface);
}

.leaf-month {
  padding: 5px 0 4px;
  background: var(--leaf-top);
  color: var(--leaf-top-fg);
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.leaf-day {
  padding: 6px 0 7px;
  font-family: var(--font-display);
  font-size: 1.55rem;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.leaf-lg {
  width: 76px;
  border-radius: 18px;
}

.leaf-lg .leaf-month {
  padding: 7px 0 5px;
  font-size: 0.72rem;
}

.leaf-lg .leaf-day {
  font-size: 2.3rem;
  padding: 8px 0 10px;
}
</style>
