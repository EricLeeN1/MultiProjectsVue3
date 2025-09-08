import { XRequest } from "vue-element-plus-x";

export const dataBase: any = {
  inputs: {},
  response_mode: "streaming",
  conversation_id: "",
  files: [],
};

const finish = () => {};

export const serviceRequest = new XRequest({
  baseURL: "",
  type: "fetch",
  transformer: (e) => {
    console.log("transformer:", e);
    const a = e.trim().split("\n");
    const r = a.pop();
    return r;
  },
  onMessage: (msg) => {
    console.log("onMessage:", msg);
  },
  onError: (es, e) => {
    console.log("onError:", es, e);
  },
  onOpen: () => {
    console.log("onOpen");
  },
  onAbort: (messages) => {
    console.log("onAbort", messages);
  },
  onFinish: (data) => {
    console.log("onFinish:", data);
    // 这里调用的时候，会报 eslint 错误，说我们在使用前未定义
    // 'finish' was used before it was defined.
    // 我们只有在 上面定义一个 finish 空方法，在下面进行赋值
    // 其实这里就是执行，useSend 的 finish 方法
    finish();
  },
});

export const generateFakeItems = (count: number): any[] => {
  const messages: any[] = [];
  const avatarUrl =
    "https://minio.smxzhcs.cn/smxol-pre/TuChuang/public/79ff88f9-63a0-448f-bcbc-a0ecea254515.png";
  const avartAiUrl =
    "https://minio.smxzhcs.cn/smxol-pre/TuChuang/public/65ea2918-7f88-4983-b224-63e53b2107d8.png";
  for (let i = 0; i < count; i++) {
    const role = i % 2 === 0 ? "ai" : "user";
    const placement = role === "ai" ? "start" : "end";
    const key = i + 1;
    const content =
      role === "ai"
        ? `#### 标题 \n 这是一个 Markdown 示例。\n - 列表项 1 \n - 列表项 2 **粗体文本** 和 *斜体文本* \n \`\`\`javascript \n console.log('Hello, world!'); \n \`\`\``
        : `哈哈哈，让我试试`;
    const loading = false;
    const shape = "corner";
    const variant = role === "ai" ? "filled" : "outlined";
    const isMarkdown = role === "ai";
    const typing = role === "ai" ? i === count - 1 : false;

    messages.push({
      key, // 唯一标识
      role, // user | ai 自行更据模型定义
      placement, // start | end 气泡位置
      content, // 消息内容 流式接受的时候，只需要改这个值即可
      loading, // 当前气泡的加载状态
      shape, // 气泡的形状
      // variant, // 气泡的样式
      noStyle: true,
      isMarkdown, // 是否渲染为 markdown
      typing, // 是否开启打字器效果 该属性不会和流式接受冲突
      isFog: role === "ai", // 是否开启打字雾化效果，该效果 v1.1.6 新增，且在 typing 为 true 时生效，该效果会覆盖 typing 的 suffix 属性
      avatar: role === "ai" ? avartAiUrl : avatarUrl,
      avatarSize: "40px", // 头像占位大小
      avatarGap: "10px", // 头像与气泡之间的距离
      avatarShape: role === "ai" ? "square" : "circle", // 头像的形状，支持 circle | square
    });
  }
  return messages;
};
