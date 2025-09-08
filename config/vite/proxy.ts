import { API_BASE_URL, API_TARGET_URL } from "../constant";
import { ProxyOptions } from "vite";

type ProxyTargetList = Record<string, ProxyOptions>;
console.log(API_TARGET_URL, API_BASE_URL);

const ret: ProxyTargetList = {
  // test
  [API_BASE_URL]: {
    target: API_TARGET_URL,
    ws: true, //代理websocked
    changeOrigin: true,
    // rewrite: (path) =>  // path.replace(new RegExp(`^${API_BASE_URL}`), API_BASE_URL), // 链接预生产开启代理
    rewrite: (path) => path.replace(new RegExp(`^${API_BASE_URL}`), ""),
    bypass: (req, res, options) => {
      if (req.headers.accept?.includes("text/event-stream")) {
        console.log("Skipping proxy for SSE.");
        return req.url;
      }
    },
  },
  // mock
  // [MOCK_API_BASE_URL]: {
  //   target: MOCK_API_TARGET_URL,
  //   changeOrigin: true,
  //   rewrite: (path) => path.replace(new RegExp(`^${MOCK_API_BASE_URL}`), '/api'),
  // },
};

export default ret;
