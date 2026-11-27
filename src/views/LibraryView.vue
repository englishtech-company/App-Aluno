<template>
  <div class="page">
    <header class="page-head">
      <div>
        <h1>Biblioteca</h1>
        <p>Materiais de estudo liberados para você.</p>
      </div>
    </header>

    <div class="input-icon search">
      <AppIcon name="search" :size="18" />
      <label class="sr-only" for="library-search">Buscar material</label>
      <input
        id="library-search"
        v-model.trim="search"
        class="input"
        type="search"
        placeholder="Buscar por título, descrição ou categoria"
      />
    </div>

    <nav v-if="!loading && categories.length > 1" class="chips" aria-label="Categorias">
      <button type="button" class="chip" :class="{ active: !category }" @click="category = null">Todos</button>
      <button
        v-for="item in categories"
        :key="item.key"
        type="button"
        class="chip"
        :class="{ active: category === item.key }"
        @click="category = item.key"
      >
        {{ item.name }}
        <span class="chip-count tabular">{{ item.count }}</span>
      </button>
    </nav>

    <ErrorState v-if="error" :message="error" :retry="load" />

    <div v-else-if="loading" class="grid-materials">
      <div v-for="n in 6" :key="n" class="card"><div class="skeleton" style="aspect-ratio: 3 / 4" /></div>
    </div>

    <template v-else-if="sections.length">
      <section v-for="section in sections" :key="section.key" class="section">
        <div class="section-head">
          <div>
            <h2>{{ section.name }}</h2>
            <p v-if="section.description" class="muted small">{{ section.description }}</p>
          </div>
          <button
            v-if="section.hidden > 0"
            type="button"
            class="btn btn-ghost btn-sm"
            @click="category = section.key"
          >
            Ver todos ({{ section.total }}) <AppIcon name="arrow-right" :size="16" />
          </button>
          <span v-else class="badge badge-count tone-neutral tabular">{{ section.total }}</span>
        </div>

        <div class="grid-materials">
          <MaterialCard
            v-for="material in section.items"
            :key="material.id"
            :material="material"
            :downloading="downloading.has(material.id)"
            @open="open(material)"
            @download="download(material)"
          />
        </div>
      </section>
    </template>

    <div v-else class="card">
      <EmptyState
        v-if="search"
        icon="search"
        title="Nada encontrado"
        :text="`Nenhum material corresponde a “${search}”.`"
      />
      <EmptyState
        v-else
        icon="book"
        title="Nenhum material ainda"
        text="Quando seu professor liberar materiais de estudo, eles aparecerão aqui."
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import AppIcon from "@/components/AppIcon.vue";
import EmptyState from "@/components/EmptyState.vue";
import ErrorState from "@/components/ErrorState.vue";
import MaterialCard from "@/components/MaterialCard.vue";
import { errorMessage } from "@/lib/api";
import { saveBlob } from "@/lib/download";
import { downloadLibraryMaterial, listLibrary } from "@/lib/portal";
import { notify } from "@/lib/toast";
import type { LibraryMaterial } from "@/lib/types";

const router = useRouter();

const materials = ref<LibraryMaterial[]>([]);
const loading = ref(true);
const error = ref("");
const search = ref("");
const category = ref<string | null>(null);
const downloading = reactive(new Set<number>());

const normalize = (value: string | null | undefined) =>
  (value ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

type Section = {
  key: string;
  name: string;
  description: string | null;
  order: number;
  total: number;
  hidden: number;
  items: LibraryMaterial[];
};

// Na visão "Todos", cada categoria mostra só os primeiros; "Ver todos" abre a categoria.
const PREVIEW_COUNT = 8;

const categoryKey = (material: LibraryMaterial) => String(material.category?.id ?? "none");

const categories = computed(() => {
  const map = new Map<string, { key: string; name: string; order: number; count: number }>();

  for (const material of materials.value) {
    const key = categoryKey(material);
    const entry = map.get(key) ?? {
      key,
      name: material.category?.name ?? "Outros materiais",
      order: material.category?.sort_order ?? Number.MAX_SAFE_INTEGER,
      count: 0,
    };
    entry.count++;
    map.set(key, entry);
  }

  return [...map.values()].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
});

const sections = computed<Section[]>(() => {
  const term = normalize(search.value);
  const map = new Map<string, Section>();

  for (const material of materials.value) {
    if (category.value && categoryKey(material) !== category.value) continue;

    const matches =
      !term || [material.title, material.description, material.category?.name].some((f) => normalize(f).includes(term));
    if (!matches) continue;

    const key = categoryKey(material);
    if (!map.has(key)) {
      map.set(key, {
        key,
        name: material.category?.name ?? "Outros materiais",
        description: material.category?.description ?? null,
        order: material.category?.sort_order ?? Number.MAX_SAFE_INTEGER,
        total: 0,
        hidden: 0,
        items: [],
      });
    }

    const section = map.get(key)!;
    section.total++;
    section.items.push(material);
  }

  const preview = !category.value && !term;

  return [...map.values()]
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
    .map((section) => {
      if (preview && section.items.length > PREVIEW_COUNT) {
        section.hidden = section.items.length - PREVIEW_COUNT;
        section.items = section.items.slice(0, PREVIEW_COUNT);
      }
      return section;
    });
});

function open(material: LibraryMaterial) {
  router.push({ name: "LibraryViewer", params: { id: material.id } });
}

async function load() {
  loading.value = true;
  error.value = "";

  try {
    materials.value = await listLibrary();
  } catch (e) {
    error.value = errorMessage(e, "Não foi possível carregar a biblioteca.");
  } finally {
    loading.value = false;
  }
}

async function download(material: LibraryMaterial) {
  downloading.add(material.id);

  try {
    saveBlob(await downloadLibraryMaterial(material.id), material.original_name);
  } catch (e) {
    notify(errorMessage(e, "Não foi possível baixar o arquivo."), "error");
  } finally {
    downloading.delete(material.id);
  }
}

onMounted(load);
</script>

<style scoped>
.search {
  max-width: 520px;
}

.chips {
  display: flex;
  gap: 8px;
  margin: 0 calc(-1 * var(--gutter));
  padding: 2px var(--gutter);
  overflow-x: auto;
  scrollbar-width: none;
}

.chips::-webkit-scrollbar {
  display: none;
}

.chip {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  background: var(--surface);
  font-size: 0.85rem;
  font-weight: 600;
}

.chip.active {
  border-color: var(--brand);
  background: var(--brand);
  color: var(--on-brand);
}

.chip-count {
  font-size: 0.72rem;
  opacity: 0.65;
}

.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin: 8px 0 12px;
}

.section-head h2 {
  font-size: 1.1rem;
}

.grid-materials {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (min-width: 640px) {
  .grid-materials {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
  }
}

@media (min-width: 1024px) {
  .grid-materials {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (min-width: 1280px) {
  .grid-materials {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}
</style>
