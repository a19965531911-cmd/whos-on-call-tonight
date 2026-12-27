import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const repo = "https://github.com/a19965531911-cmd/whos-on-call-tonight.git";
const enabled = spawnSync(
  "git",
  ["config", "--local", "--get", "mingde.publish"],
  { encoding: "utf8" },
);
if (enabled.stdout?.trim() !== "true") process.exit(0);
if (
  git("branch", "--show-current") !== "main" ||
  git("remote", "get-url", "--push", "origin") !== repo
)
  throw Error("发布目标与维护工作区不一致");
const files = [
  ".gitignore",
  "AGENTS.md",
  "README.md",
  "GUIDE.md",
  "media/cover.svg",
  "media/ward.png",
  "media/ward-night.png",
  "THIRD_PARTY.txt",
  "build.mjs",
  "publish.mjs",
  "test.cjs",
  "midnight-test.cjs",
  "media/midnight.png",
  "main.tsx",
  "midnight.ts",
  "MidnightDesk.tsx",
  "midnight.css",
  "style.css",
  "data.ts",
  "engine.ts",
  "integrated.ts",
  "story.ts",
  "package.json",
  "package-lock.json",
  "docs/.nojekyll",
  "docs/index.html",
];
if (
  git("diff", "--cached", "--name-only")
    .split("\n")
    .some((x) => x && !files.includes(x))
)
  throw Error("暂存区有其他文件，停止发布");
execFileSync(process.execPath, [process.env.npm_execpath, "run", "check"], {
  stdio: "inherit",
});
execFileSync(process.execPath, ["test.cjs"], { stdio: "inherit" });
execFileSync(process.execPath, ["midnight-test.cjs"], { stdio: "inherit" });
fs.copyFileSync("index.html", "docs/index.html");
for (const f of files) {
  const data = fs.readFileSync(f, "utf8");
  if (
    /gh[pousr]_[a-zA-Z0-9]{30,}|github_pat_[a-zA-Z0-9_]{40,}|[A-Z]:[\\/]Users[\\/]|BEGIN (?:RSA |OPENSSH )?PRIVATE KEY/i.test(
      data,
    )
  )
    throw Error("需要人工核对 " + f);
}
git("add", "--", ...files);
if (git("diff", "--cached", "--name-only"))
  console.log(
    git("commit", "-m", "更新明德医院药理学工作站与试玩版", "--", ...files),
  );
execFileSync("git", ["push", "-u", "origin", "main"], { stdio: "inherit" });
console.log("Published", git("rev-parse", "HEAD"));
