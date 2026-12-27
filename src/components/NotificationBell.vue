<template>
  <div ref="root" class="bell" :class="`bell-${placement}`">
    <button
      type="button"
      class="bell-btn"
      :aria-label="count ? `Avisos, ${count} pendentes` : 'Avisos'"
      :aria-expanded="open"
      @click="toggle"
    >
      <AppIcon name="bell" :size="20" />
      <span v-if="count" class="bell-badge tabular">{{ count > 9 ? "9+" : count }}</span>
    </button>

    <Transition name="pop">
      <section v-if="open" class="bell-panel card" role="dialog" aria-label="Avisos">
        <header class="bell-head"><h2>Avisos</h2></header>

        <ul v-if="notices.length" class="list">
          <li v-for="notice in notices" :key="notice.id">
            <RouterLink :to="notice.to" class="notice" @click="open = false">
              <span class="notice-icon" :class="`tone-${notice.tone}`"><AppIcon :name="notice.icon" :size="18" /></span>
              <span class="notice-text">
                <strong>{{ notice.title }}</strong>
                <small class="muted">{{ notice.text }}</small>
              </span>
              <AppIcon name="chevron-right" :size="16" class="soft" />
            </RouterLink>
          </li>
        </ul>
        <EmptyState v-else icon="check-circle" title="Tudo em dia" text="Você não tem avisos no momento." />
      </section>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from "pinia";
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import AppIcon from "@/components/AppIcon.vue";
import EmptyState from "@/components/EmptyState.vue";
import { useNoticesStore } from "@/stores/notices";

withDefaults(defineProps<{ placement?: "bottom" | "side" }>(), { placement: "bottom" });

const store = useNoticesStore();
const { notices, count } = storeToRefs(store);
const route = useRoute();

const open = ref(false);
const root = ref<HTMLElement | null>(null);

function toggle() {
  open.value = !open.value;
  if (open.value) store.load(true);
}

function onPointerDown(event: PointerEvent) {
  if (open.value && root.value && !root.value.contains(event.target as Node)) open.value = false;
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") open.value = false;
}

watch(() => route.fullPath, () => {
  open.value = false;
  store.load();
});

onMounted(() => {
  store.load();
  document.addEventListener("pointerdown", onPointerDown);
  document.addEventListener("keydown", onKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onPointerDown);
  document.removeEventListener("keydown", onKeydown);
});
</script>

<style scoped>
.bell {
  position: relative;
  flex-shrink: 0;
}

.bell-btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 2px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  color: var(--text);
}

.bell-btn:hover {
  border-color: var(--brand);
  color: var(--brand);
}

.bell-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: #e8465f;
  border: 2px solid var(--bg);
  color: #fff;
  font-size: 0.65rem;
  font-weight: 800;
  line-height: 14px;
  text-align: center;
}

.bell-panel {
  position: absolute;
  z-index: 60;
  width: min(360px, calc(100vw - 2 * var(--gutter)));
  max-height: 70dvh;
  overflow-y: auto;
  color: var(--text);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.bell-bottom .bell-panel {
  top: calc(100% + 10px);
  right: 0;
}

.bell-side .bell-panel {
  left: calc(100% + 12px);
  bottom: 0;
}

.bell-head {
  padding: 14px 16px 6px;
}

.bell-head h2 {
  font-size: 1rem;
}

.notice {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
}

.notice:hover {
  background: var(--surface-muted);
}

.notice-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 11px;
  flex-shrink: 0;
}

.notice-text {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  font-size: 0.9rem;
}

.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.12s ease, transform 0.12s ease;
}

.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
