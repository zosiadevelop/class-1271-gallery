/* build.js — ساخت نسخه‌ی نهایی و فشرده در پوشه‌ی dist */
const fs = require("fs");
const path = require("path");
const CleanCSS = require("clean-css");
const { minify } = require("terser");
const { minify: minifyHtml } = require("html-minifier-terser");

const ROOT = __dirname;
const SRC = path.join(ROOT, "source");
const DIST = path.join(ROOT, "dist");

const kb = (n) => (n / 1024).toFixed(1) + " KB";
const read = (p) => fs.readFileSync(p, "utf8");
const write = (p, data) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, data);
};

async function main() {
  /* ۱. پاک‌سازی و ساخت دوباره‌ی dist */
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  /* ۲. CSS — فشرده‌سازی با Clean-CSS */
  const cssIn = read(path.join(SRC, "assets/css/style.css"));
  const cssOut = new CleanCSS({ level: 1, sourceMap: false }).minify(cssIn);
  if (cssOut.errors.length) throw new Error("CSS: " + cssOut.errors.join(", "));
  write(path.join(DIST, "assets/css/style.css"), cssOut.styles);
  console.log("CSS  ", kb(cssIn.length), "->", kb(cssOut.styles.length));

  /* ۳. JavaScript — فشرده‌سازی با Terser (بدون source map) */
  const jsFiles = [
    { name: "script.js", module: false },
    { name: "vante.js", module: false }
  ];
  for (const f of jsFiles) {
    const jsIn = read(path.join(SRC, "assets/js", f.name));
    const res = await minify(jsIn, {
      module: f.module,
      compress: true,
      mangle: true,
      format: { comments: false },
      sourceMap: false
    });
    if (!res.code) throw new Error("JS: " + f.name);
    write(path.join(DIST, "assets/js", f.name), res.code);
    console.log("JS   ", f.name, kb(jsIn.length), "->", kb(res.code.length));
  }

  /* ۴. HTML — فشرده‌سازی با تنظیمات ایمن */
  const htmlIn = read(path.join(SRC, "index.html"));
  const htmlOut = await minifyHtml(htmlIn, {
    collapseWhitespace: true,
    removeComments: true,
    removeRedundantAttributes: false,
    removeAttributeQuotes: false,
    keepClosingSlash: true,
    caseSensitive: true,
    minifyCSS: false,
    minifyJS: false
  });
  write(path.join(DIST, "index.html"), htmlOut);
  console.log("HTML ", kb(htmlIn.length), "->", kb(htmlOut.length));

  /* ۵. کپی تصاویر و داده‌ی embed (بدون هیچ فایل منبع یا ابزار) */
  fs.cpSync(path.join(SRC, "assets/images"), path.join(DIST, "assets/images"), {
    recursive: true
  });
  fs.cpSync(
    path.join(SRC, "assets/js/photo-embed.js"),
    path.join(DIST, "assets/js/photo-embed.js")
  );

  console.log("Build complete ->", path.relative(ROOT, DIST));
}

main().catch((err) => {
  console.error("Build failed:", err);
  process.exit(1);
});
