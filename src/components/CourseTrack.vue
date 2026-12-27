<template>
  <div class="track">
    <div class="track-head">
      <p class="eyebrow">Sua trilha</p>
      <p v-if="daysLeft !== null" class="track-left tabular">
        <template v-if="daysLeft > 0"><strong>{{ daysLeft }}</strong> dias para o fim</template>
        <template v-else>Vigência encerrada</template>
      </p>
    </div>

    <div class="rail" role="img" :aria-label="`${percent}% do período decorrido`">
      <span class="rail-fill" :style="{ width: `${percent}%` }" />
      <span v-for="n in ticks" :key="n" class="tick" :style="{ left: `${(n / (ticks + 1)) * 100}%` }" />
      <span class="you" :style="{ left: `${percent}%` }">
        <span class="you-tag">Hoje</span>
      </span>
      <span class="flag" aria-hidden="true" />
    </div>

    <div class="track-dates tabular">
      <span>{{ formatDate(start) }}</span>
      <span>{{ formatDate(end) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
/** Linha do tempo da vigência do aluno: início, hoje e fim do período. */
import { computed } from "vue";
import { formatDate, parseDate } from "@/lib/format";

const props = defineProps<{ start: string | null | undefined; end: string | null | undefined }>();

const range = computed(() => {
  const s = parseDate(props.start);
  const e = parseDate(props.end);
  return s && e && e > s ? { s, e } : null;
});

const percent = computed(() => {
  if (!range.value) return 0;
  const { s, e } = range.value;
  const ratio = (Date.now() - s.getTime()) / (e.getTime() - s.getTime());
  return Math.round(Math.min(1, Math.max(0, ratio)) * 100);
});

const daysLeft = computed(() =>
  range.value ? Math.ceil((range.value.e.getTime() - Date.now()) / 86_400_000) : null
);

// um traço por mês de vigência
const ticks = computed(() => {
  if (!range.value) return 0;
  const { s, e } = range.value;
  const months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
  return Math.max(0, Math.min(months - 1, 23));
});
</script>

<style scoped>
.track {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.track-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.track-left {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.track-left strong {
  font-family: var(--font-display);
  font-size: 1.15rem;
  color: var(--text);
}

.rail {
  position: relative;
  height: 14px;
  margin: 18px 10px 0 0;
  border-radius: 999px;
  background: var(--field);
}

.rail-fill {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 999px;
  background: var(--btn-bg);
}

.tick {
  position: absolute;
  top: 50%;
  width: 2px;
  height: 6px;
  margin-top: -3px;
  border-radius: 2px;
  background: color-mix(in srgb, var(--text) 16%, transparent);
}

.you {
  position: absolute;
  top: 50%;
  width: 26px;
  height: 26px;
  margin: -13px 0 0 -13px;
  border-radius: 50%;
  background: var(--butter);
  border: 4px solid var(--surface);
  box-shadow: 0 0 0 2px var(--btn-bg);
}

.you-tag {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  padding: 2px 8px;
  border-radius: 8px;
  background: var(--ink-bg);
  color: var(--ink-fg);
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.flag {
  position: absolute;
  right: -10px;
  top: 50%;
  width: 20px;
  height: 20px;
  margin-top: -10px;
  border-radius: 50%;
  background: var(--lilac);
  border: 4px solid var(--surface);
  box-shadow: 0 0 0 2px var(--accent);
}

.track-dates {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  color: var(--text-soft);
  font-weight: 600;
}
</style>
