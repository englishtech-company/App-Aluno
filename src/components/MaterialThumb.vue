<template>
  <div ref="root" class="thumb" :class="{ 'has-image': src }">
    <img v-if="src" :src="src" :alt="`Capa de ${material.title}`" class="thumb-img" loading="lazy" decoding="async" />
    <div v-else-if="loading" class="skeleton thumb-fill" />
    <div v-else class="thumb-fallback" :class="`kind-${kindClass}`">
      <AppIcon name="file" :size="34" />
      <span>{{ kind }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import { fileKind } from "@/lib/format";
import { canHaveCover, getCover } from "@/lib/thumbnails";
import type { LibraryMaterial } from "@/lib/types";

const props = defineProps<{ material: LibraryMaterial }>();

const root = ref<HTMLElement | null>(null);
const src = ref<string | null>(null);
const loading = ref(canHaveCover(props.material));

const kind = computed(() => fileKind(props.material.mime_type, props.material.original_name));
const kindClass = computed(() => (kind.value === "PDF" ? "pdf" : "doc"));

let observer: IntersectionObserver | null = null;

async function generate() {
  src.value = await getCover(props.material);
  loading.value = false;
}

onMounted(() => {
  if (!loading.value) return;

  // Só gera a capa quando o card está perto de aparecer na tela.
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer?.disconnect();
        generate();
      }
    },
    { rootMargin: "300px" }
  );
  if (root.value) observer.observe(root.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<style scoped>
.thumb {
  position: relative;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border-radius: 12px 12px 0 0;
  background: var(--surface-muted);
  border-bottom: 1px solid var(--border);
}

.thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  background: #fff;
}

.thumb-fill {
  position: absolute;
  inset: 0;
  border-radius: 0;
}

.thumb-fallback {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 100%;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.kind-pdf { background: var(--danger-soft); color: var(--danger); }
.kind-doc { background: var(--brand-soft); color: var(--brand); }
</style>
