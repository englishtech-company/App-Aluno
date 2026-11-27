<template>
  <div class="terms-content">
    <template v-for="(block, index) in blocks" :key="index">
      <h3 v-if="block.type === 'heading'">{{ block.text }}</h3>
      <p v-else>{{ block.text }}</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

// Renderiza o texto dos termos sem v-html: "## Título" vira subtítulo,
// demais linhas viram parágrafos.
const props = defineProps<{ content: string }>();

const blocks = computed(() =>
  props.content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) =>
      line.startsWith("## ")
        ? { type: "heading" as const, text: line.slice(3) }
        : { type: "text" as const, text: line }
    )
);
</script>

<style scoped>
.terms-content h3 {
  font-size: 1rem;
  margin: 18px 0 4px;
}

.terms-content h3:first-child {
  margin-top: 0;
}

.terms-content p {
  color: var(--text-muted);
  font-size: 0.92rem;
  line-height: 1.6;
}
</style>
