<template>
  <div class="file-item">
    <span class="file-kind" :class="`kind-${kindClass}`">{{ kind }}</span>
    <div class="file-info">
      <button v-if="viewable" type="button" class="file-title as-link" @click="emit('open')">{{ title }}</button>
      <p v-else class="file-title">{{ title }}</p>
      <p v-if="description" class="file-desc">{{ description }}</p>
      <p class="file-meta soft small">
        <span>{{ formatFileSize(size) }}</span>
        <span v-if="date">· {{ formatDate(date) }}</span>
        <slot name="meta" />
      </p>
    </div>
    <div class="file-actions">
      <button
        v-if="viewable"
        type="button"
        class="btn btn-primary btn-sm action"
        :aria-label="`Abrir ${title}`"
        @click="emit('open')"
      >
        <AppIcon name="eye" :size="16" />
        <span class="action-label">Abrir</span>
      </button>
      <button
        type="button"
        class="btn btn-outline btn-sm action"
        :disabled="downloading"
        :aria-label="`Baixar ${title}`"
        @click="emit('download')"
      >
        <AppIcon :name="downloading ? 'refresh' : 'download'" :size="16" :class="{ spin: downloading }" />
        <span class="action-label">{{ downloading ? "Baixando" : "Baixar" }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import { fileKind, formatDate, formatFileSize } from "@/lib/format";

const props = defineProps<{
  title: string;
  description?: string | null;
  mimeType: string;
  fileName: string;
  size: number;
  date?: string | null;
  downloading?: boolean;
  viewable?: boolean;
}>();

const emit = defineEmits<{ download: []; open: [] }>();

const kind = computed(() => fileKind(props.mimeType, props.fileName));
const kindClass = computed(() => {
  switch (kind.value) {
    case "PDF":
      return "pdf";
    case "Áudio":
    case "Vídeo":
      return "media";
    case "Imagem":
      return "image";
    default:
      return "doc";
  }
});
</script>

<style scoped>
.file-item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
}

.file-kind {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 12px;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  text-align: center;
  line-height: 1.1;
  padding: 2px;
}

.kind-pdf { background: var(--danger-soft); color: var(--danger); }
.kind-media { background: var(--info-soft); color: var(--info); }
.kind-image { background: var(--success-soft); color: var(--success); }
.kind-doc { background: var(--brand-soft); color: var(--brand); }

.file-title {
  font-weight: 700;
  overflow-wrap: anywhere;
}

.file-desc {
  color: var(--text-muted);
  font-size: 0.875rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.file-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 2px;
}

.as-link {
  display: block;
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
  font: inherit;
  font-weight: 700;
  color: inherit;
}

.as-link:hover {
  color: var(--brand);
}

.file-actions {
  display: flex;
  gap: 8px;
}

.action {
  padding: 0 10px;
}

@media (max-width: 479px) {
  .action-label {
    display: none;
  }

  .action {
    width: 40px;
    padding: 0;
  }
}
</style>
