// types/vite-plugin-daily-projects-list.d.ts
import { Plugin } from "vite";

declare module "vite" {
  interface DailyProjectsListPluginOptions {
    /**
     * 要扫描的项目目录，相对于项目根目录
     * @default 'src/projects'
     */
    scanDir?: string;

    /**
     * 生成的JSON文件输出目录，相对于项目根目录
     * @default 'src/generated'
     */
    outputDir?: string;

    /**
     * 生成的JSON文件名
     * @default 'projects-list.json'
     */
    filename?: string;

    /**
     * 自定义目录过滤器
     * @param dirent 目录项
     * @default (dirent) => dirent.isDirectory()
     */
    filter?: (dirent: import("fs").Dirent) => boolean;

    /**
     * 是否在控制台输出日志
     * @default true
     */
    verbose?: boolean;
  }

  /**
   * 创建每日项目列表生成插件
   * @param options 插件配置选项
   */
  export function createDailyProjectsListPlugin(
    options?: DailyProjectsListPluginOptions
  ): Plugin;
}
