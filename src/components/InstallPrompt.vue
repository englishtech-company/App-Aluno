<template>
  <aside v-if="visible" class="install card" role="complementary" aria-label="Instalar aplicativo">
    <img src="/icons/icon-192.png" alt="" width="44" height="44" class="install-icon" />
    <div class="install-text">
      <strong>Instale o app EnglishTech</strong>
      <small v-if="deferred" class="muted">Acesso rápido, em tela cheia, direto da sua tela inicial.</small>
      <small v-else class="muted">
        Toque em <strong>Compartilhar</strong> e depois em <strong>Adicionar à Tela de Início</strong>.
      </small>
    </div>
    <button v-if="deferred" type="button" class="btn btn-primary btn-sm" @click="install">Instalar</button>
    <button type="button" class="icon-btn" aria-label="Dispensar" @click="dismiss">
      <AppIcon name="x" :size="18" />
    </button>
  </aside>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import AppIcon from "@/components/AppIcon.vue";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const KEY = "englishtech_install_dismissed";

const deferred = ref<InstallEvent | null>(null);
const dismissed = ref(readDismissed());
const standalone = ref(isStandalone());

const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isMobile = isIos || /android/i.test(navigator.userAgent);

// Só aparece no navegador do celular: em app instalado (tela cheia) não faz sentido.
const visible = computed(() => !standalone.value && !dismissed.value && isMobile && (isIos || deferred.value));

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function readDismissed(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

function dismiss() {
  dismissed.value = true;
  try {
    localStorage.setItem(KEY, "1");
  } catch {
    // armazenamento indisponível: some só nesta sessão
  }
}

async function install() {
  if (!deferred.value) return;
  await deferred.value.prompt();
  await deferred.value.userChoice;
  deferred.value = null;
}

function onBeforeInstall(event: Event) {
  event.preventDefault();
  deferred.value = event as InstallEvent;
}

function onInstalled() {
  standalone.value = true;
}

onMounted(() => {
  window.addEventListener("beforeinstallprompt", onBeforeInstall);
  window.addEventListener("appinstalled", onInstalled);
});

onBeforeUnmount(() => {
  window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  window.removeEventListener("appinstalled", onInstalled);
});
</script>

<style scoped>
.install {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 12px var(--gutter) 0;
  padding: 10px 12px;
}

.install-icon {
  border-radius: 10px;
  flex-shrink: 0;
}

.install-text {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  font-size: 0.88rem;
}
</style>
