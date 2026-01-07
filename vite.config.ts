import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import AutoImport from "unplugin-auto-import/vite"; // 依赖按需自动导入
import Components from "unplugin-vue-components/vite";
import { VantResolver } from "unplugin-vue-components/resolvers";
import { createMpaPlugin } from "vite-plugin-virtual-mpa";
// import { viteMockServe } from "vite-plugin-mock"; // mock数据
import visualizer from "rollup-plugin-visualizer"; // 包依赖分析可视化
import compressPlugin from "vite-plugin-compression"; // 代码压缩
import postCssPxToRem from "postcss-pxtorem";
import autoprefixer from "autoprefixer";
import path from "path";
import eslintPlugin from "vite-plugin-eslint";
import proxy from "./config/vite/proxy";
import PkgConfig from "vite-plugin-package-config";
import OptimizationPersist from "vite-plugin-optimize-persist"; // 资源预构建
import {
  VITE_PORT,
  VITE_DROP_CONSOLE,
  generateRewrites,
  generateAlias,
  getProjectName,
  isSharedChunk,
  getAssetType,
} from "./config/constant";
// 尝试添加文件扩展名，确保能正确找到模块
import { createDailyProjectsListPlugin } from "./plugins/index";

// const mpa = mpaPlugin.default;
console.log(path.resolve(__dirname));

// https://vitejs.dev/config/
export default ({ mode, command }) => {
  console.log(mode, command);
  console.log(process.cwd());
  const env = loadEnv(mode, process.cwd());
  console.log(env.VITE_PROJECTS_LIST_DATE, env.VITE_APP_BASE);
  console.log(env);
  const { VITE_APP_ENV, VITE_APP_BASE } = env;
  // 判断是打生产环境包
  const isProd = VITE_APP_ENV === "production";
  const base = VITE_APP_BASE;
  // 根据是否生产环境，动态设置压缩配置 如果是生产环境，添加Terser的配置
  const buildConfig: any = {
    target: "esnext",
    minify: isProd ? "terser" : "esbuild", // 根据环境选择压缩工具
    terserOptions: isProd
      ? {
          compress: {
            drop_console: VITE_DROP_CONSOLE, // 删除 console
            drop_debugger: VITE_DROP_CONSOLE, // 删除 debugger
          },
          format: {
            comments: false, // 删除所有注释
          },
        }
      : "",
    rollupOptions: {
      // output: {
      // 资源文件路径配置
      // assetFileNames: (assetInfo) => {
      //   const extType = getAssetType(assetInfo.name);
      //   const projectName = getProjectName(assetInfo.name);
      //   // 公共资源
      //   if (
      //     projectName === "shared" ||
      //     assetInfo.name.includes("node_modules")
      //   ) {
      //     return `assets/${extType}/[name].[hash][extname]`;
      //   }
      //   // 项目专属资源 - 直接放在项目目录下
      //   return `${projectName}/${extType}/[name].[hash][extname]`;
      // },
      // // JS文件路径配置
      // chunkFileNames: (chunkInfo) => {
      //   if (isSharedChunk(chunkInfo)) {
      //     return "assets/js/[name].[hash].js";
      //   }
      //   const projectName = getProjectName(chunkInfo.facadeModuleId);
      //   return `${projectName}/js/[name].[hash].js`;
      // },
      // entryFileNames: (chunkInfo) => {
      //   const projectName = getProjectName(chunkInfo.facadeModuleId);
      //   return `${projectName}/js/[name].[hash].js`;
      // },
      // // 手动分块策略
      // manualChunks(id) {
      //   // 将node_modules中的依赖提取到vendor
      //   if (id.includes("node_modules")) {
      //     return "vendor";
      //   }
      //   // 共享代码提取到shared
      //   if (id.includes("src/shared/")) {
      //     return "shared";
      //   }
      // },
      // },
    },
  };

  console.log(generateRewrites, generateRewrites(base));
  console.log(generateAlias());
  return defineConfig({
    base,
    plugins: [
      vue(),
      PkgConfig(),
      OptimizationPersist(),
      createDailyProjectsListPlugin({
        scanDir: "src/projects",
        outputDir: "src/generated",
        filename: "projects-list.json",
        verbose: true,
      }),
      createMpaPlugin({
        template: "src/template.html",
        htmlMinify: false,
        scanOptions: {
          scanDirs: "src/projects", // 扫描入口文件的目录
          entryFile: "main.ts", // 入口文件的名称
          filename: (name) => `${name}/index.html`,
          template: "src/template.html",
        },
        previewRewrites: [
          // 将基础路径重定向到index项目
          { from: new RegExp(`^${base}?$`), to: `${base}/index.html` },
          // {
          //   from: new RegExp(
          //     `^${process.env.NODE_ENV === "production" ? base : ""}/?$`
          //   ),
          //   to: `${
          //     process.env.NODE_ENV === "production" ? base : ""
          //   }index/index.html`,
          // },
          // 处理其他项目路径
          {
            from: new RegExp(`^${base}([^/]+)/?$`),
            to: `${base}$1/index.html`,
          },
          // 处理静态资源路径
          {
            from: new RegExp(`^${base}assets/.+`),
            to: (match) => match[0], // 返回完整匹配路径
          },
          // 404处理
          {
            from: new RegExp(`^${base}.*`),
            to: `${base}index/index.html`,
          },
          // ...generateRewrites(base), // 一个个列出
        ],
        watchOptions: {
          events: ["add", "unlink", "change"],
          include: ["**/projects/**"],
          handler: (ctx) => {
            console.log(ctx.type, ctx.file);
            // ctx.reloadPages();
          },
        },
      }),
      AutoImport({
        // targets to transform
        include: [
          /\.[tj]sx?$/, // .ts, .tsx, .js, .jsx
          /\.vue$/,
          /\.vue\?vue/, // .vue
          /\.md$/, // .md
        ],
        dts: "src/auto-imports.d.ts",

        // global imports to register
        imports: [
          // presets
          "vue",
          "vue-router",
          // custom
          {
            "@vueuse/core": [
              // named imports
              "useMouse", // import { useMouse } from '@vueuse/core',
              // alias
              ["useFetch", "useMyFetch"], // import { useFetch as useMyFetch } from '@vueuse/core',
            ],
            // axios: [
            //   // default imports
            //   ["default", "axios"], // import { default as axios } from 'axios',
            // ],
            // "[package-name]": [
            //   "[import-names]",
            //   // alias
            //   ["[from]", "[alias]"],
            // ],
          },
        ],

        // custom resolvers
        // see https://github.com/antfu/unplugin-auto-import/pull/23/
        resolvers: [VantResolver()],
      }),
      Components({
        dts: "src/components.d.ts",
        resolvers: [VantResolver()],
      }),
      eslintPlugin({
        // 配置
        cache: false, // 禁用 eslint 缓存
        fix: true,
        // include: [],
        exclude: [],
      }),
      // viteMockServe({
      //   ignore: /^\_/,
      //   mockPath: "mock",
      //   localEnabled: true,
      //   prodEnabled: false,
      //   // 开发环境无需关心
      //   // injectCode 只受prodEnabled影响
      //   // https://github.com/anncwb/vite-plugin-mock/issues/9
      //   // 下面这段代码会被注入 main.ts
      //   injectCode: `
      //       import { setupProdMockServer } from '../mock/_createProductionServer';

      //       setupProdMockServer();
      //       `,
      // }),
      {
        ...(visualizer({
          filename: "./node_modules/.cache/visualizer/stats.html",
          open: true,
          gzipSize: true,
          brotliSize: true,
        }) as any),
      },
      compressPlugin({
        ext: ".gz",
        deleteOriginFile: false,
      }),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
        ...(generateAlias() as any),
      },
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@import "@/assets/styles/var.scss";',
        },
      },
      postcss: {
        plugins: [
          autoprefixer({
            overrideBrowserslist: [
              "Android 4.1",
              "iOS 7.1",
              "Chrome > 31",
              "ff > 31",
              "ie >= 8",
              "> 1%",
            ],
            grid: true,
          }),
          postCssPxToRem({
            rootValue({ file }) {
              return 37.5; // （设计稿/10）1rem的大小
            },
            propList: ["*"], // 需要转换的属性，这里选择全部都进行转换
            minPixelValue: 2,
          }),
        ],
      },
    },
    build: buildConfig,
    server: {
      host: "0.0.0.0",
      port: VITE_PORT,
      hmr: {
        host: "127.0.0.1",
        port: VITE_PORT,
      },
      open: true,
      proxy: proxy,
    },
  });
};
