// 创建一个配置好基础URL的实例
import hookFetch from "hook-fetch";
import { sseTextDecoderPlugin } from "hook-fetch/plugins";
// const headers: any = JSON.parse(window.localStorage.getItem("headers") || "{}");

const request = hookFetch.create({
  headers: {
    // Authorization: `Bearer ${API_KEY}`,
    // ...headers,
    "Content-Type": "application/json;charset=utf-8",
  },
  timeout: 5000, // 超时时间 (毫秒)
});

// 注册插件
request.use(sseTextDecoderPlugin({ json: true, prefix: "data:" }));
export default request;
