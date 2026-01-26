const fs = require("fs");
const path = require("path");

// 获取命令行参数。假设命令是 npm run copy-dir -- targetName
// 使用 process.argv[2] 来获取传递过来的新文件夹名称
const newDirName = process.argv[2];
console.log("目录名字：", newDirName);
if (!newDirName) {
  console.error(
    "请提供新文件夹的名称! 例如: npm run copy-dir -- my-new-component"
  );
  process.exit(1);
}

// 定义源目录路径（这里以复制 src/projects/template 为例）
const sourceDir = path.join(__dirname, "src", "projects", "template");
// 定义目标目录路径（复制到同级目录，即 src/projects/[新文件夹名]）
const targetDir = path.join(__dirname, "src", "projects", newDirName);

// 递归复制目录的函数
function copyDirRecursive(source, target) {
  console.log(`Copying ${source} to ${target}`);
  // 检查目标目录是否存在，不存在则创建
  if (!fs.existsSync(target)) {
    fs.mkdirSync(target, { recursive: true });
  }

  // 读取源目录下的所有文件和子目录
  const items = fs.readdirSync(source, { withFileTypes: true });

  for (const item of items) {
    const sourcePath = path.join(source, item.name);
    const targetPath = path.join(target, item.name);

    if (item.isDirectory()) {
      // 如果是目录，则递归复制
      copyDirRecursive(sourcePath, targetPath);
    } else {
      // 如果是文件，则直接复制
      fs.copyFileSync(sourcePath, targetPath);
    }
  }
}

// 执行复制
try {
  copyDirRecursive(sourceDir, targetDir);
  console.log(`成功将 "${sourceDir}" 复制到 "${targetDir}"`);
} catch (error) {
  console.error("复制过程中出现错误:", error);
}
