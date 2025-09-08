import fs from "fs";
import path from "path";

/**
 * @name Config
 * @description 项目配置
 */

// 应用名
export const APP_TITLE = "Vite-Vue3";

// 本地服务端口
export const VITE_PORT = 9527;

// 设计图高度
export const MAX_HEIGHT = 1080;

// prefix
export const API_PREFIX = "/api";

// serve
export const API_BASE_URL = "/api";
export const API_TARGET_URL = "http://192.168.8.84:8338";
// export const API_TARGET_URL = "https://presmx.gantangzw.cn";

// mock
export const MOCK_API_BASE_URL = "/mock/api";
export const MOCK_API_TARGET_URL = "http://localhost:9527";

// iconfontUrl
export const ICONFONTURL = `//at.alicdn.com/t/font_3004192_9jmc1z9neiw.js`; // 去色版

// 包依赖分析
export const ANALYSIS = false;

// 代码压缩
export const COMPRESSION = true;

// 删除 console
export const VITE_DROP_CONSOLE = true;

export const getProjects = () => {
  // 遍历projects，生成rewrites数组
  // 过滤掉badDirectoryArrs内的所有脏目录
  const projects = fs.readdirSync("src/projects");
  const badDirectoryArrs = [".DS_Store"];
  return projects.filter((project) => !badDirectoryArrs.includes(project));
};
export const generateRewrites = (basePath) => {
  const projects = getProjects();
  console.log(process.cwd());
  // 遍历projects，生成rewrites数组
  // 生成rewrites数组，用于vite preview时，重写路由
  return projects.map((project) => ({
    from: new RegExp(`^${basePath}${project}/?$`),
    to: `${basePath}${project}/index.html`,
  }));
};

export const generateAlias = () => {
  // 便利目录，自动生成alias数组
  const projects = getProjects();
  const alias = {};
  projects.forEach((project) => {
    alias[`@${project}`] = path.resolve(
      process.cwd(),
      `src/projects/${project}`
    );
  });
  return alias;
};

// 从文件路径提取项目名称
export const getProjectName = (filePath: string | undefined): string => {
  if (!filePath) return "shared";
  const match = filePath.match(/src\/projects\/([^/]+)/);
  return match ? match[1] : "shared";
};

// 判断是否为共享chunk
export const isSharedChunk = (chunkInfo: any): boolean => {
  return (
    chunkInfo.name.includes("shared") ||
    chunkInfo.name.includes("vendor") ||
    !chunkInfo.facadeModuleId?.includes("projects/")
  );
};

// 获取资源类型
export const getAssetType = (filename: string): string => {
  const ext = path.extname(filename).slice(1);
  if (["png", "jpg", "jpeg", "gif", "svg", "webp"].includes(ext)) {
    return "images";
  }
  if (["woff", "woff2", "ttf", "eot"].includes(ext)) {
    return "fonts";
  }
  if (ext === "css") {
    return "css";
  }
  return "misc";
};
