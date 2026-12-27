import { build } from "esbuild";
import fs from "node:fs";
import subset from "subset-font";
const texts = [
  "main.tsx",
  "data.ts",
  "integrated.ts",
  "story.ts",
  "MidnightDesk.tsx",
  "midnight.ts",
]
  .map((f) => fs.readFileSync(f, "utf8"))
  .join("");
const han = [...new Set(texts.match(/[\u3000-\u9fff\uff00-\uffef]/g))].join("");
let fonts = "",
  license = "";
for (const [name, family, lang, chars] of [
  ["manrope", "MD Latin", "latin", ""],
  ["noto-sans-sc", "MD Sans", "chinese-simplified", han],
  ["noto-serif-sc", "MD Serif", "chinese-simplified", han],
]) {
  const base = "node_modules/@fontsource-variable/" + name + "/";
  const src = fs.readFileSync(
    base + "files/" + name + "-" + lang + "-wght-normal.woff2",
  );
  const data = chars
    ? await subset(src, chars, { targetFormat: "woff2" })
    : src;
  fonts +=
    '@font-face{font-family:"' +
    family +
    '";font-style:normal;font-weight:200 900;font-display:swap;src:url(data:font/woff2;base64,' +
    data.toString("base64") +
    ') format("woff2")}\n';
  license +=
    name +
    " (SIL OFL 1.1)\n" +
    fs.readFileSync(base + "LICENSE", "utf8") +
    "\n";
}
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
  '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>今晚谁值班？ 3.0 · 明德医院</title><style>' +
    fonts +
    fs.readFileSync("style.css", "utf8") +
    fs.readFileSync("midnight.css", "utf8") +
    '</style><div id="root"></div><script>' +
    result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") +
    "</script><!--" +
    license.replaceAll("--", "—") +
    "--></html>",
);
