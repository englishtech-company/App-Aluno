import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { useTermsStore } from "@/stores/terms";

declare module "vue-router" {
  interface RouteMeta {
    public?: boolean;
    title?: string;
    source?: "library" | "documents";
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    {
      path: "/login",
      name: "Login",
      component: () => import("@/views/LoginView.vue"),
      meta: { public: true, title: "Entrar" },
    },
    {
      path: "/terms",
      name: "Terms",
      component: () => import("@/views/TermsView.vue"),
      meta: { title: "Termos de uso" },
    },
    {
      path: "/",
      component: () => import("@/layouts/PortalLayout.vue"),
      children: [
        { path: "", redirect: { name: "Dashboard" } },
        {
          path: "dashboard",
          name: "Dashboard",
          component: () => import("@/views/DashboardView.vue"),
          meta: { title: "Início" },
        },
        {
          path: "lessons",
          name: "Lessons",
          component: () => import("@/views/LessonsView.vue"),
          meta: { title: "Minhas aulas" },
        },
        {
          path: "financial",
          name: "Financial",
          component: () => import("@/views/FinancialView.vue"),
          meta: { title: "Financeiro" },
        },
        {
          path: "financial/:id",
          name: "ChargeDetail",
          component: () => import("@/views/ChargeDetailView.vue"),
          meta: { title: "Detalhe da mensalidade" },
        },
        {
          path: "library",
          name: "Library",
          component: () => import("@/views/LibraryView.vue"),
          meta: { title: "Biblioteca" },
        },
        {
          path: "library/:id",
          name: "LibraryViewer",
          component: () => import("@/views/FileViewerView.vue"),
          meta: { title: "Material", source: "library" },
        },
        {
          path: "documents",
          name: "Documents",
          component: () => import("@/views/DocumentsView.vue"),
          meta: { title: "Documentos" },
        },
        {
          path: "documents/:id",
          name: "DocumentViewer",
          component: () => import("@/views/FileViewerView.vue"),
          meta: { title: "Documento", source: "documents" },
        },
        {
          path: "profile",
          name: "Profile",
          component: () => import("@/views/ProfileView.vue"),
          meta: { title: "Meu perfil" },
        },
      ],
    },
    {
      path: "/:pathMatch(.*)*",
      name: "NotFound",
      component: () => import("@/views/NotFoundView.vue"),
      meta: { public: true, title: "Página não encontrada" },
    },
  ],
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();

  if (!auth.bootstrapped) {
    await auth.fetchMe();
  }

  if (to.name === "Login" && auth.isAuthenticated) {
    return { name: "Dashboard" };
  }

  if (to.meta.public) {
    return true;
  }

  if (!auth.isAuthenticated) {
    return {
      name: "Login",
      query: to.fullPath !== "/" ? { redirect: to.fullPath } : undefined,
    };
  }

  // Termos de Uso: sem aceite da versão vigente, o aluno só acessa /terms.
  const terms = useTermsStore();
  await terms.load();

  if (terms.needsAcceptance && to.name !== "Terms") {
    return {
      name: "Terms",
      query: to.fullPath !== "/" && to.name !== "Dashboard" ? { redirect: to.fullPath } : undefined,
    };
  }

  return true;
});

router.afterEach((to) => {
  const appName = import.meta.env.VITE_APP_NAME || "EnglishTech";
  document.title = to.meta.title ? `${to.meta.title} · ${appName}` : `Área do Aluno · ${appName}`;
});

export default router;
