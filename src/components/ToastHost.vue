<template>
  <div class="toast-host" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="toast in toasts" :key="toast.id" class="toast" :class="`toast-${toast.kind}`">
        <AppIcon :name="toast.kind === 'error' ? 'alert' : 'check-circle'" :size="18" />
        <span>{{ toast.message }}</span>
        <button type="button" aria-label="Fechar" @click="dismissToast(toast.id)">
          <AppIcon name="x" :size="16" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import AppIcon from "@/components/AppIcon.vue";
import { dismissToast, toasts } from "@/lib/toast";
</script>

<style scoped>
.toast-host {
  position: fixed;
  z-index: 100;
  left: 16px;
  right: 16px;
  top: calc(env(safe-area-inset-top) + 12px);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  pointer-events: none;
}

@media (min-width: 768px) {
  .toast-host {
    left: auto;
    right: 24px;
    top: 24px;
    align-items: flex-end;
  }
}

.toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 380px;
  padding: 12px 12px 12px 14px;
  border-radius: 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  box-shadow: var(--shadow);
  font-size: 0.9rem;
  font-weight: 500;
}

.toast > span {
  flex: 1;
}

.toast-success > svg { color: var(--success); }
.toast-error > svg { color: var(--danger); }
.toast-info > svg { color: var(--info); }

.toast button {
  display: grid;
  place-items: center;
  border: 0;
  background: transparent;
  color: var(--text-soft);
  padding: 4px;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
