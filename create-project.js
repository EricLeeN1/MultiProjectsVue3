const fs = require("fs");
const path = require("path");
const readline = require("readline");

// 创建readline接口
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// 询问项目名
rl.question("请输入新项目名：", (projectName) => {
  if (!projectName.trim()) {
    console.error("项目名不能为空！");
    rl.close();
    process.exit(1);
  }

  const projectNameTrimmed = projectName.trim();
  const templatePath = path.join(__dirname, "src", "projects", "template");
  const targetPath = path.join(
    __dirname,
    "src",
    "projects",
    projectNameTrimmed
  );

  // 检查目标目录是否已存在
  if (fs.existsSync(targetPath)) {
    console.error(`项目目录 ${targetPath} 已存在！`);
    rl.close();
    process.exit(1);
  }

  // 复制目录函数
  function copyDirectory(src, dest) {
    // 创建目标目录
    fs.mkdirSync(dest, { recursive: true });

    // 读取源目录内容
    const files = fs.readdirSync(src);

    files.forEach((file) => {
      const srcFile = path.join(src, file);
      const destFile = path.join(dest, file);

      // 检查是否为目录
      if (fs.lstatSync(srcFile).isDirectory()) {
        // 递归复制子目录
        copyDirectory(srcFile, destFile);
      } else {
        // 复制文件
        fs.copyFileSync(srcFile, destFile);
      }
    });
  }

  try {
    // 复制模板目录到目标目录
    copyDirectory(templatePath, targetPath);
    console.log(`成功复制模板目录到 ${targetPath}`);

    // 修改router/index.ts文件
    const routerPath = path.join(targetPath, "router", "index.ts");
    if (fs.existsSync(routerPath)) {
      let routerContent = fs.readFileSync(routerPath, "utf8");

      // 替换template为新项目名
      const oldStr = `history: createWebHistory(import.meta.env.VITE_APP_BASE + "template/"),`;
      const newStr = `history: createWebHistory(import.meta.env.VITE_APP_BASE + "${projectNameTrimmed}/"),`;

      routerContent = routerContent.replace(oldStr, newStr);

      // 写入修改后的内容
      fs.writeFileSync(routerPath, routerContent, "utf8");
      console.log(`成功修改 ${routerPath} 文件`);
    } else {
      console.error(`未找到 ${routerPath} 文件`);
    }

    // 修改views/index.vue文件
    const viewsIndexPath = path.join(targetPath, "views", "index.vue");
    if (fs.existsSync(viewsIndexPath)) {
      let viewsContent = fs.readFileSync(viewsIndexPath, "utf8");

      // 替换template为新项目名
      const oldViewStr = `<div>template</div>`;
      const newViewStr = `<div>${projectNameTrimmed}</div>`;

      viewsContent = viewsContent.replace(oldViewStr, newViewStr);

      // 写入修改后的内容
      fs.writeFileSync(viewsIndexPath, viewsContent, "utf8");
      console.log(`成功修改 ${viewsIndexPath} 文件`);
    } else {
      console.error(`未找到 ${viewsIndexPath} 文件`);
    }

    console.log(`\n项目 ${projectNameTrimmed} 创建成功！`);
  } catch (error) {
    console.error("创建项目失败：", error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
});
