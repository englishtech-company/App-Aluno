<template>
  <div class="shell">
    <!-- Sidebar (desktop) -->
    <aside class="sidebar" aria-label="Menu principal">
      <RouterLink :to="{ name: 'Dashboard' }" class="sidebar-brand">
        <img src="/brand/logowhite.png" alt="EnglishTech" width="200" height="50" />
      </RouterLink>
      <p class="sidebar-caption">Área do aluno</p>

      <nav class="sidebar-nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.name"
          :to="{ name: item.name }"
          class="sidebar-link"
          :class="{ active: isActive(item) }"
        >
          <AppIcon :name="item.icon" />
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
      <!-- Topbar (mobile) -->
      <header class="topbar">
        <RouterLink :to="{ name: 'Dashboard' }" class="topbar-brand" aria-label="Início">
          <img src="/brand/iconewhite.png" alt="" width="34" height="34" />
        </RouterLink>
        <span class="topbar-title">{{ route.meta.title }}</span>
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

    <!-- Bottom nav (mobile) -->
    <nav class="bottom-nav" aria-label="Navegação">
      <RouterLink
        v-for="item in bottomItems"
        :key="item.name"
        :to="{ name: item.name }"
        class="bottom-link"
        :class="{ active: isActive(item, true) }"
      >
        <AppIcon :name="item.icon" :size="22" />
        <span>{{ item.short ?? item.label }}</span>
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
    padding: 24px 16px 16px;
    background: #600123;
    color: #fff;
    z-index: 20;
  }

  .main {
    margin-left: var(--sidebar-w);
  }
}

.sidebar-brand img {
  width: 200px;
  height: auto;
  margin: 0 auto;
}

.sidebar-caption {
  text-align: center;
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.6);
  margin: 6px 0 28px;
  font-weight: 600;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.sidebar-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  color: rgba(255, 255, 255, 0.78);
  font-weight: 600;
  font-size: 0.95rem;
  transition: background-color 0.15s, color 0.15s;
}

.sidebar-link:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.sidebar-link.active {
  background: #fff;
  color: #600123;
}

.sidebar-user {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.08);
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
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: #a6a9ff;
  color: #2a1050;
  font-weight: 800;
  font-size: 0.85rem;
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
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.75rem;
}

.sidebar-logout {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: rgba(255, 255, 255, 0.75);
  flex-shrink: 0;
}

.sidebar-logout:hover {
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
}

/* ---------- Topbar (mobile) ---------- */

.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 12px;
  height: calc(var(--topbar-h) + env(safe-area-inset-top));
  padding: env(safe-area-inset-top) var(--gutter) 0;
  background: #600123;
  color: #fff;
}

.topbar-brand img {
  width: 34px;
  height: 34px;
  border-radius: 50%;
}

.topbar-title {
  flex: 1;
  font-weight: 700;
  font-size: 1.05rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (min-width: 1024px) {
  .topbar {
    display: none;
  }
}

/* ---------- Content ---------- */

.content {
  padding-bottom: calc(var(--bottomnav-h) + env(safe-area-inset-bottom) + 8px);
}

@media (min-width: 1024px) {
  .content {
    padding-bottom: 24px;
  }
}

/* ---------- Bottom nav (mobile) ---------- */

.bottom-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 30;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  height: calc(var(--bottomnav-h) + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  background: var(--surface);
  border-top: 1px solid var(--border);
  box-shadow: 0 -6px 20px -12px rgba(48, 10, 24, 0.25);
}

@media (min-width: 1024px) {
  .bottom-nav {
    display: none;
  }
}

.bottom-link {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  color: var(--text-soft);
  font-size: 0.7rem;
  font-weight: 600;
  position: relative;
}

.bottom-link.active {
  color: var(--brand);
}

.bottom-link.active::before {
  content: "";
  position: absolute;
  top: 0;
  width: 28px;
  height: 3px;
  border-radius: 0 0 3px 3px;
  background: var(--brand);
}

/* ---------- Transitions ---------- */

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
