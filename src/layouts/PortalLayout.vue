<template>
  <div class="shell">
    <!-- Sidebar (desktop) -->
    <aside class="sidebar" aria-label="Menu principal">
      <RouterLink :to="{ name: 'Dashboard' }" class="brandmark" aria-label="EnglishTech · início">
        <img src="/brand/iconewhite.png" alt="" width="44" height="44" />
        <span class="wordmark">ENGLISH<b>TECH</b></span>
      </RouterLink>

      <nav class="sidebar-nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.name"
          :to="{ name: item.name }"
          class="sidebar-link"
          :class="{ active: isActive(item) }"
        >
          <AppIcon :name="item.icon" :size="22" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="sidebar-user">
        <RouterLink :to="{ name: 'Profile' }" class="sidebar-user-info">
          <span class="avatar">{{ userInitials }}</span>
          <span class="sidebar-user-text">
            <strong>{{ auth.user?.name }}</strong>
            <small>{{ auth.user?.email }}</small>
          </span>
        </RouterLink>
        <NotificationBell placement="side" />
        <button type="button" class="sidebar-logout" aria-label="Sair" title="Sair" @click="logout">
          <AppIcon name="logout" :size="18" />
        </button>
      </div>
    </aside>

    <div class="main">
      <!-- Topo (mobile) -->
      <header class="topbar">
        <RouterLink :to="{ name: 'Dashboard' }" class="brandmark" aria-label="EnglishTech · início">
          <img src="/brand/iconewhite.png" alt="" width="38" height="38" />
          <span class="wordmark">ENGLISH<b>TECH</b></span>
        </RouterLink>
        <NotificationBell />
      </header>

      <InstallPrompt />

      <main class="content">
        <RouterView v-slot="{ Component }">
          <Transition name="fade" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </main>
    </div>

    <!-- Dock flutuante (mobile): o item ativo se expande e mostra o nome -->
    <nav class="dock" aria-label="Navegação">
      <RouterLink
        v-for="item in bottomItems"
        :key="item.name"
        :to="{ name: item.name }"
        class="dock-link"
        :class="{ active: isActive(item, true) }"
        :aria-label="item.label"
      >
        <AppIcon :name="item.icon" :size="22" />
        <span class="dock-label">{{ item.short ?? item.label }}</span>
      </RouterLink>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppIcon, { type IconName } from "@/components/AppIcon.vue";
import InstallPrompt from "@/components/InstallPrompt.vue";
import NotificationBell from "@/components/NotificationBell.vue";
import { initials } from "@/lib/format";
import { useAuthStore } from "@/stores/auth";

type NavItem = {
  name: string;
  label: string;
  short?: string;
  icon: IconName;
  match?: string[];
};

const navItems: NavItem[] = [
  { name: "Dashboard", label: "Início", icon: "home" },
  { name: "Lessons", label: "Minhas aulas", short: "Aulas", icon: "calendar" },
  { name: "Financial", label: "Financeiro", icon: "wallet", match: ["ChargeDetail"] },
  { name: "Library", label: "Biblioteca", icon: "book", match: ["LibraryViewer"] },
  { name: "Documents", label: "Documentos", icon: "file", match: ["DocumentViewer"] },
  { name: "Profile", label: "Meu perfil", short: "Perfil", icon: "user" },
];

// No celular, Documentos fica acessível pelo Perfil e pelo Início.
const bottomItems = navItems.filter((item) => item.name !== "Documents");

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const userInitials = computed(() => initials(auth.user?.name));

function isActive(item: NavItem, bottomNav = false): boolean {
  const current = String(route.name ?? "");
  if (current === item.name || item.match?.includes(current)) return true;
  return bottomNav && item.name === "Profile" && ["Documents", "DocumentViewer"].includes(current);
}

async function logout() {
  await auth.logout();
  router.replace({ name: "Login" });
}
</script>

<style scoped>
.shell {
  min-height: 100dvh;
}

/* ---------- Marca ---------- */

.brandmark {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.brandmark img {
  border-radius: 50%;
  flex-shrink: 0;
}

/* "ENGLISH" em vinho + "TECH" em lavanda, como no logo */
.wordmark {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 1.02rem;
  letter-spacing: 0.14em;
  color: var(--brand);
}

.wordmark b {
  font-weight: 800;
  color: var(--lilac);
}

/* ---------- Sidebar (desktop) ---------- */

.sidebar {
  display: none;
}

@media (min-width: 1024px) {
  .sidebar {
    position: fixed;
    inset: 0 auto 0 0;
    width: var(--sidebar-w);
    display: flex;
    flex-direction: column;
    gap: 28px;
    padding: 28px 20px 20px;
    z-index: 20;
  }

  .main {
    margin-left: var(--sidebar-w);
  }
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.sidebar-link {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 16px;
  min-height: 50px;
  border-radius: 16px;
  color: var(--text-muted);
  font-weight: 700;
  font-size: 0.97rem;
  transition: background-color 0.15s, color 0.15s;
}

.sidebar-link:hover {
  background: var(--surface);
  color: var(--text);
}

.sidebar-link.active {
  background: var(--btn-bg);
  color: #fff;
  box-shadow: 0 4px 0 var(--btn-edge);
}

.sidebar-user {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px;
  border-radius: 20px;
  background: var(--surface);
  border: 1px solid var(--border);
}

.sidebar-user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
}

.avatar {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 14px;
  background: var(--lilac);
  color: #1b1220;
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 0.9rem;
  flex-shrink: 0;
}

.sidebar-user-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.sidebar-user-text strong,
.sidebar-user-text small {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-user-text strong {
  font-size: 0.875rem;
}

.sidebar-user-text small {
  color: var(--text-soft);
  font-size: 0.75rem;
}

.sidebar-logout {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--text-muted);
  flex-shrink: 0;
}

.sidebar-logout:hover {
  background: var(--danger-soft);
  color: var(--danger);
}

/* ---------- Topo (mobile) ---------- */

.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: calc(var(--topbar-h) + env(safe-area-inset-top));
  padding: env(safe-area-inset-top) var(--gutter) 0;
  background: var(--bg);
}

@media (min-width: 1024px) {
  .topbar {
    display: none;
  }
}

/* ---------- Conteúdo ---------- */

.content {
  padding-bottom: calc(var(--bottomnav-h) + env(safe-area-inset-bottom) + 12px);
}

@media (min-width: 1024px) {
  .content {
    padding-bottom: 32px;
  }
}

/* ---------- Dock (mobile) ---------- */

.dock {
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: calc(12px + env(safe-area-inset-bottom));
  z-index: 30;
  display: flex;
  gap: 4px;
  max-width: 440px;
  margin: 0 auto;
  padding: 7px;
  border-radius: 28px;
  background: var(--dock-bg);
  box-shadow: 0 20px 36px -14px rgba(27, 18, 32, 0.6);
}

@media (min-width: 1024px) {
  .dock {
    display: none;
  }
}

.dock-link {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 52px;
  border-radius: 21px;
  color: var(--dock-fg);
  transition: flex-grow 0.32s cubic-bezier(0.3, 0.8, 0.3, 1), background-color 0.2s, color 0.2s;
}

.dock-link.active {
  flex-grow: 2.7;
  background: var(--btn-bg);
  color: #fff;
  box-shadow: 0 3px 0 var(--btn-edge);
}

.dock-label {
  display: none;
  font-weight: 800;
  font-size: 0.84rem;
  white-space: nowrap;
}

.dock-link.active .dock-label {
  display: inline;
}

/* ---------- Transições ---------- */

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.14s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
