<template>
  <div class="pdf-viewer">
    <div class="pdf-toolbar">
      <span class="pdf-pages tabular">
        <template v-if="pageCount">Página {{ currentPage }} de {{ pageCount }}</template>
        <template v-else>Carregando…</template>
      </span>
      <div class="pdf-zoom">
        <button type="button" class="icon-btn" aria-label="Diminuir zoom" :disabled="zoom <= MIN_ZOOM" @click="setZoom(zoom - 0.25)">
          <AppIcon name="minus" :size="18" />
        </button>
        <button type="button" class="zoom-label tabular" title="Ajustar à largura" @click="setZoom(1)">
          {{ Math.round(zoom * 100) }}%
        </button>
        <button type="button" class="icon-btn" aria-label="Aumentar zoom" :disabled="zoom >= MAX_ZOOM" @click="setZoom(zoom + 0.25)">
          <AppIcon name="plus" :size="18" />
        </button>
      </div>
    </div>

    <div ref="scroller" class="pdf-scroller">
      <div v-if="error" class="pdf-message">
        <ErrorState :message="error" />
      </div>
      <div v-else-if="!pageCount" class="pdf-message">
        <AppIcon name="refresh" :size="28" class="spin soft" />
      </div>

      <div class="pdf-pages-list" :style="{ width: `${zoom * 100}%`, '--zoom': zoom }">
        <div
          v-for="n in pageCount"
          :key="n"
          :ref="(el) => registerPage(n, el as HTMLElement | null)"
          class="pdf-page"
          :data-page="n"
          :style="{ aspectRatio: String(ratios[n] ?? defaultRatio) }"
        >
          <canvas :ref="(el) => (canvases[n] = el as HTMLCanvasElement | null)" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import ErrorState from "@/components/ErrorState.vue";
import type { PDFDocumentProxy, RenderTask } from "@/lib/pdf";

const props = defineProps<{ blob: Blob }>();

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;

const scroller = ref<HTMLElement | null>(null);
const pageCount = ref(0);
const currentPage = ref(1);
const zoom = ref(1);
const error = ref("");
const defaultRatio = ref(0.7071); // A4 retrato até a 1ª página carregar
const ratios = reactive<Record<number, number>>({});

const canvases: Record<number, HTMLCanvasElement | null> = {};
const pageEls = new Map<number, HTMLElement>();
const rendered = new Map<number, number>(); // página → largura renderizada
const tasks = new Map<number, RenderTask>();
const visible = new Set<number>();

let pdf: PDFDocumentProxy | null = null;
let lazyObserver: IntersectionObserver | null = null;
let scrollFrame = 0;
let resizeObserver: ResizeObserver | null = null;
let resizeTimer: ReturnType<typeof setTimeout> | undefined;

function registerPage(n: number, el: HTMLElement | null) {
  const previous = pageEls.get(n);
  if (previous === el) return;
  if (previous) lazyObserver?.unobserve(previous);
  if (el) {
    pageEls.set(n, el);
    lazyObserver?.observe(el);
  } else {
    pageEls.delete(n);
  }
}

async function renderPage(n: number) {
  const el = pageEls.get(n);
  const canvas = canvases[n];
  if (!pdf || !el || !canvas) return;

  const cssWidth = el.clientWidth;
  if (!cssWidth || rendered.get(n) === cssWidth) return;
  rendered.set(n, cssWidth);

  tasks.get(n)?.cancel();

  try {
    const page = await pdf.getPage(n);
    const base = page.getViewport({ scale: 1 });
    ratios[n] = base.width / base.height;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const viewport = page.getViewport({ scale: (cssWidth / base.width) * pixelRatio });

    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);

    const context = canvas.getContext("2d");
    if (!context) return;

    const task = page.render({ canvasContext: context, viewport });
    tasks.set(n, task);
    await task.promise;
  } catch (e) {
    if ((e as Error)?.name !== "RenderingCancelledException") {
      rendered.delete(n);
    }
  } finally {
    tasks.delete(n);
  }
}

function rerenderVisible() {
  rendered.clear();
  visible.forEach((n) => renderPage(n));
}

function setZoom(value: number) {
  const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(value * 100) / 100));
  if (next === zoom.value) return;

  // mantém a página atual no lugar ao trocar o zoom
  const anchor = currentPage.value;
  zoom.value = next;
  requestAnimationFrame(() => {
    pageEls.get(anchor)?.scrollIntoView({ block: "start" });
    rerenderVisible();
  });
}

/**
 * Página "atual" = última cujo topo já passou de 1/3 da área visível.
 * Funciona para páginas altas (retrato) e baixas (slides em paisagem).
 */
function updateCurrentPage() {
  scrollFrame = 0;
  const el = scroller.value;
  if (!el || !pageCount.value) return;

  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) {
    currentPage.value = pageCount.value;
    return;
  }

  const line = el.getBoundingClientRect().top + el.clientHeight / 3;
  let page = 1;
  for (let n = 1; n <= pageCount.value; n++) {
    const top = pageEls.get(n)?.getBoundingClientRect().top;
    if (top === undefined || top > line) break;
    page = n;
  }
  currentPage.value = page;
}

function onScroll() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateCurrentPage);
}

function setupObservers() {
  lazyObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const n = Number((entry.target as HTMLElement).dataset.page);
        if (entry.isIntersecting) {
          visible.add(n);
          renderPage(n);
        } else {
          visible.delete(n);
        }
      }
    },
    { root: scroller.value, rootMargin: "800px 0px" }
  );

  pageEls.forEach((el) => lazyObserver?.observe(el));
  scroller.value?.addEventListener("scroll", onScroll, { passive: true });

  resizeObserver = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(rerenderVisible, 150);
  });
  if (scroller.value) resizeObserver.observe(scroller.value);
}

async function load() {
  error.value = "";
  pageCount.value = 0;
  rendered.clear();

  try {
    const { openPdf } = await import("@/lib/pdf");
    pdf = await openPdf(props.blob);

    const first = await pdf.getPage(1);
    const viewport = first.getViewport({ scale: 1 });
    defaultRatio.value = viewport.width / viewport.height;

    pageCount.value = pdf.numPages;
  } catch {
    error.value = "Não foi possível abrir este PDF. Tente baixar o arquivo.";
  }
}

watch(() => props.blob, load);

onMounted(() => {
  setupObservers();
  load();
});

onBeforeUnmount(() => {
  clearTimeout(resizeTimer);
  cancelAnimationFrame(scrollFrame);
  scroller.value?.removeEventListener("scroll", onScroll);
  lazyObserver?.disconnect();
  resizeObserver?.disconnect();
  tasks.forEach((task) => task.cancel());
  pdf?.destroy();
});
</script>

<style scoped>
.pdf-viewer {
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  overflow: hidden;
}

.pdf-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}

.pdf-pages {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-muted);
}

.pdf-zoom {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pdf-zoom .icon-btn {
  width: 36px;
  height: 36px;
}

.pdf-zoom .icon-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.zoom-label {
  min-width: 56px;
  height: 36px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-muted);
}

.zoom-label:hover {
  background: var(--surface-muted);
}

.pdf-scroller {
  flex: 1;
  min-height: 0;
  overflow: auto;
  background: var(--surface-muted);
  padding: 12px;
  -webkit-overflow-scrolling: touch;
}

@media (min-width: 768px) {
  .pdf-scroller {
    padding: 20px;
  }
}

.pdf-pages-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0 auto;
}

/* desktop: no zoom 100% a página não precisa ocupar telas muito largas */
@media (min-width: 1024px) {
  .pdf-pages-list {
    max-width: calc(900px * var(--zoom, 1));
  }
}

.pdf-page {
  width: 100%;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12), 0 6px 18px -10px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

.pdf-page canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.pdf-message {
  display: grid;
  place-items: center;
  padding: 48px 12px;
}
</style>
