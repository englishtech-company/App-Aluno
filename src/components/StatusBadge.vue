<template>
  <span class="badge" :class="[`tone-${tone}`, { 'badge-tilt': tilt }]">{{ label }}</span>
</template>

<script setup lang="ts">
import type { Tone } from "@/lib/format";

defineProps<{
  label: string;
  tone: Tone;
  /** inclina levemente, como um carimbo aplicado à mão */
  tilt?: boolean;
}>();
</script>
