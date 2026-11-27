<template>
  <article class="material">
    <button type="button" class="material-open" :aria-label="`Abrir ${material.title}`" @click="emit('open')">
      <MaterialThumb :material="material" />
    </button>

    <button
      type="button"
      class="material-download"
      :disabled="downloading"
      :aria-label="`Baixar ${material.title}`"
      @click="emit('download')"
    >
      <AppIcon :name="downloading ? 'refresh' : 'download'" :size="16" :class="{ spin: downloading }" />
    </button>

    <div class="material-body">
      <button type="button" class="material-title" @click="emit('open')">{{ material.title }}</button>
      <p class="material-meta soft small">{{ kind }} · {{ formatFileSize(material.size) }}</p>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import MaterialThumb from "@/components/MaterialThumb.vue";
import { fileKind, formatFileSize } from "@/lib/format";
import type { LibraryMaterial } from "@/lib/types";

const props = defineProps<{ material: LibraryMaterial; downloading?: boolean }>();
const emit = defineEmits<{ open: []; download: [] }>();

const kind = computed(() => fileKind(props.material.mime_type, props.material.original_name));
</script>

<style scoped>
.material {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

@media (hover: hover) {
  .material:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow);
  }
}

.material-open {
  display: block;
  padding: 0;
  border: 0;
  background: none;
}

.material-download {
  position: absolute;
  top: 8px;
  right: 8px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 50%;
  background: rgba(31, 26, 28, 0.62);
  color: #fff;
  backdrop-filter: blur(6px);
}

.material-body {
  padding: 10px 12px 12px;
}

.material-title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  padding: 0;
  border: 0;
  background: none;
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 1.3;
  text-align: left;
  overflow-wrap: anywhere;
}

.material-title:hover {
  color: var(--brand);
}

.material-meta {
  margin-top: 2px;
}
</style>
