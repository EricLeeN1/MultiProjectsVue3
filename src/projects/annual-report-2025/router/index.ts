import { createRouter, createWebHistory, RouteRecordRaw } from "vue-router";

const routes: Array<RouteRecordRaw> = [
  {
    path: "/",
    name: "Home",
    component: () => import("@template/views/index.vue"), // 懒加载组件
  },
];

const router = createRouter({
  history: createWebHistory(
    import.meta.env.VITE_APP_BASE + "annual-report-2025/"
  ),
  routes,
});

export default router;
