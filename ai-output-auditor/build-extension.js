const fs = require("fs");
const path = require("path");

const srcDir = path.join(__dirname, "src", "extension");
const distDir = path.join(__dirname, "dist", "extension");

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

const filesToCopy = ["manifest.json", "styles.css", "popup.html", "dashboard.html", "benchmark.html"];
filesToCopy.forEach((file) => {
  const srcPath = path.join(srcDir, file);
  const destPath = path.join(distDir, file);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
    console.log(`Copied ${file} to dist/extension/`);
  }
});

const iconsDir = path.join(distDir, "icons");
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}
console.log("Extension build complete!");
