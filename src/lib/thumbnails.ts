import { openPdf } from "@/lib/pdf";
import { downloadLibraryMaterial } from "@/lib/portal";
import type { LibraryMaterial } from "@/lib/types";

/**
 * Capa dos materiais = 1ª página do PDF, renderizada no próprio aparelho.
 * - Gerada só quando o card aparece na tela (ver MaterialThumb).
 * - No máximo 2 geração ao mesmo tempo (cada uma baixa o PDF).
 * - Guardada no IndexedDB: depois da 1ª vez não baixa o PDF de novo.
 */

const DB_NAME = "englishtech-thumbs";
const STORE = "covers";
const WIDTH = 360; // px; suficiente para cards de até ~180px em telas 2x
const MAX_BYTES = 40 * 1024 * 1024;
const CONCURRENCY = 2;

const urls = new Map<string, string>();
const pending = new Map<string, Promise<string | null>>();
const queue: (() => void)[] = [];
let running = 0;

const keyOf = (m: LibraryMaterial) => `${m.id}:${m.size}`;

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readCache(key: string): Promise<Blob | null> {
  const db = await openDb();
  if (!db) return null;

  return new Promise((resolve) => {
    const request = db.transaction(STORE).objectStore(STORE).get(key);
    request.onsuccess = () => resolve((request.result as Blob | undefined) ?? null);
    request.onerror = () => resolve(null);
  });
}

async function writeCache(key: string, blob: Blob): Promise<void> {
  const db = await openDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

function schedule<T>(task: () => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const run = () => {
      running++;
      task()
        .then(resolve, reject)
        .finally(() => {
          running--;
          queue.shift()?.();
        });
    };

    if (running < CONCURRENCY) run();
    else queue.push(run);
  });
}

async function renderFirstPage(material: LibraryMaterial): Promise<Blob | null> {
  const pdf = await openPdf(await downloadLibraryMaterial(material.id));

  try {
    const page = await pdf.getPage(1);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: WIDTH / base.width });

    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);

    const context = canvas.getContext("2d");
    if (!context) return null;

    await page.render({ canvasContext: context, viewport }).promise;

    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  } finally {
    pdf.destroy();
  }
}

export function canHaveCover(material: LibraryMaterial): boolean {
  const isPdf = material.mime_type.includes("pdf") || material.original_name.toLowerCase().endsWith(".pdf");
  return isPdf && material.size <= MAX_BYTES;
}

/** Retorna uma URL de imagem (object URL) ou null quando não há capa possível. */
export function getCover(material: LibraryMaterial): Promise<string | null> {
  const key = keyOf(material);

  const cached = urls.get(key);
  if (cached) return Promise.resolve(cached);

  if (!canHaveCover(material)) return Promise.resolve(null);

  const inflight = pending.get(key);
  if (inflight) return inflight;

  const promise = schedule(async () => {
    let blob = await readCache(key);

    if (!blob) {
      try {
        blob = await renderFirstPage(material);
      } catch {
        blob = null;
      }

      if (blob) await writeCache(key, blob);
    }

    if (!blob) return null;

    const url = URL.createObjectURL(blob);
    urls.set(key, url);
    return url;
  }).finally(() => pending.delete(key));

  pending.set(key, promise);
  return promise;
}

/** Chamado no logout: capas são do conteúdo do aluno. */
export async function clearCovers(): Promise<void> {
  urls.forEach((url) => URL.revokeObjectURL(url));
  urls.clear();

  const db = await openDb();
  if (db) db.transaction(STORE, "readwrite").objectStore(STORE).clear();
}
