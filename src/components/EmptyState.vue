<template>
  <div class="empty">
    <span class="empty-icon"><AppIcon :name="icon" :size="26" /></span>
    <p class="empty-title">{{ title }}</p>
    <p v-if="text" class="empty-text">{{ text }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
import AppIcon, { type IconName } from "@/components/AppIcon.vue";

withDefaults(
  defineProps<{
    icon?: IconName;
    title: string;
    text?: string;
  }>(),
  { icon: "sparkles", text: "" }
);
</script>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  padding: 36px 20px;
}

.empty-icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 18px;
  background: var(--brand-soft);
  color: var(--brand);
  margin-bottom: 6px;
}

.empty-title {
  font-weight: 700;
}

.empty-text {
  color: var(--text-muted);
  font-size: 0.9rem;
  max-width: 34ch;
}
</style>
