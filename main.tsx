import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  Monitor,
  Users,
  BookOpen,
  Mail,
  ClipboardList,
  GraduationCap,
  Database,
  Moon,
  ChevronDown,
  ChevronRight,
  UserRound,
  Search,
  FolderOpen,
  FileText,
  FlaskConical,
  Pill,
  Clock,
  Check,
  CheckCircle2,
  Circle,
  Lightbulb,
  ArrowRight,
  Save,
  MessagesSquare,
  ClipboardCheck,
  Bookmark,
  ShieldCheck,
  Plus,
  ArrowLeft,
  X,
  Stethoscope,
  BookMarked,
  Bell,
  LockKeyhole,
  TriangleAlert,
  Hospital,
  Send,
  History,
  NotebookPen,
  LogOut,
  HeartPulse,
} from "lucide-react";
import Papa from "papaparse";
import { cases, chapters, dictionary } from "./data";
import { messages, cast } from "./story";
import {
  blank,
  key,
  read,
  record,
  unlocked,
  questions,
  mark,
  score,
} from "./engine";
const db = read(),
  root = createRoot(document.getElementById("root")!);
let i: number,
  c: any,
  s: any,
  path: string,
  route: string,
  base: string,
  modal: any = null,
  failed = false,
  filter = "",
  listMode = 0;
const go = (url: string) => {
  modal = null;
  if (location.hash === "#" + url) render();
  else location.hash = url;
};
function render() {
  route = location.hash.slice(1).split("?")[0] || "/workstation";
  let m = route.match(/^\/patients\/(\d+)(?:\/(\w+))?$/);
  if (m) {
    if (cases[+m[1] - 1] && unlocked(db, +m[1] - 1)) db.id = +m[1] - 1;
    else {
      m = null;
      route = "/patients";
    }
  }
  i = db.id;
  c = cases[i];
  s = record(db, i);
  base = "/patients/" + c.bed;
  if (!s.level)
    s.level =
      i === 0
        ? "标准"
        : score(db.stats["case" + (i - 1)]) < 60
          ? "辅助"
          : "进阶";
  path = !db.logged
    ? "/login"
    : m
      ? "/" + (m[2] || "chart")
      : route === "/workstation"
        ? "/chart"
        : route;
  if (c.links) {
    s.linked ??= [];
    s.flags ??= [];
    s.selected ??= [];
  }
  if (path === "/history" && !c.links) s.history = true;
  try {
    localStorage.setItem(key, JSON.stringify(db));
    failed = false;
  } catch {
    failed = true;
  }
  root.render(<Shell />);
}
window.onhashchange = () => {
  modal = null;
  render();
};
function pop(title: string, body: any) {
  modal = { title, body };
  render();
}
function close() {
  modal = null;
  render();
}
window.onkeydown = (e) => {
  if (e.key === "Escape") close();
};
const nav: any[] = [
  ["/workstation", "医生工作站", Monitor],
  ["/patients", "患者列表", Users],
  ["/pharmacy", "药品字典", Pill],
  ["/messages", "院内消息", Mail],
  ["/handover", "交班记录", ClipboardList],
  ["/learning", "学习档案", GraduationCap],
  ["/admin/content", "资料管理", Database],
];
const tabs: any[] = [
  ["/chart", "电子病历", FileText],
  ["/labs", "检验检查", FlaskConical],
  ["/orders", "模拟医嘱", ClipboardCheck],
  ["/history", "历史医嘱", History],
];
function logo() {
  return (
    <svg width="38" height="38" viewBox="0 0 40 40">
      <path fill="currentColor" d="M14 2h12v12h12v12H26v12H14V26H2V14h12z" />
      <path
        d="M1 21h10l4-6 5 14 5-19 4 11h10"
        fill="none"
        stroke="var(--pulse,#0960ae)"
        strokeWidth="2.2"
      />
    </svg>
  );
}
function Avatar({ n }: { n: number }) {
  let hair = ["#473530", "#25384b", "#634131", "#373849", "#828992", "#373849"][
      n
    ],
    bg = ["#d6efff", "#d6f2ed", "#ffe7cc", "#e0e7ff", "#e2e7ed", "#e5edf4"][n];
  return (
    <svg className="avatar" viewBox="0 0 40 40" style={{ background: bg }}>
      <path d="M4 42Q5 29 20 29T36 42" fill={n === 3 ? "#5787cc" : "white"} />
      <path fill="#409ac2" d="M14 30l6 10 6-10" />
      <path fill={hair} d="M7 27V17Q6 4 20 5Q34 4 33 19V28L26 30H12Z" />
      <rect x="10" y="10" width="20" height="21" rx="9" fill="#ffd5ab" />
      <path fill={hair} d="M9 19V9L21 7L31 10V18L24 13Q20 17 9 19" />
      {n === 0 && (
        <>
          <path fill="white" d="M8 5Q20 1 32 5L29 12H11Z" />
          <path stroke="#e56064" strokeWidth="2" d="M17 8h6m-3-3v6" />
        </>
      )}
      {n % 2 === 1 && (
        <path
          stroke={hair}
          fill="none"
          d="M11 19h8v5h-7Zm10 0h8l-1 5h-7Zm-2 2h2"
        />
      )}
      <path stroke="#362924" strokeWidth="2" d="M15 20v2m10-2v2" />
      <path stroke="#bb6654" fill="none" d="M17 26q3 2 6 0" />
    </svg>
  );
}
function status(j: number) {
  return db.records[j]?.done
    ? "已交班"
    : db.records[j]?.pass
      ? "待交班"
      : unlocked(db, j)
        ? db.records[j]?.chart
          ? "调查中"
          : "待接诊"
        : "待开放";
}
function pick(j: number) {
  if (unlocked(db, j)) go("/patients/" + cases[j].bed + "/chart");
  else pop("接诊条件", "请先完成 " + cases[j - 1].bed + " 床的交班。");
}
function Left() {
  const [q, setQ] = useState(filter),
    [mode, setMode] = useState(listMode);
  return (
    <aside>
      <div className="bar roster">
        <Users />
        患者列表<small>{cases.length}人</small>
        <button
          onClick={() => {
            let j = cases.findIndex(
              (v, k) => v.chapter === 7 && !db.records[k]?.done,
            );
            pick(j < 0 ? cases.findIndex((v) => v.chapter === 7) : j);
          }}
        >
          综合病例 <ChevronRight />
        </button>
      </div>
      <div className="search">
        <Search />
        <input
          placeholder="床号 / 姓名"
          value={q}
          onChange={(e) => setQ((filter = e.target.value))}
        />
      </div>
      <div className="switch">
        {["全部", "待处理", "已交班"].map((a, j) => (
          <button
            key={a}
            className={j === mode ? "on" : ""}
            onClick={() => setMode((listMode = j))}
          >
            {a}
          </button>
        ))}
      </div>
      {cases.map(
        (a, j) =>
          [a.bed, a.name].join("").includes(q) &&
          (!mode || (mode === 2) === !!db.records[j]?.done) && (
            <button
              key={j}
              className={"bed " + (j === i ? "chosen" : "")}
              onClick={() => pick(j)}
            >
              <b>
                {a.bed}
                <small>床</small>
              </b>
              <span>
                <strong>{a.name}</strong>{" "}
                <em className={a.sex === "女" ? "pink" : "blue"}>
                  {a.sex === "女" ? "♀" : "♂"}
                </em>
                <small>{a.age}岁</small>
                <label>{a.issue}</label>
              </span>
              <small
                className={
                  status(j) === "待开放"
                    ? ""
                    : status(j) === "已交班"
                      ? "green"
                      : "orange"
                }
              >
                {status(j)}
              </small>
            </button>
          ),
      )}
      <div className="bar">
        <FolderOpen />
        病历目录
      </div>
      <details open>
        <summary>
          {c.bed} 床　{c.name}
        </summary>
        {tabs.map(([u, t, I]) => (
          <button
            key={u}
            className={"tree " + (path === u ? "selected" : "")}
            onClick={() => go(base + u)}
          >
            <I />
            {u === "/chart" ? "入院记录" : t}
          </button>
        ))}
      </details>
    </aside>
  );
}
function steps() {
  return [
    ["提取病历线索", s.chart, base + "/chart"],
    ["核对检验结果", s.lab, base + "/labs"],
    ...(c.links
      ? [
          ["核实实际用药", s.history, base + "/history"],
          [
            "关联药品 " + s.linked.length + "/" + c.links.length,
            s.drug,
            "/pharmacy",
          ],
          ["填写初审意见", s.initial, base + "/orders"],
          ["签收补充会诊", s.received, "/messages"],
        ]
      : [["查阅药品字典", s.drug, "/pharmacy"]]),
    [c.links ? "复核补充证据" : "提交医嘱审核", s.pass, base + "/orders"],
    ["完成病例交班", s.done, "/handover"],
  ];
}
function Right() {
  let ms = messages(c, s),
    active = steps().findIndex((a) => !a[1]);
  return (
    <aside>
      <div className="bar">
        <ClipboardList />
        值班任务
        <small>
          {steps().filter((a) => a[1]).length} / {steps().length}
        </small>
      </div>
      <section>
        <div className="blue">
          {chapters[c.chapter]}　<small>{s.level}</small>
        </div>
        <h3>
          {c.bed} 床 · {c.title}
        </h3>
        {steps().map(([a, b, u], j) => (
          <button
            key={j}
            className={"step " + (b ? "green" : active === j ? "selected" : "")}
            onClick={() => go(u)}
          >
            {b ? <CheckCircle2 /> : active === j ? <Activity /> : <Circle />}
            {a}
            {active === j && <ChevronRight />}
          </button>
        ))}
        <button className="hint" onClick={hint}>
          <Lightbulb />
          查看提示　{s.hints}/{c.hints.length}
        </button>
      </section>
      <div className="bar">
        <MessagesSquare />
        院内消息
        <button onClick={() => go("/messages")}>
          全部 <ChevronRight />
        </button>
      </div>
      {ms.slice(0, 4).map(([a], j) => (
        <button className="msg" key={j} onClick={() => message(j)}>
          <Avatar n={j} />
          <div>
            <strong>{cast[j]}</strong>
            <small>{stamp(j)}</small>
            <label>{a}</label>
          </div>
        </button>
      ))}
    </aside>
  );
}
function stamp(j: number) {
  return new Date(Date.parse("2026-01-01T" + c.time + ":00Z") - j * 120000)
    .toISOString()
    .slice(11, 16);
}
function message(j: number) {
  let [a, u] = messages(c, s)[j];
  if (j === 1 && s.initial && !s.pass) s.received = true;
  if (!db.read.includes(i + "-" + j)) db.read.push(i + "-" + j);
  pop(
    cast[j] + "　" + stamp(j),
    <>
      <p>{a}</p>
      <button
        className="primary"
        onClick={() => go(u === "/orders" || u === "/labs" ? base + u : u)}
      >
        查看关联记录 <ArrowRight />
      </button>
    </>,
  );
}
function hint() {
  s.hints = Math.min(s.hints + 1, c.hints.length);
  pop(
    "张老师 · 带教提示",
    <>
      {c.hints.slice(0, s.hints).map((h: string) => (
        <p key={h}>{h}</p>
      ))}
      {s.hints < c.hints.length && <button onClick={hint}>继续提示</button>}
    </>,
  );
}
function Shell() {
  const clinical = tabs.some((a) => a[0] === path);
  return (
    <>
      <header>
        {logo()}
        <strong>明德医院</strong>
        <i /> <b>医生工作站</b>
        <span className="badge">教学模拟</span>
        <div className="grow" />
        <Moon />
        夜班　{c.time}
        <i />
        <button onClick={() => go("/chapters")}>
          <Hospital />
          {c.dept}
          <ChevronDown />
        </button>
        <i />
        <button onClick={() => go("/login")}>
          <UserRound />
          {db.name} · {db.role}
          <ChevronDown />
        </button>
      </header>
      <nav>
        {nav.map(([u, t, I]) => (
          <button
            key={u}
            className={
              (clinical ? u === "/workstation" : path === u) ? "active" : ""
            }
            onClick={() => go(u)}
          >
            <I />
            {t}
            {u === "/messages" &&
              db.read.filter((r: string) => r.startsWith(i + "-")).length <
                6 && (
                <sup>
                  {6 -
                    db.read.filter((r: string) => r.startsWith(i + "-")).length}
                </sup>
              )}
          </button>
        ))}
        <div className="grow" />
        <button onClick={() => go("/chapters")}>
          <BookOpen />
          科室与章节
          <ChevronDown />
        </button>
      </nav>
      <main className={db.logged ? "" : "locked"}>
        {db.logged && <Left />}
        <article key={route + i}>
          {clinical ? (
            <>
              <div className="patient">
                <div className="person">
                  <UserRound size={28} />
                </div>
                <strong>{c.name}</strong>
                {c.sex}　{c.age} 岁<i />
                <span>
                  床号　<b>{c.bed} 床</b>
                </span>
                <span>
                  住院号　<b>260518{c.bed}</b>
                </span>
                <span>
                  科室　<b>{c.dept}</b>
                </span>
                <div className="grow" />
                <span className="alert">{status(i)}</span>
              </div>
              <div className="tabs">
                {tabs.map(([u, t, I]) => (
                  <button
                    key={u}
                    className={path === u ? "active" : ""}
                    onClick={() => go(base + u)}
                  >
                    <I />
                    {t}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="bar">
              {db.logged && (
                <button onClick={() => go(base + "/chart")}>
                  <ArrowLeft />
                  返回病历
                </button>
              )}
              　
              {nav.find((a) => a[0] === path)?.[1] ||
                (path === "/login" ? "值班登录" : "科室与章节")}
            </div>
          )}
          <div className="scroll">
            <Page />
          </div>
          {clinical && <Actions />}
        </article>
        {db.logged && <Right />}
      </main>
      <footer>
        <span className={failed ? "red" : "green"}>
          ●　{failed ? "存储失败，请检查浏览器权限" : "本地模式"}
        </span>
        <i />
        今晚谁值班？　v1.1
        <div className="grow" />
        虚构病例 · 内容待医学审核 · 仅供教学模拟，禁止用于诊疗
        <i />
        <Save />
        {failed ? "未保存" : "进度已保存"}
      </footer>
      {modal && (
        <div className="shade">
          <div role="dialog">
            <div className="bar">
              <ShieldCheck />
              {modal.title}
              <button aria-label="关闭" onClick={close}>
                <X />
              </button>
            </div>
            <section>{modal.body}</section>
          </div>
        </div>
      )}
    </>
  );
}
function Chart() {
  return (
    <div className="paper">
      <div className="letter">{logo()} 明 德 医 院</div>
      <h2>入 院 记 录</h2>
      <div className="meta">
        <span>科别：{c.dept}</span>
        <span>病区：教学一病区</span>
        <span>床号：{c.bed} 床</span>
        <span>住院号：260518{c.bed}</span>
      </div>
      <div className="grid">
        {[
          "姓名：" + c.name,
          "性别：" + c.sex,
          "年龄：" + c.age + " 岁",
          "入院日期：2026-05-18",
          "记录时间：" + c.time,
          "病史陈述者：本人",
        ].map((a) => (
          <span key={a}>{a}</span>
        ))}
      </div>
      {["主诉", "现病史", "既往史", "体格检查"].map((t, j) => (
        <p key={t}>
          <b>{t}：</b>
          {[c.chief, c.history, c.past, c.exam][j]}
        </p>
      ))}
      <div className="vitals">
        {["体温 T", "脉搏 P", "呼吸 R", "血压 BP"].map((l, j) => (
          <div key={l}>
            {l}
            <div>
              <b>{c.v[j]}</b> {["℃", "次/分", "次/分", "mmHg"][j]}
            </div>
          </div>
        ))}
      </div>
      <div className="note">
        <b>
          <Bookmark /> 带教批注
        </b>
        　{c.note}
      </div>
      <div className="signature">记录医师：张明远</div>
    </div>
  );
}
function Actions() {
  const [label, click] =
    path === "/chart" && !s.chart
      ? [
          "提取线索并接诊",
          () => {
            s.chart = true;
            pop(
              "病历线索已记录",
              <>
                <p>{c.key}</p>
                <button className="primary" onClick={() => go(base + "/labs")}>
                  查看检验报告 <ArrowRight />
                </button>
              </>,
            );
          },
        ]
      : path === "/labs" && !s.lab
        ? [
            "核对选中结果",
            () => {
              if (
                s.labs.slice().sort().join() !== c.pick.slice().sort().join()
              ) {
                s.tries++;
                pop(
                  "李护士 · 请重新核对",
                  c.labHint || "请只勾选两次药物浓度，并核对采样时间。",
                );
                return;
              }
              s.lab = true;
              render();
            },
          ]
        : path === "/orders" && !s.pass
          ? [
              c.links
                ? !s.initial
                  ? "提交初审"
                  : !s.received
                    ? "签收补充会诊"
                    : "提交复核"
                : "提交药师审核",
              audit,
            ]
          : [
              "前往" + (steps().find((a) => !a[1])?.[0] || "交班记录"),
              () => go(steps().find((a) => !a[1])?.[2] || "/handover"),
            ];
  return (
    <div className="actions">
      <Bookmark />
      {s.chart ? c.key : "阅读入院记录，提取本次值班线索"}
      <div className="grow" />
      <button className="primary" onClick={click}>
        {label}
        <ArrowRight />
      </button>
    </div>
  );
}

function Table({ head, rows }: any) {
  return (
    <table>
      <thead>
        <tr>
          {head.map((h: string, j: number) => (
            <th key={j}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row: any[], k: number) => (
          <tr key={k}>
            {row.map((v, j) => (
              <td key={j}>{v}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
function Labs() {
  return (
    <section>
      <h2>{c.report}</h2>
      <p>检验科　/　报告单号 MD-0518-{c.bed}　/　已复核</p>
      <div className="note">
        {c.labTask || "勾选可用于计算消除速度的两次采样。"}
      </div>
      <Table
        head={["取证", "时间", "项目", "结果", "单位", "参考 / 备注"]}
        rows={c.labs.map((a: any, j: number) => [
          <input
            type="checkbox"
            aria-label={a[0] + a[1]}
            checked={s.labs.includes(j)}
            disabled={s.lab}
            onChange={() => {
              s.labs = s.labs.includes(j)
                ? s.labs.filter((x: number) => x !== j)
                : [...s.labs, j];
              render();
            }}
          />,
          ...a,
        ])}
      />
      {s.lab && <p className="green">✓ 已归档所选证据</p>}
    </section>
  );
}
function Pharmacy() {
  let [q, set] = useState(
    new URLSearchParams(location.hash.split("?")[1]).get("q") || "",
  );
  return (
    <section>
      <h2>药品字典</h2>
      <div className="note">
        当前医嘱关联药物请从{" "}
        <button onClick={() => go(base + "/history")}>
          历史医嘱 <ArrowRight />
        </button>{" "}
        核实。
      </div>
      <div className="search">
        <Search />
        <input
          value={q}
          onChange={(e) => set(e.target.value)}
          placeholder="搜索药品通用名 / 英文名"
        />
      </div>
      {c.links && (
        <div className="note">
          需关联 {c.links.length} 种实际用药　·　已关联{" "}
          {s.linked.join("、") || "无"}　
          <button onClick={() => go("/pharmacy")}>显示全部</button>
        </div>
      )}
      {[...dictionary]
        .sort((a, b) => a.en.localeCompare(b.en))
        .filter((a) =>
          (a.drug + a.en).toLowerCase().includes(q.trim().toLowerCase()),
        )
        .map((a) => (
          <div className="entry" key={a.bed}>
            <strong>
              {a.drug}　{a.en}
            </strong>
            <p>{a.info}</p>
            <div className="row">
              {a.cnUrl ? (
                <div className="drugRefs">
                  <a href={a.cnUrl} target="_blank" rel="noopener noreferrer">
                    中文资料 · {a.cnLabel} ↗
                  </a>
                  <a
                    href={a.src}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={a.loc}
                  >
                    英文原文 ↗
                  </a>
                </div>
              ) : (
                <details>
                  <summary>中文笔记 · 离线查阅</summary>
                  <p>{a.loc}　/　Pharmacology_Final_Print.docx</p>
                </details>
              )}
              <div className="grow" />
              <button
                disabled={s.linked?.includes(a.drug)}
                onClick={() => {
                  if (c.links) {
                    if (!c.links.includes(a.drug))
                      return pop(
                        "陈药师 · 再核对药单",
                        "该条目不属于本次需复核的实际用药组合。",
                      );
                    s.linked.push(a.drug);
                    s.drug = s.linked.length === c.links.length;
                    if (s.drug) go(base + "/orders");
                    else go("/pharmacy");
                    return;
                  }
                  if (a !== c)
                    return pop(
                      "陈药师 · 药名不符",
                      "请回看历史医嘱中的药物，再关联对应条目。",
                    );
                  s.drug = true;
                  go(base + "/orders");
                }}
              >
                {s.linked?.includes(a.drug)
                  ? "已关联"
                  : "关联至 " + c.bed + " 床"}{" "}
                <ArrowRight />
              </button>
            </div>
          </div>
        ))}
    </section>
  );
}
function Orders() {
  let [term, setTerm] = useState("");
  return (
    <section>
      <h2>
        {c.links
          ? "多学科会诊 · " + (s.initial ? "复核" : "初审")
          : "医嘱纠错单"}
      </h2>
      {c.links && s.initial && (
        <div className="entry">
          {s.received ? (
            <>
              <div className="note">陈药师 · {c.update}</div>
              <h3>{c.delta}（多选）</h3>
              {c.choices.map((a: string, j: number) => (
                <label key={j} className="choice">
                  <input
                    type="checkbox"
                    disabled={s.pass}
                    checked={s.flags.includes(j)}
                    onChange={() => {
                      toggle("flags", j);
                      s.error = "";
                      render();
                    }}
                  />
                  {a}
                </label>
              ))}
              {s.error && <p className="red">{s.error}</p>}
            </>
          ) : (
            <button onClick={() => message(1)}>
              陈药师发来补充记录 · 点击签收 <ArrowRight />
            </button>
          )}
        </div>
      )}
      <Table
        head={["时间", "模拟医嘱草稿", "状态"]}
        rows={[
          [
            c.time,
            c.order,
            <b className={s.pass ? "green" : "red"}>
              {s.pass ? "已纠正" : "待复核"}
            </b>,
          ],
        ]}
      />
      <div className="search">
        <Search />
        <input
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="录入关联药品，输入通用名或英文名"
        />
        {s.drug && (
          <span
            className="green"
            style={{ whiteSpace: "nowrap", paddingRight: 10 }}
          >
            ✓ {s.linked?.join("、") || c.drug}
          </span>
        )}
      </div>
      {term && (
        <div>
          {dictionary
            .filter((a) =>
              (a.drug + a.en).toLowerCase().includes(term.toLowerCase()),
            )
            .map((a) => (
              <button
                key={a.bed}
                onClick={() => go("/pharmacy?q=" + encodeURIComponent(a.en))}
              >
                {a.drug} · 调阅条目
              </button>
            ))}
        </div>
      )}
      <details open={s.level !== "进阶"}>
        <summary>已采集证据</summary>
        {s.chart && <p>{c.key}</p>}
        {s.lab &&
          s.labs.map((j: number) => <p key={j}>{c.labs[j].join("　")}</p>)}
        {s.history && <p>{c.old}</p>}
        {c.links
          ? s.linked.map((d: string) => (
              <p key={d}>
                {d} · {dictionary.find((a) => a.drug === d)?.info}
              </p>
            ))
          : s.drug && <p>{c.info}</p>}
      </details>
      <fieldset disabled={s.initial || s.pass}>
        <div className="note">{c.prompt}</div>
        {s.level === "辅助" && (
          <div className="note">带教辅助　{c.hints[0]}</div>
        )}
        {s.level === "进阶" && (
          <p className="blue">进阶复核 · 请独立推理后展开证据。</p>
        )}
        {c.fields.map(([t, ans, opts]: any, j: number) => (
          <label key={j} className="field">
            {t}
            {opts ? (
              <select
                disabled={s.pass}
                value={s.values[j] || ""}
                onChange={(e) => {
                  s.values[j] = e.target.value;
                  render();
                }}
              >
                <option value="">请选择</option>
                {opts.map((o: string) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                step="any"
                disabled={s.pass}
                value={s.values[j] ?? ""}
                onChange={(e) => {
                  s.values[j] = e.target.value;
                  render();
                }}
              />
            )}
          </label>
        ))}
        <h3>审核意见</h3>
        {c.actions.map((a: string, j: number) => (
          <label key={a} className="choice">
            <input
              type="radio"
              name="act"
              disabled={s.pass}
              checked={s.action === j}
              onChange={() => {
                s.action = j;
                render();
              }}
            />
            {a}
          </label>
        ))}
      </fieldset>
      {!s.initial && s.error && <p className="red">{s.error}</p>}
      {s.pass && <p className="green">{c.why}</p>}
    </section>
  );
}
function toggle(k: string, j: number) {
  s[k] = s[k].includes(j) ? s[k].filter((v: number) => v !== j) : [...s[k], j];
}
function reconcile() {
  if (
    s.selected.slice().sort().join() !==
    c.rx
      .flatMap((a: string[], j: number) =>
        c.links.some((v: string) => a[1].includes(v)) ? [j] : [],
      )
      .join()
  ) {
    s.tries++;
    return pop(
      "李护士 · 清单不符",
      "对照执行状态和自带药记录，排除取消、未执行和草稿。",
    );
  }
  s.history = true;
  go("/pharmacy");
}
function audit() {
  if (s.initial && !s.received) return message(1);
  if (s.initial && s.flags.length === 0)
    return pop("请核实补充记录", "勾选应保留的判断后再复核。");
  const missing = steps()
    .slice(0, c.links ? 4 : 3)
    .find((a) => !a[1]);
  if (missing)
    return pop(
      "审核材料不全",
      <button onClick={() => go(missing[2])}>
        {missing[0]} <ArrowRight />
      </button>,
    );
  if (s.action == null || c.fields.some((_: any, j: number) => !s.values[j]))
    return pop("医嘱未填完整", "请补全推理字段和审核意见。");
  if (c.needsHistory && !s.history)
    return pop(
      "请补齐时间线",
      <button onClick={() => go(base + "/history")}>查看历史医嘱</button>,
    );
  let bad = c.fields.findIndex(([, a, o]: any, j: number) =>
    o ? s.values[j] !== a : +s.values[j] !== +a,
  );
  s.pass = bad < 0 && s.action === c.correct;
  if (c.links && s.pass) {
    if (!s.initial) {
      s.pass = false;
      s.initial = true;
      s.error = "";
      db.read = db.read.filter((v: string) => v !== i + "-1");
      return pop(
        "初审完成 · 收到补充会诊",
        <>
          <p>陈药师补发了一份记录。核对新证据后再决定交班内容。</p>
          <button className="primary" onClick={() => go("/messages")}>
            查看会诊消息
          </button>
        </>,
      );
    }
    s.pass = s.flags.slice().sort().join() === c.keep.join();
  }
  mark(db, "case" + i, s.pass, s.hints - (s.used || 0));
  s.used = s.hints;
  s.error = s.pass
    ? ""
    : s.initial
      ? c.feedback
      : bad < 0
        ? "审核意见与推理不符，请比较草稿与已核实的结果。"
        : c.fields[bad][0] +
          " 需要复查。" +
          c.hints[Math.min(bad, c.hints.length - 1)];
  pop(
    "陈药师 · " + (s.pass ? "审核通过" : "退回修改"),
    <>
      <p>{s.pass ? c.why : s.error}</p>
      <button
        className="primary"
        onClick={() => (s.pass ? go("/handover") : close())}
      >
        {s.pass ? "填写交班记录" : "返回修改"}
      </button>
    </>,
  );
}
function Handover() {
  let review = weak().find((a) => a.caseId !== c.bed);
  return (
    <section>
      <h2>
        夜班交接簿 · {c.bed} 床 {c.name}
      </h2>
      {review && !s.done && (
        <details>
          <summary>陈药师复诊 · {review.tags.join("、")}（选做）</summary>
          <Quiz key={review.id} q={review} onPass={render} />
        </details>
      )}
      {!s.pass ? (
        <button onClick={() => go(base + "/orders")}>
          请先完成医嘱审核 <ArrowRight />
        </button>
      ) : (
        <>
          <p>
            {c.key}　/　{c.actions[s.action]}
          </p>
          <p>{c.why}</p>
          {c.links && (
            <details open>
              <summary>补充记录与交班依据</summary>
              <p>{c.update}</p>
              {s.flags.map((j: number) => (
                <p key={j}>✓ {c.choices[j]}</p>
              ))}
              <p>复习笔记 · {c.loc}</p>
            </details>
          )}
          {!s.done && (
            <>
              <textarea
                placeholder="给下一班的备注（选填）"
                value={s.memo || ""}
                onChange={(e) => {
                  s.memo = e.target.value;
                  render();
                }}
              />
              <Quiz
                q={questions()[i]}
                onPass={() => {
                  s.done = true;
                  s.by = db.name;
                  render();
                }}
              />
            </>
          )}
          {s.done && (
            <>
              <p className="green">
                交班完成 · {s.by}　{s.memo}
              </p>
              {i + 1 < cases.length ? (
                <button className="primary" onClick={() => pick(i + 1)}>
                  接诊下一床 <ArrowRight />
                </button>
              ) : (
                <div className="note">
                  王主任：综合会诊交班完成。准许把闹钟往后拨一格。
                  <button onClick={() => go("/learning")}>复习错题</button>
                </div>
              )}
            </>
          )}
        </>
      )}
      <Table
        head={["床位", "患者", "状态", "交班记录"]}
        rows={cases.map((a, j) => [
          a.bed,
          a.name,
          status(j),
          <button
            onClick={() => {
              if (!unlocked(db, j)) return pick(j);
              db.id = j;
              go("/handover");
            }}
          >
            {db.records[j]?.done ? "查看记录" : "切换病例"}
          </button>,
        ])}
      />
    </section>
  );
}
function Quiz({ q, onPass }: any) {
  let [answers, set] = useState<number[]>([]),
    [feedback, show] = useState("");
  return (
    <div className="entry">
      <h3>
        王主任查房 · {q.type} 型 {q.type === "X" ? "多选" : "单选"}
      </h3>
      <p>{q.stem}</p>
      {q.options.map((a: string, j: number) => (
        <label key={j} className="choice">
          <input
            type={q.type === "X" ? "checkbox" : "radio"}
            checked={answers.includes(j)}
            onChange={() =>
              set(
                q.type === "X"
                  ? answers.includes(j)
                    ? answers.filter((x) => x !== j)
                    : [...answers, j]
                  : [j],
              )
            }
          />
          {String.fromCharCode(65 + j)}. {a}
        </label>
      ))}
      {feedback && <p className="note">{feedback}</p>}
      <button
        className="primary"
        disabled={!answers.length}
        onClick={() => {
          let ok =
            answers.slice().sort().join() === q.answer.slice().sort().join();
          mark(db, q.id, ok);
          if (path === "/handover" && q.id === questions()[i].id && !s.done) {
            let t = db.stats[q.id];
            t.due =
              t.last +
              (t.due - t.last) /
                (1 + s.hints + s.tries + (db.stats["case" + i]?.errors || 0));
          }
          if (ok) {
            onPass();
            pop("王主任 · 回答正确", q.explanation);
          } else {
            show("请再推理一次。" + q.explanation);
            render();
          }
        }}
      >
        {path === "/handover" && q.id === questions()[i].id
          ? "回答并交班"
          : "提交复习"}
      </button>
    </div>
  );
}
function Page() {
  switch (path) {
    case "/chart":
      return <Chart />;
    case "/labs":
      return <Labs />;
    case "/history":
      if (c.links)
        return (
          <section>
            <h2>历史医嘱 · 用药核对</h2>
            <div className="note">
              合并本院、外院与自带药清单，勾选本次实际使用的全部药物。
            </div>
            <Table
              head={["纳入", "时间", "药物或记录", "执行情况"]}
              rows={c.rx.map((a: string[], j: number) => [
                <input
                  type="checkbox"
                  aria-label={a[1]}
                  checked={s.selected.includes(j)}
                  disabled={s.history}
                  onChange={() => {
                    toggle("selected", j);
                    render();
                  }}
                />,
                ...a,
              ])}
            />
            <button className="primary" onClick={reconcile}>
              {s.history ? "已核实 · 查看药品字典" : "核对用药清单"}
            </button>
          </section>
        );
      return (
        <section>
          <h2>历史医嘱</h2>
          <Table head={["记录", "状态"]} rows={[[c.old, "归档"]]} />
          <button onClick={() => go("/pharmacy")}>
            查药品字典 <ArrowRight />
          </button>
        </section>
      );
    case "/orders":
      return <Orders />;
    case "/pharmacy":
      return <Pharmacy />;
    case "/handover":
      return <Handover key={i} />;
    case "/messages":
      return (
        <section>
          <h2>院内消息与会诊</h2>
          {s.initial && !s.pass && (
            <button className="primary" onClick={() => message(1)}>
              陈药师 · {s.received ? "回看补充会诊" : "签收补充会诊"}
            </button>
          )}
          {messages(c, s).map(([a], j) => (
            <button className="msg" key={j} onClick={() => message(j)}>
              <Avatar n={j} />
              <div>
                <strong>
                  {cast[j]}　{db.read.includes(i + "-" + j) ? "已读" : "未读"}
                </strong>
                <small>{stamp(j)}</small>
                <label>{a}</label>
              </div>
            </button>
          ))}
        </section>
      );
    case "/patients":
      return (
        <section>
          <h2>教学一病区 · 患者列表</h2>
          <Table
            head={["床号", "姓名", "性别", "年龄", "任务", "状态"]}
            rows={cases.map((a, j) => [
              a.bed,
              a.name,
              a.sex,
              a.age,
              a.issue,
              <button onClick={() => pick(j)}>
                {status(j)} <ChevronRight />
              </button>,
            ])}
          />
        </section>
      );
    case "/chapters":
      return (
        <section>
          {chapters.map((a, j) => (
            <div className="entry" key={j}>
              <b>{a}</b>　
              {!cases.some((v) => v.chapter === j)
                ? "尚未排班"
                : cases.map(
                    (v, k) =>
                      v.chapter === j && (
                        <button key={k} onClick={() => pick(k)}>
                          {v.dept} / {v.bed} 床 · {status(k)}
                        </button>
                      ),
                  )}
            </div>
          ))}
        </section>
      );
    case "/learning":
      return <Learning />;
    case "/admin/content":
      return <Admin />;
    case "/login":
      return (
        <section>
          <h2>明德医院 · 夜班登录</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              db.name = String(f.get("name")).trim() || "林同学";
              db.role = f.get("role");
              db.logged = true;
              go("/workstation");
            }}
          >
            <p>本机共用一个教学存档，切换角色保留进度。</p>
            <label>
              姓名　
              <input name="name" maxLength={8} defaultValue={db.name} />
            </label>
            　
            <select name="role" defaultValue={db.role}>
              <option>实习医师</option>
              <option>见习医学生</option>
            </select>
            <p>
              <button className="primary">登录工作站</button>
            </p>
          </form>
          {db.logged && (
            <button
              onClick={() => {
                db.logged = false;
                render();
              }}
            >
              退出登录
            </button>
          )}
        </section>
      );
    default:
      return <button onClick={() => go("/workstation")}>返回工作站</button>;
  }
}

function pool() {
  return [
    ...questions().filter((_, j) => unlocked(db, j)),
    ...db.bank.filter((a: any) => a.status === "已审核" && a.type !== "资料"),
  ];
}
function weak() {
  return pool()
    .filter((q) => {
      let t = db.stats[q.id],
        r = db.stats["case" + (+q.caseId - 1)];
      return (
        t && (t.wrong || t.due <= Date.now() || (r?.errors && t.streak < 2))
      );
    })
    .sort((a, b) => score(db.stats[a.id]) - score(db.stats[b.id]));
}
function Learning() {
  let [ch, set] = useState(""),
    [wrong, only] = useState(false),
    [id, select] = useState(""),
    list = pool()
      .filter(
        (q) =>
          (!ch || q.chapter === ch) &&
          (!wrong ||
            db.stats[q.id]?.errors ||
            db.stats["case" + (+q.caseId - 1)]?.errors),
      )
      .sort((a, b) => score(db.stats[a.id]) - score(db.stats[b.id]));
  let q = pool().find((v) => v.id === id);
  return (
    <section>
      <h2>考点档案 · 主任查房</h2>
      <select
        value={ch}
        onChange={(e) => {
          set(e.target.value);
          select("");
        }}
      >
        <option value="">全部章节</option>
        {Array.from(
          new Set([...chapters, ...db.bank.map((a: any) => a.chapter)]),
        ).map((t: any) => (
          <option key={t}>{t}</option>
        ))}
      </select>
      　
      <label>
        <input type="checkbox" checked={wrong} onChange={() => only(!wrong)} />
        仅看错题
      </label>
      <p>
        今日待复习 {weak().length}{" "}
        项　·　依据首次作答、错误次数、提示和复习间隔排序。内置题为待审核试玩题。
      </p>
      {q && <Quiz key={q.id} q={q} onPass={() => select("")} />}
      <Table
        head={[
          "章节 / 考点",
          "首答",
          "错次",
          "提示",
          "掌握估计",
          "复习时间",
          "查房",
        ]}
        rows={list.map((a) => {
          let t = db.stats[a.id],
            r = db.stats["case" + (+a.caseId - 1)],
            st = [r, t].filter(Boolean);
          return [
            <>
              {a.chapter}
              <br />
              {a.tags.join("、")} · {a.type}
              <br />
              <small>{a.origin}</small>
            </>,
            t ? (t.first ? "对" : "错") : "—",
            st.reduce((n, x) => n + x.errors, 0),
            r?.hints || 0,
            st.length
              ? Math.round(st.reduce((n, x) => n + score(x), 0) / st.length) +
                "%"
              : "—",
            !t
              ? "未测"
              : t.due <= Date.now()
                ? "现在"
                : new Date(t.due).toLocaleString(),
            <button
              onClick={() => {
                select(a.id);
                document.querySelector(".scroll")?.scrollTo(0, 0);
              }}
            >
              复习
            </button>,
          ];
        })}
      />
      {db.bank
        .filter(
          (a: any) =>
            a.status === "已审核" &&
            a.type === "资料" &&
            (!ch || a.chapter === ch),
        )
        .map((a: any) => (
          <details key={a.id}>
            <summary>
              {a.zh} · {a.source}
            </summary>
            <p>{a.stem}</p>
            <p>{a.explanation}</p>
          </details>
        ))}
    </section>
  );
}
function download(data: string, name: string) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([data], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function parse(raw: string, csv: boolean) {
  let rows: any[] = [];
  if (csv) {
    let result = Papa.parse(raw, { header: true, skipEmptyLines: "greedy" });
    if (result.errors.length) throw Error("CSV 格式错误");
    rows = result.data;
  } else rows = JSON.parse(raw);
  if (!Array.isArray(rows) || !rows.length) throw Error("请提供非空数组");
  let ids = new Set([...db.bank, ...questions()].map((a) => a.id));
  return rows.map((a: any, j: number) => {
    for (let k of ["tags", "options", "answer"])
      if (typeof a[k] === "string") a[k] = JSON.parse(a[k]);
    let err = () => {
      throw Error("第 " + (j + 1) + " 行字段不完整、答案无效或 ID 重复");
    };
    if (
      [
        "id",
        "chapter",
        "zh",
        "en",
        "stem",
        "source",
        "location",
        "caseId",
        "origin",
        "explanation",
      ].some((k) => typeof a[k] !== "string" || !a[k].trim()) ||
      !/^([a-zA-Z0-9_-]){1,64}$/.test(a.id) ||
      ids.has(a.id) ||
      a.id in Object.prototype ||
      /^case\d+$/.test(a.id) ||
      !["资料原题", "资料改编题", "原创补充练习"].includes(a.origin) ||
      !["A1", "A2", "B1", "X", "资料"].includes(a.type) ||
      ![1, 2, 3, 4, 5].includes(+a.difficulty) ||
      !Array.isArray(a.tags) ||
      !a.tags.length ||
      !a.tags.every((x: any) => typeof x === "string") ||
      !Array.isArray(a.options) ||
      !Array.isArray(a.answer) ||
      !a.options.every((x: any) => typeof x === "string" && x.trim())
    )
      err();
    if (
      a.type !== "资料" &&
      (a.options.length < 2 ||
        !a.answer.length ||
        (a.type !== "X" && a.answer.length !== 1) ||
        new Set(a.answer).size !== a.answer.length ||
        a.answer.some(
          (x: any) => !Number.isInteger(x) || x < 0 || x >= a.options.length,
        ))
    )
      err();
    ids.add(a.id);
    return {
      ...a,
      status: "待审核",
      difficulty: +a.difficulty,
      reviewer: "",
      reviewedAt: "",
    };
  });
}
function Admin() {
  let [notice, set] = useState("");
  let sample = { ...questions()[0], id: "sample01" };
  return (
    <section>
      <h2>教学资料与题库</h2>
      <p>
        正式库 {db.bank.filter((a: any) => a.status === "已审核").length}{" "}
        条　/　试玩库 {cases.length} 条（内置只读）
      </p>
      <div className="note">
        仅导入脱敏资料。Word、PDF
        请先解析成模板结构。全部新资料进入待审核区，须由具备资质的医学审核人员核验后发布。
      </div>
      <input
        type="file"
        accept=".csv,.json"
        onChange={async (e) => {
          let f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          try {
            let rows = parse(
              (await f.text()).replace(/^\uFEFF/, ""),
              /\.csv$/i.test(f.name),
            );
            db.bank.push(...rows);
            render();
            if (failed) {
              db.bank.splice(-rows.length);
              render();
              throw Error("存储空间不足");
            }
            set("已导入 " + rows.length + " 条，等待审核");
          } catch (err) {
            set("导入失败 " + String(err));
          }
        }}
      />
      <p>{notice}</p>
      <button
        onClick={() =>
          download(JSON.stringify([sample], null, 2), "sample.json")
        }
      >
        JSON 模板
      </button>
      <button
        onClick={() =>
          download(
            "\uFEFF" +
              Papa.unparse([
                {
                  ...sample,
                  tags: JSON.stringify(sample.tags),
                  options: JSON.stringify(sample.options),
                  answer: JSON.stringify(sample.answer),
                },
              ]),
            "sample.csv",
          )
        }
      >
        CSV 模板
      </button>
      <button
        onClick={() => download(JSON.stringify(db.bank, null, 2), "bank.json")}
      >
        导出资料
      </button>
      {[...db.bank, ...questions()].map((a, j) => (
        <details key={a.id}>
          <summary>
            {a.id}　{a.zh}　{a.type}　{a.status}　{a.origin}
          </summary>
          <p>
            {a.chapter} · {a.tags.join("、")} · {a.en} · 难度 {a.difficulty} ·
            关联 {a.caseId}
          </p>
          <p>{a.stem}</p>
          <p>{a.options.join(" / ")}</p>
          <p>
            答案　{a.answer.map((x: number) => a.options[x]).join("、")}　
            {a.explanation}
          </p>
          <p>
            {a.source}　{a.location}　{a.reviewer} {a.reviewedAt}
          </p>
          {j < db.bank.length &&
            (a.status === "待审核" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  let v = new FormData(e.currentTarget);
                  if (!String(v.get("who")).trim()) return;
                  a.reviewer = v.get("who");
                  a.reviewedAt = new Date().toISOString();
                  a.status = "已审核";
                  render();
                }}
              >
                <input required name="who" placeholder="医学审核人签名" />
                <label>
                  <input type="checkbox" required />
                  已独立核验来源、题干与解析
                </label>
                <button>审核入库</button>
              </form>
            ) : (
              <button
                onClick={() => {
                  a.status = "待审核";
                  render();
                }}
              >
                撤回审核
              </button>
            ))}
        </details>
      ))}
    </section>
  );
}
render();
