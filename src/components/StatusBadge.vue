<template>
  <span class="badge" :class="[`tone-${tone}`]">{{ label }}</span>
</template>

<script setup lang="ts">
import type { Tone } from "@/lib/format";

defineProps<{
  label: string;
  tone: Tone;
}>();
</script>
