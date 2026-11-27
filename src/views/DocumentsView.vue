<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>Documentos</h1>
        <p>Contratos, comprovantes e demais documentos do seu cadastro.</p>
      </div>
    </header>

    <SegmentedTabs v-if="tabs.length > 2" v-model="category" :options="tabs" />

    <section class="card">
      <div v-if="error" class="card-body"><ErrorState :message="error" :retry="load" /></div>
      <SkeletonList v-else-if="loading" :rows="3" />
      <ul v-else-if="filtered.length" class="list">
        <li v-for="document in filtered" :key="document.id">
          <FileItem
            :title="document.description || document.original_name"
            :description="document.description ? document.original_name : null"
            :mime-type="document.mime_type"
            :file-name="document.original_name"
            :size="document.size"
            :date="document.created_at"
            :downloading="downloading.has(document.id)"
            :viewable="isViewable(document)"
            @open="router.push({ name: 'DocumentViewer', params: { id: document.id } })"
            @download="download(document)"
          >
            <template #meta>
              <span>· {{ documentCategory(document.category) }}</span>
            </template>
          </FileItem>
        </li>
      </ul>
      <EmptyState
        v-else
        icon="file"
        title="Nenhum documento"
        text="Os documentos enviados pela escola aparecerão aqui."
      />
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import EmptyState from "@/components/EmptyState.vue";
import ErrorState from "@/components/ErrorState.vue";
import FileItem from "@/components/FileItem.vue";
import SegmentedTabs from "@/components/SegmentedTabs.vue";
import SkeletonList from "@/components/SkeletonList.vue";
import { errorMessage } from "@/lib/api";
import { saveBlob } from "@/lib/download";
import { documentCategory } from "@/lib/format";
import { downloadDocument, listDocuments } from "@/lib/portal";
import { notify } from "@/lib/toast";
import type { StudentDocument } from "@/lib/types";

const router = useRouter();

const documents = ref<StudentDocument[]>([]);

const isViewable = (doc: StudentDocument) =>
  doc.mime_type.includes("pdf") || doc.mime_type.startsWith("image/");
const loading = ref(true);
const error = ref("");
const category = ref("");
const downloading = reactive(new Set<number>());

const tabs = computed(() => {
  const counts = new Map<string, number>();
  for (const doc of documents.value) {
    counts.set(doc.category, (counts.get(doc.category) ?? 0) + 1);
  }

  return [
    { value: "", label: "Todos", count: documents.value.length },
    ...[...counts.entries()].map(([value, count]) => ({
      value,
      label: documentCategory(value),
      count,
    })),
  ];
});

const filtered = computed(() =>
  category.value ? documents.value.filter((doc) => doc.category === category.value) : documents.value
);

async function load() {
  loading.value = true;
  error.value = "";

  try {
    documents.value = await listDocuments();
  } catch (e) {
    error.value = errorMessage(e, "Não foi possível carregar os documentos.");
  } finally {
    loading.value = false;
  }
}

async function download(document: StudentDocument) {
  downloading.add(document.id);

  try {
    saveBlob(await downloadDocument(document.id), document.original_name);
  } catch (e) {
    notify(errorMessage(e, "Não foi possível baixar o documento."), "error");
  } finally {
    downloading.delete(document.id);
  }
}

onMounted(load);
</script>
