import React, { useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  Activity,
  Pause,
  Play,
  PhoneCall,
  CircleHelp,
  Sun,
  BookmarkCheck,
  Thermometer,
  Wind,
  Gauge,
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
import { Midnight } from "./MidnightDesk";
import { chapter2, followUps } from "./midnight";
import Papa from "papaparse";
import { cases, chapters, dictionary } from "./data";
import { messages, cast, calls } from "./story";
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
// 每床单独累计前台操作时间，不用系统时间推算离线时长。
function limit() {
  return (c.links ? 480 : 300) * (db.pace === "冲刺" ? 0.6 : 1);
}
function timeStr(n: number) {
  n = Math.max(0, Math.floor(n));
  return (
    String(Math.floor(n / 60)).padStart(2, "0") +
    ":" +
    String(n % 60).padStart(2, "0")
  );
}
function activeClock() {
  return (
    db.logged &&
    path !== "/welcome" &&
    !path.startsWith("/shift") &&
    s?.chart &&
    !s.done &&
    !db.paused &&
    !document.hidden &&
    !["/admin/content", "/learning", "/login", "/chapters"].includes(path)
  );
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(db));
    failed = false;
  } catch {
    failed = true;
  }
}
let lastTick = performance.now();
function tick() {
  const now = performance.now(),
    dt = Math.min(2, (now - lastTick) / 1000);
  lastTick = now;
  if (!activeClock()) return;
  const before = Math.floor(s.elapsed || 0);
  s.elapsed = (s.elapsed || 0) + dt;
  if (Math.floor(s.elapsed) !== before) {
    if (Math.floor(s.elapsed) % 5 === 0) persist();
    window.dispatchEvent(new Event("duty-tick"));
  }
}
setInterval(tick, 250);
document.addEventListener("visibilitychange", () => {
  lastTick = performance.now();
  persist();
  window.dispatchEvent(new Event("duty-tick"));
});
window.addEventListener("pagehide", persist);
function useBeat() {
  const [, set] = useState(0);
  React.useEffect(() => {
    const update = () => set((v) => v + 1);
    window.addEventListener("duty-tick", update);
    return () => window.removeEventListener("duty-tick", update);
  }, []);
}
function Shift() {
  useBeat();
  const elapsed = Math.floor(s.elapsed || 0),
    left = limit() - elapsed,
    free = db.pace === "自由",
    late = !free && left <= 0,
    urgent = !free && left <= 60;
  const status = s.done
    ? "已交班"
    : !s.chart
      ? "接诊后开始"
      : !activeClock()
        ? "暂停中"
        : free
          ? "自由练习"
          : late
            ? "延时复核"
            : urgent
              ? "交班临近"
              : "距交班目标";
  return (
    <div className={"duty " + (urgent && !s.done ? "urgent" : "")}>
      <div className="clockCap">
        <span>夜班计时</span>
        <svg viewBox="0 0 110 20" aria-hidden="true">
          <path d="M0 11h30l5-4 6 4h6l4-10 6 18 5-8h6l6-5 7 5h29" />
        </svg>
      </div>
      <div className="dutyRow">
        <Clock />
        <span>{status}</span>
        <b>
          {s.done || free
            ? timeStr(elapsed)
            : late
              ? "+" + timeStr(-left)
              : timeStr(left)}
        </b>
        {!s.done && s.chart && (
          <button
            aria-label={db.paused ? "继续计时" : "暂停计时"}
            title={db.paused ? "继续计时" : "暂停计时"}
            onClick={() => {
              db.paused = !db.paused;
              render();
            }}
          >
            {db.paused ? <Play /> : <Pause />}
          </button>
        )}
        <select
          aria-label="计时模式"
          title="练习节奏，超时可继续"
          value={db.pace || "标准"}
          onChange={(e) => {
            db.pace = e.target.value;
            render();
          }}
        >
          {["标准", "冲刺", "自由"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      {!free && !s.done && (
        <div className="timerTrack">
          <div style={{ width: Math.max(0, (left / limit()) * 100) + "%" }} />
        </div>
      )}
      {urgent && !s.done && (
        <div role="status" className="warningLine">
          {late
            ? "王主任已到，继续复核即可。"
            : "交班还剩不到一分钟，请核对证据。"}
        </div>
      )}
    </div>
  );
}
function pins() {
  return (s.pins || []) as number[];
}
const parts = ["主诉", "现病史", "既往史", "体格检查", "带教批注"];
function quote(j: number) {
  return [c.chief, c.history, c.past, c.exam, c.note][j];
}
function fly(el: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const target = document.querySelector<HTMLElement>(".openBook");
  if (!target) return;
  const from = el.getBoundingClientRect(),
    to = target.getBoundingClientRect();
  if (to.top > innerHeight) return;
  const dot = document.createElement("span");
  dot.className = "tracePin";
  dot.setAttribute("aria-hidden", "true");
  dot.style.left = from.left + from.width / 2 + "px";
  dot.style.top = from.top + "px";
  document.body.appendChild(dot);
  const dx = to.left + to.width / 2 - parseFloat(dot.style.left),
    dy = to.top + to.height / 2 - from.top;
  const anim = dot.animate(
    [
      { transform: "scale(.6)", opacity: 0 },
      {
        transform:
          "translate(" + dx * 0.5 + "px," + (dy * 0.35 - 25) + "px) scale(1)",
        opacity: 1,
        offset: 0.37,
      },
      {
        transform: "translate(" + dx + "px," + dy + "px) scale(.6)",
        opacity: 0,
      },
    ],
    { duration: 480, easing: "cubic-bezier(.2,.62,.33,1)" },
  );
  anim.onfinish = () => {
    dot.remove();
    target.animate(
      [
        { boxShadow: "0 0 0 3px #21abcf66" },
        { boxShadow: "0 0 0 6px transparent" },
      ],
      { duration: 310 },
    );
  };
}
function pin(j: number, el: HTMLElement) {
  if (!pins().includes(j)) fly(el);
  s.pins = pins().includes(j) ? pins().filter((k) => k !== j) : [...pins(), j];
  render();
}
function Evidence() {
  const [text, set] = useState(s.scratch || "");
  return (
    <>
      <LinkNotes />
      <div className="evidenceList">
        {s.chart && (
          <p>
            <b>接诊</b>　{c.key}
          </p>
        )}
        {pins().map((j) => (
          <p key={j}>
            <b>{parts[j]}</b>　{quote(j)}
          </p>
        ))}
        {s.labs.map((j: number) => (
          <p key={"lab" + j}>
            <b>{s.lab ? "已核" : "待核"}</b>　{c.labs[j].join(" ")}
          </p>
        ))}
        {s.history && (
          <p>
            <b>用药</b>　{c.old}
          </p>
        )}
        {s.drug && (
          <p>
            <b>字典</b>　{s.linked?.join("、") || c.drug}
          </p>
        )}
        {s.callDone && (
          <p>
            <b>回电</b>　{calls[c.bed].reply}
          </p>
        )}
        {s.received && (
          <p>
            <b>会诊</b>　{c.update}
          </p>
        )}
        {!s.chart && !pins().length && !s.labs.length && (
          <p>点击病历段落旁的书签，可把原文固定在这里。</p>
        )}
      </div>
      <textarea
        maxLength={500}
        rows={4}
        value={text}
        placeholder="记录推理、计算草稿或交班要点（自动保存）"
        onChange={(e) => {
          set(e.target.value);
          s.scratch = e.target.value;
          persist();
        }}
      />
      <div className="row">
        <button onClick={() => go(base + "/chart")}>回看入院记录</button>
        <div className="grow" />
        <button
          className="primary"
          disabled={!text.trim() || s.done}
          onClick={() => {
            s.memo = [s.memo, text].filter(Boolean).join("\n");
            close();
          }}
        >
          追加到交班备注
        </button>
      </div>
    </>
  );
}
function evidence() {
  pop(c.bed + " 床 · " + c.name + "　证据夹", <Evidence />);
}
function respond() {
  const call = calls[c.bed];
  if (!call) return;
  pop(
    "护士站来电 · " + c.bed + " 床",
    <>
      <div className="caller">
        <Avatar n={0} />
        <b>李护士</b>
        <span>{call.ask}</span>
      </div>
      {s.callDone ? (
        <p className="green">✓ 已回电　{call.reply}</p>
      ) : (
        <>
          {call.options.map((o: string, j: number) => (
            <button
              className="response"
              key={o}
              onClick={() => {
                if (j !== call.ok) {
                  s.missed = (s.missed || 0) + 1;
                  pop(
                    "李护士 · 请核对后再回电",
                    <>
                      <p>{call.retry}</p>
                      <button onClick={respond}>重新回复</button>
                      <button
                        className="primary"
                        onClick={() => go(base + call.page)}
                      >
                        查看原记录
                      </button>
                    </>,
                  );
                  return;
                }
                s.callDone = true;
                s.callAt = Math.floor(s.elapsed || 0);
                pop(
                  "回电已记录",
                  <>
                    <p>{call.reply}</p>
                    <p>回电内容已收入本床证据夹。</p>
                    <button className="primary" onClick={close}>
                      继续值班
                    </button>
                  </>,
                );
              }}
            >
              <Send />
              {o}
            </button>
          ))}
          <button
            onClick={() => {
              s.defer = (s.elapsed || 0) + 30;
              close();
            }}
          >
            30 秒后提醒
          </button>
          <button onClick={() => go(base + call.page)}>查看原记录</button>
        </>
      )}
    </>,
  );
}
function Pager() {
  useBeat();
  let call = calls[c.bed];
  if (!call || s.done) return null;
  const waiting = s.chart && !s.callDone && (s.defer || 0) <= (s.elapsed || 0);
  return (
    <button
      onClick={s.chart ? respond : () => message(0)}
      className={"pager " + (waiting ? "ring" : "")}
    >
      {s.callDone ? <CheckCircle2 /> : waiting ? <PhoneCall /> : <Bell />}
      <span>
        {s.callDone
          ? "已回电 · 查看记录"
          : !s.chart
            ? "护士站 · 接诊简报"
            : waiting
              ? ((s.elapsed || 0) >= 90 && db.pace !== "自由"
                  ? "再次呼叫 · "
                  : "来电 · ") + call.title
              : "提醒倒计时 " + timeStr(Math.ceil(s.defer - (s.elapsed || 0)))}
      </span>
      {waiting && db.pace !== "自由" && (
        <b>
          {(s.elapsed || 0) < 90
            ? timeStr(90 - Math.floor(s.elapsed || 0))
            : "待回电"}
        </b>
      )}
      <ChevronRight />
    </button>
  );
}
function ShiftTools() {
  return (
    <div className="shiftTools">
      <button onClick={evidence}>
        <BookMarked />
        证据夹{" "}
        <b>
          {pins().length +
            s.labs.length +
            (s.drug ? 1 : 0) +
            (s.history ? 1 : 0) +
            (s.received ? 1 : 0) +
            (s.callDone ? 1 : 0) +
            (s.chart ? 1 : 0)}
        </b>
      </button>
      <button
        onClick={() =>
          pop(
            "值班说明",
            <>
              <p>
                阅读病历，点击书签摘录证据。按右侧任务核对报告、药物和医嘱，交班后开启下一床。
              </p>
              <p>
                标准模式每床 5 分钟，综合病例 8 分钟。冲刺模式缩短至
                60%，自由模式只计用时。离开标签页或查看学习档案时暂停。超时不扣分，可继续推理。
              </p>
              <p>
                接诊后可回复护士站来电。90
                秒后会再次呼叫，回电内容会收入证据夹。延后时按当前床的计时提醒。回电为选做任务。
              </p>
              <p>快捷键　E 证据夹　P 暂停或继续　Esc 关闭</p>
            </>,
          )
        }
      >
        <CircleHelp />
        值班说明
      </button>
    </div>
  );
}

function render() {
  route = location.hash.slice(1).split("?")[0] || "/welcome";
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
  if (
    db.logged &&
    (m ||
      route === "/workstation" ||
      route.startsWith("/shift") ||
      ["/pharmacy", "/handover", "/messages"].includes(route))
  )
    db.lastRoute = route;
  if (c.links) {
    s.linked ??= [];
    s.flags ??= [];
    s.selected ??= [];
  }
  if (s.pair && (!pins().includes(s.pair[0]) || !s.labs.includes(s.pair[1])))
    delete s.pair;
  if (path === "/history" && !c.links) s.history = true;
  persist();
  document.body.classList.toggle("night", !!db.night);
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
  if (path.startsWith("/shift")) {
    if (e.key === "Escape" && modal) {
      e.preventDefault();
      e.stopImmediatePropagation();
      close();
    }
    return;
  }
  if (e.key === "Escape") return close();
  if (
    path === "/welcome" ||
    e.repeat ||
    modal ||
    !db.logged ||
    e.ctrlKey ||
    e.altKey ||
    e.metaKey ||
    (e.target as HTMLElement).closest(
      "input:not([type=checkbox]),textarea,select,[contenteditable]",
    )
  )
    return;
  if (e.key.toLowerCase() === "e") evidence();
  if (e.key.toLowerCase() === "p" && s.chart && !s.done) {
    db.paused = !db.paused;
    render();
  }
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
                {db.records[j]?.chart &&
                !db.records[j]?.done &&
                !db.records[j]?.callDone &&
                j !== i ? (
                  <>
                    <PhoneCall /> 待回电
                  </>
                ) : (
                  status(j)
                )}
              </small>
            </button>
          ),
      )}
      <details>
        <summary>病历目录　{c.bed} 床</summary>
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
    <aside className="right">
      <div className="sticky">
        <Shift />
        <Pager />
      </div>
      <section className="brief">
        <small>
          {s.done ? "交班回顾" : "当前委托"}　/　{s.level}
        </small>
        <h3>
          {c.bed} 床 · {c.title}
        </h3>
        <p>{c.brief}</p>
        <ShiftTools />
        <details key={i}>
          <summary>
            调查进度　{steps().filter((a) => a[1]).length} / {steps().length}
          </summary>
          {steps().map(([a, b, u], j) => (
            <button
              key={j}
              className={
                "step " + (b ? "green" : active === j ? "selected" : "")
              }
              onClick={() => go(u)}
            >
              {b ? <CheckCircle2 /> : active === j ? <Activity /> : <Circle />}
              {a}
              {active === j && <ChevronRight />}
            </button>
          ))}
        </details>
        <button className="hint" onClick={hint}>
          <Lightbulb />
          查看提示　{s.hints}/{c.hints.length}
        </button>
      </section>
      <div className="bar">
        <MessagesSquare />
        值班记录
        <button onClick={() => go("/messages")}>
          全部 <ChevronRight />
        </button>
      </div>
      {s.pair && (
        <button className="step green" onClick={evidence}>
          <CheckCircle2 />
          已关联 · {parts[s.pair[0]]} 与检验
        </button>
      )}
      {ms.slice(0, 3).map(([a], j) => (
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
function toggleTheme() {
  const change = () => {
    db.night = !db.night;
    render();
  };
  if (
    !document.startViewTransition ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    change();
    return;
  }
  document
    .startViewTransition(() => flushSync(change))
    .finished.catch(() => {});
}
function CompactBar() {
  useBeat();
  return (
    <div className="compactBar">
      <button onClick={() => pop("患者列表", <Left />)}>
        <Users />
        {c.bed} 床
      </button>
      <button onClick={() => pop("值班安排", <Right />)}>
        <ClipboardList />
        任务 {steps().filter((a) => a[1]).length}/{steps().length}
      </button>
      <button onClick={evidence}>
        <BookMarked />
        证据
      </button>
      <button
        onClick={() => {
          if (!s.chart || s.done) return pop("值班安排", <Right />);
          db.paused = !db.paused;
          render();
        }}
      >
        {db.paused ? <Play /> : <Clock />}
        {timeStr(
          s.done || db.pace === "自由"
            ? s.elapsed || 0
            : Math.abs(limit() - (s.elapsed || 0)),
        )}
      </button>
    </div>
  );
}
function NightView() {
  const series = (n: number) => Array.from({ length: n }, (_, j) => j);
  return (
    <svg
      className="nightView"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#071934" />
          <stop offset=".54" stopColor="#22528b" />
          <stop offset=".79" stopColor="#edaa88" />
          <stop offset="1" stopColor="#102744" />
        </linearGradient>
        <linearGradient id="dusk">
          <stop stopColor="#051629" stopOpacity=".98" />
          <stop offset=".38" stopColor="#071b35" stopOpacity=".88" />
          <stop offset=".72" stopColor="#102345" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="moonlight">
          <stop stopColor="#bbecff" stopOpacity=".48" />
          <stop offset="1" stopColor="#67bcfa" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="glass" x2=".25" y2="1">
          <stop stopColor="#35649a" />
          <stop offset="1" stopColor="#112c4b" />
        </linearGradient>
        <linearGradient id="shade" x2="0" y2="1">
          <stop stopColor="#07172b" stopOpacity="0" />
          <stop offset="1" stopColor="#041323" />
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#sky)" />
      {series(150).map((j) => (
        <circle
          key={j}
          cx={(j * 433) % 1440}
          cy={(j * j * 71) % 480}
          r={0.45 + (j % 3) * 0.3}
          fill="white"
          opacity={0.2 + (j % 5) * 0.13}
        />
      ))}
      <circle cx="901" cy="173" r="214" fill="url(#moonlight)" />
      <circle cx="901" cy="173" r="42" fill="#fff9dc" />
      <g fill="#b5d7ec" opacity=".16">
        <path d="M530 255l299 -15 49 4 154 -6 -120 10zM780 220l138 -10 86 4zM1010 172l334 -19 96 -31v27z" />
      </g>
      {series(46).map((j) => (
        <g
          key={j}
          transform={
            "translate(" + j * 33 + " " + (486 + ((j * j * 17) % 164)) + ")"
          }
        >
          <rect width="55" height="350" fill={j % 2 ? "#325278" : "#273f61"} />
          {series(18).map((k) => (
            <rect
              key={k}
              x={4 + (k % 3) * 9}
              y={10 + Math.floor(k / 3) * 13}
              width="5"
              height="4"
              fill="#ffdba5"
              opacity={(k * j) % 7 === 1 ? 0.85 : 0.09}
            />
          ))}
        </g>
      ))}
      <g transform="translate(1016 313) skewY(-6)">
        <path fill="#102746" d="M-158 38L0 0v577h-158z" />
        <path fill="#173454" d="M24 0v-41h186v41z" />
        <path stroke="#577ba1" strokeWidth="3" d="M180 -41v-97m-18 97v-64" />
        <circle className="beacon" cx="180" cy="-138" r="3" fill="#ff8666" />
        <rect width="300" height="570" fill="url(#glass)" />
        <rect y="-6" width="307" height="7" fill="#6093bf" />
        <path fill="#ffca9b" d="M34 11h13v14h14v13H47v14H34V38H20V25h14z" />
        <text
          x="78"
          y="44"
          fill="#ffedc9"
          fontSize="32"
          letterSpacing="11"
          fontWeight="700"
        >
          明德医院
        </text>
        {series(11).map((j) => (
          <g key={j} transform={"translate(0 " + (68 + 44 * j) + ")"}>
            <rect width="300" height="32" fill="#0f2b4a" />
            {series(10).map((k) => (
              <g key={k}>
                <rect
                  x={7 + k * 29}
                  y="3"
                  width="23"
                  height="26"
                  fill={
                    [
                      "#ffe4af",
                      "#84d5fa",
                      "#326290",
                      "#ecaa70",
                      "#204369",
                      "#142f53",
                      "#173459",
                    ][(j * j + 7 * j + k * k + k * j + 3 * k) % 7]
                  }
                  opacity={(j + k) % 3 ? 0.84 : 0.52}
                />
                <path stroke="#102a46" d={"M" + (19 + k * 29) + " 2v28"} />
              </g>
            ))}
          </g>
        ))}
      </g>
      {[
        [727, 509, 10, 8],
        [1218, 425, 10, 10],
        [890, 658, 15, 6],
      ].map(([x, y, n, h]) => (
        <g key={x} transform={"translate(" + x + " " + y + ") skewY(-5)"}>
          <rect width={n * 34} height={h * 46} fill="#153351" />
          <rect width={n * 34} height="5" fill="#6893b3" />
          {series(h * n).map((j) => (
            <rect
              key={j}
              x={(j % n) * 34 + 6}
              y={Math.floor(j / n) * 46 + 14}
              width="24"
              height="22"
              fill={
                ["#ffdc99", "#24456b", "#27527b", "#091e3c", "#4c87ac"][
                  (j * 11 + j * j + Math.floor(j / n)) % 5
                ]
              }
            />
          ))}
        </g>
      ))}
      <rect y="590" width="1440" height="310" fill="url(#shade)" />
      <rect width="1440" height="900" fill="url(#dusk)" />
    </svg>
  );
}
function Welcome() {
  const resume = db.lastRoute || s.chart || db.midnight?.start;
  return (
    <div className="welcome">
      <NightView />
      <div className="mast">
        {logo()} 明德医院 <span>教学模拟</span>
      </div>
      <section>
        <small>WHO’S ON CALL TONIGHT?</small>
        <h1>今晚谁值班？</h1>
        <p>
          {resume
            ? db.lastRoute?.startsWith("/shift")
              ? "零点交接　/　四床联合值班"
              : c.time + "　/　" + c.bed + " 床　" + c.title
            : "19:55　/　距离交班还有五分钟。"}
        </p>
        <button
          className="begin"
          onClick={() =>
            go(db.lastRoute || (db.midnight?.start ? "/shift" : "/workstation"))
          }
        >
          {resume ? "继续值班" : "开始值班"}
          <ArrowRight />
        </button>
        <button onClick={() => go("/chapters")}>
          选择班次
          <ChevronRight />
        </button>
        <button onClick={() => go("/learning")}>
          学习档案
          <ChevronRight />
        </button>
      </section>
      <div className="fine">
        V3.0　 /　 虚构病例 · 待医学审核 · 禁止用于诊疗
      </div>
    </div>
  );
}
function LinkNotes() {
  const [a, A] = useState(""),
    [b, B] = useState(""),
    [tip, T] = useState("");
  const [link, setLink] = useState(s.pair);
  return (
    <div className="pair">
      <strong>{link ? "已关联证据" : "关联证据"}</strong>
      <p>{c.brief}</p>
      {link ? (
        <>
          <p>
            {parts[link[0]]} · {quote(link[0])}
          </p>
          <p>检验 · {c.labs[link[1]].join(" ")}</p>
          <button
            onClick={() => {
              delete s.pair;
              setLink(null);
              T("");
              render();
            }}
          >
            解除关联
          </button>
        </>
      ) : (
        <>
          <select
            aria-label="病历摘录"
            value={a}
            onChange={(e) => {
              A(e.target.value);
              T("");
            }}
          >
            <option value="">选择已摘录的病历段落</option>
            {pins().map((j) => (
              <option key={j} value={j}>
                {parts[j]}
              </option>
            ))}
          </select>
          <select
            aria-label="检验线索"
            value={b}
            onChange={(e) => {
              B(e.target.value);
              T("");
            }}
          >
            <option value="">选择已勾选的检验记录</option>
            {s.labs.map((j: number) => (
              <option key={j} value={j}>
                {c.labs[j].join(" ")}
              </option>
            ))}
          </select>
          <button
            className="primary"
            onClick={() => {
              if (!a || !b)
                return T("先在电子病历摘录段落，并在检验检查勾选记录。");
              if (+a !== c.anchor)
                return T(
                  c.anchor === 2
                    ? "请追溯既往病史记录。"
                    : "请寻找记录本次事件经过的段落。",
                );
              if (!c.pick.includes(+b))
                return T(
                  "这条记录对当前委托的解释有限，再对照检验时间和项目。",
                );
              s.pair = [+a, +b];
              setLink(s.pair);
              render();
            }}
          >
            核对关联
          </button>
          <p role="status">{tip}</p>
        </>
      )}
    </div>
  );
}
function WardTime({ joint }: { joint: boolean }) {
  useBeat();
  const start = joint ? "00:00" : c.time;
  const minutes = (t: string) =>
    Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const end = joint ? 450 : minutes(cases[i + 1]?.time || "24:00");
  const elapsed = joint ? db.midnight?.elapsed : s.elapsed;
  const minute =
    joint && db.midnight?.complete
      ? 450
      : Math.min(end - 1, minutes(start) + Math.floor((elapsed || 0) / 60));
  return (
    <span className="shiftStamp" title="模拟班次时间，按当前病例累计">
      <Moon /> {timeStr(minute)}　{joint ? "零点交接" : c.dept}
    </span>
  );
}
function Shell() {
  const joint = path.startsWith("/shift");
  const clinical = tabs.some((a) => a[0] === path);
  return (
    <>
      {path === "/welcome" ? (
        <Welcome />
      ) : (
        <>
          <header>
            <button
              className="home"
              title="返回标题页"
              onClick={() => go("/welcome")}
            >
              {logo()}
            </button>
            <div className="hospitalName">
              <strong>明德医院</strong>
              <span>MINGDE HOSPITAL</span>
            </div>

            <span className="badge">教学模拟</span>
            <div className="grow" />
            <WardTime joint={joint} />
            <button className="theme" onClick={toggleTheme}>
              {db.night ? <Sun /> : <Moon />}
              {db.night ? "日间" : "夜间"}
            </button>
            {db.logged && (
              <button
                className="foldBtn"
                onClick={() => {
                  db.fold = !db.fold;
                  render();
                }}
              >
                <ClipboardList />
                {db.fold ? "展开侧栏" : "收起侧栏"}
              </button>
            )}
            <button
              aria-label={db.name + " · " + db.role}
              className="userLogin"
              onClick={() => go("/login")}
            >
              <UserRound />
              <span>
                {db.name} · {db.role}
              </span>
              <ChevronDown />
            </button>
          </header>
          <div className={"deskFrame " + (db.fold ? "fold" : "")}>
            {db.logged && (
              <nav>
                {nav.map(([u, t, I]) => (
                  <button
                    key={u}
                    className={
                      (clinical ? u === "/workstation" : path === u)
                        ? "active"
                        : ""
                    }
                    onClick={() => go(u)}
                  >
                    <I />
                    <span>{t}</span>
                    {u === "/messages" &&
                      db.read.filter((r: string) => r.startsWith(i + "-"))
                        .length < 6 && (
                        <sup>
                          {6 -
                            db.read.filter((r: string) => r.startsWith(i + "-"))
                              .length}
                        </sup>
                      )}
                  </button>
                ))}
                <button
                  className={joint ? "active" : ""}
                  onClick={() => go("/shift")}
                >
                  <Activity />
                  零点交接
                </button>
                <button
                  className={path === "/chapters" ? "active" : ""}
                  onClick={() => go("/chapters")}
                >
                  <BookOpen />
                  科室与章节
                </button>
              </nav>
            )}
            <div className="deskWork">
              {joint ? (
                <Midnight
                  {...{
                    db,
                    path,
                    go,
                    persist,
                    render,
                    pop,
                    close,
                    download,
                    failed,
                    toggleTheme,
                  }}
                />
              ) : (
                <>
                  {db.logged && <CompactBar />}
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
                </>
              )}
            </div>
          </div>
          <footer>
            <span className={failed ? "red" : "green"}>
              ●　{failed ? "存储失败，请检查浏览器权限" : "本地模式"}
            </span>
            <i />
            今晚谁值班？　v3.0
            <div className="grow" />
            虚构病例 · 内容待医学审核 · 仅供教学模拟，禁止用于诊疗
            <i />
            <Save />
            {failed ? "未保存" : "进度已保存"}
          </footer>
        </>
      )}
      {modal && (
        <div
          className="shade"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={modal.title}
            key={modal.title}
          >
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
      <div className="docCode" aria-hidden>
        <span />
        MD · 0518 · {c.bed}
      </div>
      <div className="letter">{logo()} 明德医院</div>
      <h2>入院记录</h2>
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
        <p
          key={t}
          className={"lineNote " + (pins().includes(j) ? "marked" : "")}
        >
          <button
            aria-pressed={pins().includes(j)}
            aria-label={"摘录" + t}
            className="pin"
            onClick={(e) => pin(j, e.currentTarget)}
            title={"摘录" + t + "至证据夹"}
          >
            {pins().includes(j) ? <BookmarkCheck /> : <Bookmark />}
          </button>
          <b>{t}：</b>
          {[c.chief, c.history, c.past, c.exam][j]}
        </p>
      ))}
      <div className="vitals">
        {["体温 T", "脉搏 P", "呼吸 R", "血压 BP"].map((l, j) => (
          <div key={l}>
            {React.createElement([Thermometer, HeartPulse, Wind, Gauge][j])} {l}
            <div>
              <b>{c.v[j]}</b> {["℃", "次/分", "次/分", "mmHg"][j]}
            </div>
          </div>
        ))}
      </div>
      <div className="note">
        <b>
          <button
            aria-pressed={pins().includes(4)}
            title="摘录带教批注"
            onClick={(e) => pin(4, e.currentTarget)}
          >
            {pins().includes(4) ? <BookmarkCheck /> : <Bookmark />}
          </button>{" "}
          带教批注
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
                <p className="incoming">
                  <PhoneCall /> 李护士来电，右侧可回电或稍后处理。
                </p>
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
      <button className="openBook" onClick={evidence} title="证据夹 (E)">
        <BookMarked /> {pins().length ? pins().length + " 条摘录" : "证据夹"}
      </button>
      <span className="actionTip">
        {s.chart ? c.key : "点击病历旁的书签摘录线索"}
      </span>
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
    <div className="tableWrap">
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
            <tr
              key={k}
              className={
                React.isValidElement(row[0]) && row[0].type === "input"
                  ? "selectable"
                  : ""
              }
              onClick={(e) => {
                if (e.target instanceof HTMLTableCellElement)
                  e.currentTarget
                    .querySelector<HTMLInputElement>("input[type=checkbox]")
                    ?.click();
              }}
            >
              {row.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
            onChange={(e) => {
              if (!s.labs.includes(j)) fly(e.currentTarget);
              s.labs = s.labs.includes(j)
                ? s.labs.filter((x: number) => x !== j)
                : [...s.labs, j];
              render();
            }}
          />,
          ...a,
        ])}
      />
      <div className="labTray">
        <b>
          {s.lab ? "已归档" : "对照区"} · {s.labs.length} 项
        </b>
        　{!s.labs.length ? "点击报告行，将结果加入对照区" : null}
        {c.labs.map(
          (a: string[], j: number) =>
            s.labs.includes(j) && (
              <div key={j}>
                <span>{a[0]}</span>
                {a[1]}
                <b>
                  {a[2]} {a[3]}
                </b>
                {!s.lab && (
                  <button
                    aria-label={"移除" + a[0] + a[1]}
                    onClick={() => {
                      toggle("labs", j);
                      render();
                    }}
                  >
                    <X />
                  </button>
                )}
              </div>
            ),
        )}
      </div>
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
          <button
            onClick={() => {
              set("");
              go("/pharmacy");
            }}
          >
            显示全部
          </button>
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
function replay() {
  pop(
    "重新值班 · " + c.bed + " 床",
    <>
      <p>
        本床将重新接诊并计时。上一次交班记录、已解锁床位和累计学习档案都会保留。
      </p>
      <button onClick={close}>取消</button>
      <button
        className="primary"
        onClick={() => {
          db.lastShift ??= {};
          db.lastShift[i] = s;
          delete db.records[i];
          db.read = db.read.filter((r: string) => !r.startsWith(i + "-"));
          listMode = 0;
          filter = "";
          go(base + "/chart");
        }}
      >
        开始新一轮
      </button>
    </>,
  );
}
function Handover() {
  const previous = db.lastShift?.[i];
  let review = weak().find((a) => a.caseId !== c.bed);
  return (
    <section>
      <h2>
        夜班交接簿 · {c.bed} 床 {c.name}
      </h2>
      {s.pair && (
        <details open>
          <summary>交班依据 · 已关联证据</summary>
          <p>
            {parts[s.pair[0]]}　{quote(s.pair[0])}
          </p>
          <p>检验　{c.labs[s.pair[1]].join(" ")}</p>
        </details>
      )}
      {previous && (
        <details>
          <summary>上一次交班 · {previous.by}</summary>
          <p>
            {c.key}　{c.actions[previous.action]}
          </p>
          <p>{previous.memo || "未附加备注"}</p>
          {previous.finishMode && (
            <p>
              {previous.finishMode} · {timeStr(previous.elapsed || 0)} · 提示{" "}
              {previous.hints} 次
            </p>
          )}
        </details>
      )}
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
                  s.finishMode = db.pace || "标准";
                  s.target = limit();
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
              {s.finishMode && (
                <div className="recap">
                  <h3>本床值班回顾</h3>
                  <p>
                    {s.finishMode}模式　用时 {timeStr(s.elapsed || 0)}　
                    {s.finishMode === "自由"
                      ? "自主练习"
                      : (s.elapsed || 0) <= s.target
                        ? "按时交班"
                        : "延时完成"}
                  </p>
                  <p>
                    摘录 {pins().length} 条　·　提示 {s.hints} 次　·　
                    {s.callDone
                      ? "于 " + timeStr(s.callAt) + " 回电"
                      : "未回电（选做）"}
                  </p>
                </div>
              )}
              <button onClick={replay}>
                <History />
                重新值班
              </button>
              　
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
          {s.chart && !s.done && <Pager />}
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
          <button className="primary" onClick={() => go("/shift")}>
            09–12 床 · 零点交接 <ArrowRight />
          </button>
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
    ...followUps.filter(
      (_, j) =>
        db.midnight?.tickets?.[j]?.done != null ||
        db.stats["case" + (j + 8)]?.streak,
    ),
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
      {db.midnight?.start && (
        <button
          onClick={() => go(db.midnight.complete ? "/shift/report" : "/shift")}
        >
          返回零点交接 <ArrowRight />
        </button>
      )}
      <select
        value={ch}
        onChange={(e) => {
          set(e.target.value);
          select("");
        }}
      >
        <option value="">全部章节</option>
        {Array.from(
          new Set([
            ...chapters,
            chapter2,
            ...db.bank.map((a: any) => a.chapter),
          ]),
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
  let ids = new Set(
    [...db.bank, ...questions(), ...followUps].map((a) => a.id),
  );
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
        条　/　试玩库 {cases.length + followUps.length} 条（内置只读）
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
      {[...db.bank, ...questions(), ...followUps].map((a: any, j) => (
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
