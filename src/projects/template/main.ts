import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import "amfe-flexible/index.js";
import "normalize.css/normalize.css";
import "animate.css";
import "@/assets/styles/index.scss";
import "vant/es/toast/style";

const app = createApp(App);
app.use(router).mount("#app");
