import "@/assets/main.css";

import { createApp } from "vue";
import { createPinia } from "pinia";

import App from "@/App.vue";
import router from "@/router";
import { onUnauthorized } from "@/lib/api";
import { useAuthStore } from "@/stores/auth";

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);

onUnauthorized(() => {
  useAuthStore(pinia).clearSession();

  const current = router.currentRoute.value;
  if (!current.meta.public) {
    router.replace({ name: "Login", query: { redirect: current.fullPath, expired: "1" } });
  }
});

app.mount("#app");

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
