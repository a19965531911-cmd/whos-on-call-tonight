const { chromium } = require("playwright"),
  { pathToFileURL } = require("url");
(async () => {
  let b = await chromium.launch({ channel: "msedge", headless: true });
  try {
    let p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e);
      console.error(e);
    });
    p.setDefaultTimeout(8000);
    p.setDefaultNavigationTimeout(45000);
    const target =
      process.env.MD_GAME_URL ||
      pathToFileURL(process.cwd() + "/index.html").href;
    await p.goto(target);
    let click = async (t) => p.getByText(t, { exact: true }).first().click(),
      btn = async (t) => p.getByRole("button", { name: t }).first().click();
    await btn("开始值班");
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(400);
    await p.screenshot({ path: "screen.png" });
    await btn("摘录现病史");
    await p.keyboard.press("e");
    await p.getByPlaceholder(/记录推理/).fill("验证自动保存");
    await btn("关闭");
    await btn("提取线索");
    await btn("查看检验报告");
    await btn("暂停计时");
    await p.reload();
    await btn("继续计时");
    await p.locator(".right .pager").click();
    await btn("30 秒后提醒");
    await p.getByText(/提醒倒计时/).waitFor();
    await p.locator(".right .pager").click();
    await btn("17:00 和 19:30");
    await btn("重新回复");
    await btn("14:00 和 17:00");
    await btn("继续值班");
    await btn("夜间");
    await p.keyboard.press("e");
    require("node:assert").equal(
      await p.getByPlaceholder(/记录推理/).inputValue(),
      "验证自动保存",
    );
    await btn("追加到交班备注");
    await p.screenshot({ path: "night.png" });
    await btn("日间");
    await p.getByLabel("计时模式").selectOption("自由");
    await p.getByLabel("计时模式").selectOption("冲刺");
    await p.locator("tbody tr").first().locator("td").last().click();
    let check = p.locator("article input[type=checkbox]");
    await check.nth(0).check();
    await check.nth(1).check();
    await p.keyboard.press("e");
    await p.getByLabel("病历摘录").selectOption("1");
    await p.getByLabel("检验线索").selectOption("1");
    await btn("核对关联");
    await btn("解除关联");
    await btn("核对关联");
    await btn("关闭");
    await btn("收起侧栏");
    await btn("展开侧栏");
    await btn("返回标题页");
    await p.reload();
    await btn("继续值班");
    await p.getByText(/已关联 · 现病史/).waitFor();
    await btn("核对选中");
    await btn("前往查阅");
    await p.locator(".drugRefs").first().waitFor();
    require("node:assert").equal(
      await p.locator(".drugRefs a:first-child[href*='.cn/']").count(),
      5,
    );
    require("node:assert").equal(await p.getByText("英文原文 ↗").count(), 5);
    await p
      .locator(".entry")
      .filter({ hasText: "M-01" })
      .getByRole("button")
      .click();
    await p.locator("input[type=number]").first().fill("3");
    await p.locator("input[type=number]").last().fill("40");
    await click("退回并更正预测值");
    await btn("提交药师");
    await btn("返回修改");
    await p.reload();
    await p.locator("input[type=number]").last().fill("20");
    await btn("提交药师");
    await btn("填写交班");
    await p.locator("article input").nth(1).check();
    await btn("回答并交班");
    await btn("关闭");
    await p.reload();
    await p.getByText(/交班完成/).waitFor();
    console.log("first OK");
    await p.setViewportSize({ width: 1280, height: 800 });
    for (let [id, labs, vals, action, answers] of [
      ["02", [0, 2], ["50", "升高"], 0, [2]],
      ["03", [1], ["支气管哮喘", "β₂"], 1, [0, 1]],
      ["04", [0, 1], ["20", "M 受体阻断"], 0, [1]],
      ["05", [1], ["酶受抑制", "乙酰胆碱增加", "心率可能降低"], 1, [0]],
    ]) {
      await btn("接诊下一床");
      await btn("提取线索");
      await btn("查看检验报告");
      for (let j of labs) await check.nth(j).check();
      await btn("核对选中");
      await btn("历史医嘱");
      await btn("查药品字典");
      await p
        .locator(".entry")
        .filter({
          hasText: {
            "02": "Digoxin",
            "03": "Propranolol",
            "04": "Atropine",
            "05": "Neostigmine",
          }[id],
        })
        .getByRole("button")
        .click();
      let fields = p.locator(".field input,.field select");
      for (let j = 0; j < vals.length; j++)
        if (+vals[j]) await fields.nth(j).fill(vals[j]);
        else await fields.nth(j).selectOption(vals[j]);
      await p.locator("article input[type=radio]").nth(action).check();
      await btn("提交药师");
      await btn("填写交班");
      for (let j of answers)
        await p
          .locator("article .entry")
          .last()
          .locator("input")
          .nth(j)
          .check();
      await btn("回答并交班");
      await btn("关闭");
      await p.reload();
      await p.getByText(/交班完成/).waitFor();
      console.log(id, "OK");
    }
    for (let [bed, labs, meds, drugs, vals, act, delta, quiz] of [
      [
        "06",
        [0, 2, 3],
        [0, 1],
        ["Insulin", "Propranolol"],
        ["35", "餐时用药后进食不足", "β 受体阻断"],
        1,
        [0, 2],
        [1],
      ],
      [
        "07",
        [0, 3],
        [0, 2],
        ["Warfarin", "Cimetidine"],
        ["2.5", "西咪替丁", "减慢"],
        0,
        [1, 2],
        [0, 1, 3],
      ],
      [
        "08",
        [0, 2, 3, 5],
        [0, 1, 2],
        ["Digoxin", "Verapamil", "Furosemide"],
        ["40", "维拉帕米", "呋塞米", "升高"],
        2,
        [0, 2, 4],
        [0, 2, 3],
      ],
    ]) {
      await btn("接诊下一床");
      await btn("提取线索");
      await btn("查看检验报告");
      for (let j of labs) await check.nth(j).check();
      await btn("核对选中");
      await btn("前往核实实际");
      if (bed === "06") {
        await check.nth(2).check();
        await btn("核对用药清单");
        await btn("关闭");
        await check.nth(2).uncheck();
      }
      for (let j of meds) await check.nth(j).check();
      await btn("核对用药清单");
      for (let name of drugs) {
        await p
          .locator(".entry")
          .filter({ hasText: name })
          .getByRole("button")
          .click();
      }
      let fields = p.locator(".field input,.field select");
      await fields.first().fill(vals[0]);
      for (let j = 1; j < vals.length; j++)
        await fields.nth(j).selectOption(vals[j]);
      await p.locator("article input[type=radio]").nth(act).check();
      await p.locator(".actions .primary").click();
      await btn("查看会诊消息");
      await p.reload();
      await p
        .locator("article")
        .getByText(/签收补充会诊/)
        .first()
        .click();
      await btn("查看关联记录");
      await p.reload();
      await check.nth(delta[0]).check();
      await p.locator(".actions .primary").click();
      await btn("返回修改");
      for (let j of delta.slice(1)) await check.nth(j).check();
      if (bed === "08") await p.screenshot({ path: "integrated.png" });
      await p.locator(".actions .primary").click();
      await btn("填写交班");
      for (let j of quiz)
        await p
          .locator("article .entry")
          .last()
          .locator("input")
          .nth(j)
          .check();
      await btn("回答并交班");
      await btn("关闭");
      await p.reload();
      await p
        .getByText(/交班完成/)
        .first()
        .waitFor();
      console.log(bed, "OK");
    }
    await btn("资料管理");
    let d = p.waitForEvent("download");
    await btn("CSV 模板");
    let file = await (await d).path();
    await p.locator("input[type=file]").setInputFiles({
      name: "import.csv",
      mimeType: "text/csv",
      buffer: require("fs").readFileSync(file),
    });
    await p.getByText(/已导入 1/).waitFor();
    await btn("学习档案");
    await p.reload();
    await p.getByText(/考点档案/).waitFor();
    await p.goBack();
    await p.getByText(/教学资料与题库/).waitFor();
    await btn("医生工作站");
    await p.screenshot({ path: "small.png" });
    console.log("import, history OK");
    await btn("资料管理");
    await p
      .getByText(/sample01/)
      .first()
      .click();
    await p.getByPlaceholder("医学审核人签名").fill("流程测试");
    await p.locator("article input[type=checkbox]").check();
    await btn("审核入库");
    await p.reload();
    await p.getByText(/正式库 1/).waitFor();
    await btn("学习档案");
    await p.getByText("仅看错题").click();
    await p.getByText("一级消除 · A1", { exact: false }).first().waitFor();
    await btn("林同学");
    await btn("退出登录");
    await p.getByRole("textbox").last().fill("苏同学");
    await btn("登录工作站");
    await btn("苏同学");
    console.log("profile OK");
    await p.locator(".bed").first().click();
    await p.locator("nav").getByText("交班记录").click();
    await btn("重新值班");
    await btn("开始新一轮");
    await p.reload();
    await p.getByText("提取线索并接诊").waitFor();
    await p.locator("nav").getByText("交班记录").click();
    await p.getByText(/上一次交班/).click();
    await p.getByText("验证自动保存").waitFor();
    await p.locator(".bed").nth(1).click();
    await p.getByText(/02 床 · 复印/).waitFor();
    console.log("replay and previous handover OK");
    p = await b.newPage();
    p.setDefaultTimeout(8000);
    p.setDefaultNavigationTimeout(45000);
    p.on("pageerror", (e) => errors.push(e));
    await p.clock.install();
    await p.goto(target + "#/patients/06/chart");
    await p.setViewportSize({ width: 1003, height: 889 });
    await btn("提取线索");
    await btn("查看检验报告");
    await p.getByLabel("计时模式").selectOption("冲刺");
    await p.clock.runFor(301000);
    await p.getByText(/王主任已到/).waitFor();
    await btn("夜间");
    await p.screenshot({ path: "late.png" });
    await p.locator("tbody tr").first().locator("td").last().click();
    await p.getByText("对照区 · 1 项").waitFor();
    require("node:assert").equal(errors.length, 0);
    console.log("timers, calls, evidence, night mode OK");
  } finally {
    await b.close();
  }
})();
