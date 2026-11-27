<template>
  <div class="viewer-page">
    <header class="viewer-head">
      <RouterLink :to="backRoute" class="icon-btn" aria-label="Voltar">
        <AppIcon name="chevron-left" />
      </RouterLink>
      <div class="viewer-title">
        <p class="soft small">{{ subtitle }}</p>
        <h1>{{ title }}</h1>
      </div>
      <button
        v-if="blob"
        type="button"
        class="btn btn-outline btn-sm"
        :aria-label="`Baixar ${title}`"
        @click="download"
      >
        <AppIcon name="download" :size="16" />
        <span class="download-label">Baixar</span>
      </button>
    </header>

    <div class="viewer-body">
      <ErrorState v-if="error" :message="error" :retry="load" />

      <div v-else-if="!blob" class="viewer-loading card">
        <AppIcon name="refresh" :size="28" class="spin soft" />
        <p class="muted small">Carregando arquivo…</p>
      </div>

      <PdfViewer v-else-if="kind === 'pdf'" :blob="blob" />

      <div v-else-if="kind === 'image'" class="image-wrap card">
        <img :src="objectUrl" :alt="title" />
      </div>

      <div v-else class="card">
        <EmptyState
          icon="file"
          title="Pré-visualização indisponível"
          text="Este tipo de arquivo não pode ser aberto aqui. Use o botão Baixar."
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, ref, watch } from "vue";
import { useRoute } from "vue-router";
import AppIcon from "@/components/AppIcon.vue";
import EmptyState from "@/components/EmptyState.vue";
import ErrorState from "@/components/ErrorState.vue";
import { errorMessage } from "@/lib/api";
import { saveBlob } from "@/lib/download";
import { documentCategory } from "@/lib/format";
import { downloadDocument, downloadLibraryMaterial, listDocuments, listLibrary } from "@/lib/portal";

// pdf.js só é carregado quando um PDF é aberto
const PdfViewer = defineAsyncComponent(() => import("@/components/PdfViewer.vue"));

type Source = "library" | "documents";

const route = useRoute();

const source = computed<Source>(() => (route.meta.source as Source) ?? "library");
const id = computed(() => Number(route.params.id));

const title = ref("");
const subtitle = ref("");
const fileName = ref("arquivo");
const mimeType = ref("");
const blob = ref<Blob | null>(null);
const objectUrl = ref("");
const error = ref("");

const backRoute = computed(() => ({ name: source.value === "library" ? "Library" : "Documents" }));

const kind = computed(() => {
  const type = (blob.value?.type || mimeType.value).toLowerCase();
  if (type.includes("pdf") || fileName.value.toLowerCase().endsWith(".pdf")) return "pdf";
  if (type.startsWith("image/")) return "image";
  return "other";
});

function revoke() {
  if (objectUrl.value) URL.revokeObjectURL(objectUrl.value);
  objectUrl.value = "";
}

async function loadMeta() {
  if (source.value === "library") {
    const material = (await listLibrary()).find((m) => m.id === id.value);
    if (!material) throw new Error("Material não encontrado.");
    title.value = material.title;
    subtitle.value = material.category?.name ?? "Biblioteca";
    fileName.value = material.original_name;
    mimeType.value = material.mime_type;
    return;
  }

  const document = (await listDocuments()).find((d) => d.id === id.value);
  if (!document) throw new Error("Documento não encontrado.");
  title.value = document.description || document.original_name;
  subtitle.value = documentCategory(document.category);
  fileName.value = document.original_name;
  mimeType.value = document.mime_type;
}

async function load() {
  error.value = "";
  blob.value = null;
  revoke();

  try {
    await loadMeta();
    const file =
      source.value === "library"
        ? await downloadLibraryMaterial(id.value)
        : await downloadDocument(id.value);

    blob.value = file;
    objectUrl.value = URL.createObjectURL(file);
  } catch (e) {
    error.value = errorMessage(e, "Não foi possível abrir o arquivo.");
  }
}

function download() {
  if (blob.value) saveBlob(blob.value, fileName.value);
}

watch(() => [route.params.id, route.meta.source], load, { immediate: true });
onBeforeUnmount(revoke);
</script>

<style scoped>
.viewer-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 1120px;
  margin: 0 auto;
  padding: 12px var(--gutter);
  /* ocupa a altura útil: tela − topbar − bottom nav (mobile) */
  height: calc(100dvh - var(--topbar-h) - env(safe-area-inset-top) - var(--bottomnav-h) - env(safe-area-inset-bottom) - 8px);
}

@media (min-width: 1024px) {
  .viewer-page {
    padding-top: 24px;
    padding-bottom: 0;
    height: calc(100dvh - 24px);
  }
}

.viewer-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.viewer-title {
  flex: 1;
  min-width: 0;
}

.viewer-title h1 {
  font-size: 1.05rem;
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (min-width: 768px) {
  .viewer-title h1 {
    font-size: 1.3rem;
  }
}

.viewer-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.viewer-body > * {
  flex: 1;
  min-height: 0;
}

.viewer-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.image-wrap {
  display: grid;
  place-items: center;
  overflow: auto;
  padding: 12px;
}

.image-wrap img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

@media (max-width: 479px) {
  .download-label {
    display: none;
  }

  .viewer-head .btn {
    width: 40px;
    padding: 0;
  }
}
</style>
