const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("url");
const url =
  process.env.MD_GAME_URL || pathToFileURL(process.cwd() + "/index.html").href;
(async () => {
  const b = await chromium.launch({ channel: "msedge" });
  try {
    let errors = [];
    for (const mode of [0, 1]) {
      const p = await b.newPage({
        viewport: mode
          ? { width: 390, height: 844 }
          : { width: 1440, height: 900 },
        reducedMotion: mode ? "reduce" : "no-preference",
      });
      p.setDefaultTimeout(7000);
      p.setDefaultNavigationTimeout(45000);
      p.on("pageerror", (e) => {
        errors.push(e);
        console.log(e.message);
      });
      if (mode) await p.clock.install();
      if (!process.env.MD_GAME_URL) await p.context().setOffline(true);
      await p.goto(url + "#/shift");
      const btn = async (name) =>
        p.getByRole("button", { name, exact: true }).first().click();
      const tab = (j) => p.locator(".mTabs button").nth(j).click();
      const bed = (j) =>
        p
          .locator(".callTile")
          .filter({ hasText: ["09", "10", "11", "12"][j] })
          .filter({ hasText: ["呼吸内科", "心内科", "神经内科", "感染科"][j] })
          .first()
          .click();
      if (!mode) await p.getByLabel("联班节奏").selectOption("0");
      await btn("接班并启动调度");
      await btn("暂停");
      await btn("继续值班");
      if (mode) {
        await p.clock.runFor(195000);
        await p.locator(".callTile.over").first().waitFor();
      }
      const answers = mode ? [0, 1, 0, 1] : [1, 0, 1, 0];
      for (const j of [0, 1, 3, 2]) {
        await bed(j);
        await p.locator(".choiceBox button").nth(mode).click();
        await p.locator(".reply").first().waitFor();
        if (mode) await p.locator("input[name=late]").nth(1).check();
        await p.locator("input[name=branch]").nth(answers[j]).check();
        await btn("核验回执");
        await p.locator(".mError").waitFor();
      }
      await p.reload();
      for (let j = 0; j < 4; j++) {
        await bed(j);
        await tab(0);
        const evidence = [
          [0, 2],
          [1, 3],
          [0, 1],
          [1, 2],
        ][j];
        for (const n of evidence)
          await p.locator(".recordLine input").nth(n).check();
        if (j === 0) await p.locator(".mBody textarea").fill("时间核验");
        await tab(1);
        await btn("核验回执");
        if (j < 2) await p.locator(".numeric input").fill(j ? "12" : "60");
        if (j === 1) {
          await p.locator(".pool button").first().click();
          await p.locator(".mChain button").first().click();
        }
        const steps = [
          ["CYP1A2 受抑", "茶碱代谢减慢", "茶碱暴露可能升高"],
          ["CYP2C19 受抑", "活性代谢物生成减少", "抗血小板作用可能减弱"],
          ["外周脱羧酶受抑", "外周转化减少", "可入脑的左旋多巴增多"],
          ["胃肠道内接触铁离子", "形成难吸收的复合物", "口服吸收可能减少"],
        ][j];
        if (j === 0) {
          await btn("茶碱吸收被螯合阻断");
          await btn(steps[1]);
          await btn(steps[2]);
          await btn("提交修订并交班");
          await p.locator(".mError").waitFor();
          for (let k = 0; k < 3; k++)
            await p.locator(".mChain button").first().click();
        }
        for (const action of steps)
          await p.locator(".pool").getByText(action, { exact: true }).click();
        await btn("提交修订并交班");
        await btn(j === 3 ? "进入主任查房" : "转下一份记录");
      }
      for (let j = 0; j < 4; j++)
        await p
          .locator(".mCompare select")
          .nth(j)
          .selectOption({ index: (j % 2) + 1 });
      await p.locator(".mCompare select").last().selectOption({ index: 3 });
      await btn("签署整班交班单");
      await p.locator(".mError").waitFor();
      await p.locator(".mCompare select").last().selectOption({ index: 2 });
      await btn("签署整班交班单");
      await p.getByText("联合值班 · 交班回顾").waitFor();
      await p.reload();
      let download = p.waitForEvent("download");
      await btn("导出交班单");
      assert.ok(
        require("fs")
          .readFileSync(await (await download).path(), "utf8")
          .includes("时间核验"),
      );
      await btn("学习档案");
      await p
        .locator("article select")
        .first()
        .selectOption({ label: "零点交接 · 联合值班" });
      assert.equal(await p.locator("article tbody tr").count(), 4);
      await btn("返回零点交接");
      await btn("再值一班");
      await btn("开始下一班");
      await p.getByText("接班并启动调度").waitFor();
      console.log(
        mode
          ? "Mobile alternate calls, late receipt, learning, replay OK"
          : "Offline workflow, four calls, audit retries, transfer OK",
      );
      await p.close();
    }
    assert.equal(errors.length, 0);
  } finally {
    await b.close();
  }
})();
