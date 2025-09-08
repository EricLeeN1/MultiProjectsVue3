import fs from "fs";
import path from "path";
import type { Plugin } from "vite";
import { loadEnv } from "vite";

export interface DailyProjectsListPluginOptions {
  scanDir?: string;
  outputDir?: string;
  filename?: string;
  filter?: (dirent: fs.Dirent) => boolean;
  verbose?: boolean;
}

export function upsertEnvVariable(
  key: string,
  value: string,
  envPath = ".env"
) {
  const fullPath = path.resolve(process.cwd(), envPath);
  let envContent = "";

  if (fs.existsSync(fullPath)) {
    envContent = fs.readFileSync(fullPath, "utf-8");
  }

  const lines = envContent.split("\n");
  let found = false;
  const newLines = lines.map((line) => {
    const match = line.match(/^([^=#]+?)\s*=\s*(.*)$/);
    if (match && match[1].trim() === key) {
      found = true;
      return `${key}=${value}`;
    }
    return line;
  });

  if (!found) {
    // 添加到文件末尾，前面加一个空行如果文件非空
    if (newLines.length > 0 && newLines[newLines.length - 1].trim() !== "") {
      newLines.push("");
    }
    newLines.push(`${key}=${value}`);
  }

  // 保留原始换行符风格
  const lineEnding = envContent.includes("\r\n") ? "\r\n" : "\n";
  fs.writeFileSync(fullPath, newLines.join(lineEnding), "utf-8");
}

const createDailyProjectsList = (
  projectsDir: string,
  outputFile: string,
  verbose: boolean
) => {
  // 读取项目目录
  const dirents = fs.readdirSync(projectsDir, { withFileTypes: true });
  const projectDirs = dirents
    .filter((dirent) => dirent.isDirectory())
    .map((dirent) => dirent.name);

  // 创建输出目录
  const outputDir = path.dirname(outputFile);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // 写入JSON文件
  fs.writeFileSync(
    outputFile,
    JSON.stringify(
      {
        projects: projectDirs,
        generatedAt: new Date().toISOString(),
      },
      null,
      2
    )
  );

  if (verbose) console.log(`项目列表构建在: ${outputFile}`);

  // 更新环境标记（写入 .env 文件可能需要更谨慎处理）
  const today = new Date().toDateString();
  // 更新或添加环境变量
  upsertEnvVariable("VITE_PROJECTS_LIST_DATE", today);
};

export const createDailyProjectsListPlugin = (
  options: DailyProjectsListPluginOptions = {}
): Plugin => {
  const {
    scanDir = "src/projects",
    outputDir = "src/generated",
    filename = "projects-list.json",
    filter = (dirent) => dirent.isDirectory(),
    verbose = true,
  } = options;
  return {
    name: "create-daily-projects-list",
    config(_, { mode }) {
      // 只读取环境变量，不在此处修改配置或返回布尔值
      const env = loadEnv(mode, process.cwd());
      const today = new Date().toDateString();

      // 如果已生成过且日期一致，则跳过生成逻辑
      if (env.VITE_PROJECTS_LIST_DATE === today) {
        if (verbose) console.log("项目列表是最新的，跳过构建");
        return;
      }
      const projectsDir = path.resolve(process.cwd(), scanDir);
      const outputFile = path.resolve(process.cwd(), outputDir, filename);

      try {
        createDailyProjectsList(projectsDir, outputFile, verbose);
      } catch (error) {
        if (verbose) console.error("生成项目列表失败:", error);
      }
    },
  };
};
