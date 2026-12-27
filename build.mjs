import { build } from "esbuild";
import fs from "node:fs";
const result = await build({
  entryPoints: ["main.tsx"],
  bundle: true,
  minify: true,
  jsx: "automatic",
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
});
fs.writeFileSync(
  "index.html",
  '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>今晚谁值班？ · 明德医院医生工作站</title><style>' +
    fs.readFileSync("style.css", "utf8") +
    '</style><div id="root"></div><script>' +
    result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") +
    "</script></html>",
);
