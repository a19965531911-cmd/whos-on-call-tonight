import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  PhoneCall,
  NotebookPen,
  ClipboardCheck,
  CheckCircle2,
  Pause,
  Play,
  Send,
  ChevronRight,
  Radio,
  BookOpen,
  Timer,
  Lightbulb,
  RotateCcw,
  Download,
  ShieldCheck,
  MessagesSquare,
  Sun,
  Moon,
  FileText,
  Check,
  Hospital,
  Activity,
  Trash2,
} from "lucide-react";
import { desk, followUps, FileSheet } from "./midnight";
import { mark } from "./engine";
type Ticket = {
  ack?: number;
  branch?: number;
  reply?: number;
  proof: number[];
  checked?: boolean;
  chain: number[];
  number: string;
  note: string;
  error: string;
  errors: number;
  hint: boolean;
  done?: number;
  direction?: string;
  corrected?: boolean;
  lateCheck?: number;
  pool: number[];
};
type Run = {
  start: boolean;
  duration: number;
  elapsed: number;
  pause: boolean;
  complete: boolean;
  log: [number, string][];
  tickets: Ticket[];
  finalErrors: number;
  comment: string;
  last?: string;
  round: number;
};
function fresh(round = 1, last?: string): Run {
  return {
    round,
    last,
    start: false,
    duration: 720,
    elapsed: 0,
    pause: false,
    complete: false,
    log: [],
    tickets: desk.map((_, j) => ({
      proof: [],
      chain: [],
      pool: [
        [2, 0, 3, 1],
        [1, 3, 2, 0],
        [3, 2, 0, 1],
        [2, 1, 0, 3],
      ][(j + round - 1) % 4],
      number: "",
      note: "",
      error: "",
      errors: 0,
      hint: false,
    })),
    finalErrors: 0,
    comment: "",
  };
}
function fmt(n: number) {
  let v = Math.max(0, Math.floor(n));
  return (
    String(Math.floor(v / 60)).padStart(2, "0") +
    ":" +
    String(v % 60).padStart(2, "0")
  );
}
function Relay({ state }: { state: string }) {
  return (
    <div className={"relay " + state} aria-hidden>
      {[
        11, 19, 32, 18, 25, 8, 21, 13, 33, 16, 21, 9, 29, 14, 17, 8, 24, 13, 32,
        22, 12, 19, 10, 16, 23, 9, 15, 25, 13, 9,
      ].map((h, j) => (
        <span key={j} style={{ height: h, animationDelay: -j * 0.135 + "s" }} />
      ))}
    </div>
  );
}
function WardArt({ onPick, run }: { onPick: (n: number) => void; run: Run }) {
  return (
    <svg
      viewBox="0 0 470 205"
      className="wardArt"
      role="group"
      aria-label="明德医院四个值班科室"
    >
      <defs>
        <pattern width="10" height="11" id="wc" patternUnits="userSpaceOnUse">
          <rect x="2" y="2" width="4" height="4" fill="#427598" />
        </pattern>
      </defs>
      <circle cx="382" cy="43" r="31" fill="#c5faff" opacity=".06" />
      <path d="M388 24a20 20 0 1 0 12 28 21 21 0 0 1-12-28" fill="#fff0ba" />
      {Array.from({ length: 32 }, (_, n) => (
        <circle
          key={n}
          cx={(n * 163) % 467}
          cy={(n * 83) % 141}
          r={n % 5 ? 0.8 : 1.4}
          fill="#d6f9ff"
          opacity=".7"
        />
      ))}
      {Array.from({ length: 14 }, (_, n) => (
        <g
          key={n}
          transform={
            "translate(" + n * 34 + " " + (115 + ((n * 23) % 61)) + ")"
          }
        >
          <rect width="32" height="100" fill="#173754" />
          <rect x="2" y="5" width="27" height="90" fill="url(#wc)" />
        </g>
      ))}
      <path
        d="M64 205V84H93V36H126V18H222V31H320V47H347V92H366V205Z"
        fill="#0a233d"
        stroke="#49789c"
      />
      <path
        stroke="#92ebee"
        strokeWidth="2"
        d="M90 36H320m-259 49h33m251 7h25"
      />
      <path d="M150 4h10v8h8v10h-8v8h-10v-8h-8V12h8z" fill="#73efda" />
      <text x="189" y="28" fontSize="10" fill="#bbe0f4" letterSpacing="2">
        MINGDE
      </text>
      {desk.map((d, j) => {
        const t = run.tickets[j],
          lit =
            t.done != null ? "#6ee4cb" : t.ack != null ? "#84caf4" : "#ffd28a";
        return (
          <g
            key={j}
            transform={"translate(104 " + (48 + j * 37) + ")"}
            className="floor"
            role="button"
            tabIndex={0}
            aria-label={"查看" + d.dept}
            onClick={() => onPick(j)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onPick(j);
            }}
          >
            <rect width="230" height="31" fill="#1b4969" stroke="#427c9e" />
            <text x="9" y="20" fill={lit} fontSize="13" fontWeight="bold">
              {d.bed}　{d.dept}
            </text>
            {[0, 1, 2, 3, 4].map((m) => (
              <g key={m} transform={"translate(" + (106 + 24 * m) + " 5)"}>
                <rect
                  className="window"
                  style={{ animationDelay: ((m * 7 + j * 3) % 11) * 45 + "ms" }}
                  width="19"
                  height="21"
                  fill={(m + j) % 3 ? lit : "#37739a"}
                />
                <path stroke="#275276" d="M9 0V21M0 7H19" />
                {(m + j) % 4 === 1 && (
                  <path
                    d="M4 21q0-8 5-8t5 8M6 11a3 3 0 1 1 6 0 3 3 0 1 1-6 0"
                    fill="#284863"
                  />
                )}
              </g>
            ))}
          </g>
        );
      })}
      <path d="M0 203H470" stroke="#4487ae" strokeWidth="4" />
    </svg>
  );
}
const dir = ["可能升高或增加", "可能降低或减少", "无变化"];
export function Midnight({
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
}: any) {
  const run: Run = (db.midnight ??= fresh());
  const rows = run.tickets,
    elapsed = Math.floor(run.elapsed),
    remain = run.duration - elapsed,
    free = !run.duration;
  const count = rows.filter((t) => t.done != null).length,
    now = path.split("/"),
    idx = desk.findIndex((d) => d.bed === now[2]),
    tab = now[3] || "file";
  const [_, beat] = useState(0);
  const limit = (j: number) =>
    Math.round(desk[j].due * (run.duration === 420 ? 0.7 : 1));
  const late = (j: number) => !free && (rows[j].ack ?? elapsed) > limit(j);
  function log(line: string) {
    run.log.unshift([Math.floor(run.elapsed), line]);
  }
  function save() {
    persist();
    render();
  }
  function nav(u: string) {
    persist();
    go("/shift" + u);
  }
  function open(j: number, u = "file") {
    nav("/" + desk[j].bed + "/" + u);
  }
  function priority() {
    return desk
      .map((d, j) => j)
      .sort(
        (a, b) =>
          +(rows[a].ack != null) - +(rows[b].ack != null) ||
          +!!rows[a].checked - +!!rows[b].checked ||
          +(rows[a].done != null) - +(rows[b].done != null) ||
          limit(a) - limit(b),
      );
  }
  const next = priority().find((j) => rows[j].done == null);
  function ack(j: number, branch: number) {
    let t = rows[j],
      d = desk[j];
    if (t.ack != null) return;
    t.ack = elapsed;
    t.branch = branch;
    log(
      d.bed +
        " 床 · 回拨" +
        d.consult[branch].unit +
        (late(j) ? "（补签）" : ""),
    );
    open(j, "consult");
  }
  function state(j: number) {
    let t = rows[j];
    if (t.done != null) return "已交班";
    if (t.ack == null)
      return !run.start || free
        ? "待回电"
        : late(j)
          ? "催办 +" + fmt(elapsed - limit(j))
          : "回电 " + fmt(limit(j) - elapsed);
    return !t.checked ? "核实回执" : "待纠错";
  }
  function start(j?: number) {
    run.start = true;
    log("王主任分派四份药历，开始联合复核。");
    if (j != null) open(j);
    else save();
  }
  useEffect(() => {
    let last = performance.now();
    const update = () => {
      last = performance.now();
      persist();
    };
    const id = setInterval(() => {
      const clock = performance.now(),
        gap = Math.min(2, (clock - last) / 1000);
      last = clock;
      if (!run.start || run.complete || run.pause || document.hidden) return;
      const v = Math.floor(run.elapsed);
      run.elapsed += gap;
      if (Math.floor(run.elapsed) !== v) {
        if (Math.floor(run.elapsed) % 5 === 0) persist();
        beat((n) => n + 1);
      }
    }, 250);
    const key = (e: KeyboardEvent) => {
      if (
        document.querySelector("[role=dialog]") ||
        e.repeat ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        (e.target as HTMLElement).closest("input,textarea,select")
      )
        return;
      if (e.key.toLowerCase() === "p" && run.start && !run.complete) {
        run.pause = !run.pause;
        save();
      }
      if (run.pause) return;
      if (e.key === "Escape") nav("");
      if (/^[1-4]$/.test(e.key) && run.start) open(Number(e.key) - 1);
    };
    document.addEventListener("visibilitychange", update);
    window.addEventListener("keydown", key);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("keydown", key);
    };
  }, [run]);
  function fail(j: number, why: string) {
    let t = rows[j];
    t.error = why;
    t.errors++;
    mark(db, "case" + (j + 8), false);
    save();
  }
  function review(j: number) {
    const d = desk[j],
      t = rows[j],
      b = d.consult[t.branch!];
    if (
      t.proof.length !== 2 ||
      t.reply == null ||
      (late(j) && t.lateCheck == null)
    ) {
      t.error = "请选出两条原始记录并完成会诊回执。";
      return save();
    }
    if (t.proof.slice().sort().join() !== d.proof.join())
      return fail(j, "证据需要重新配对。" + d.hint);
    if (t.reply !== b.answer) return fail(j, b.why);
    if (late(j) && t.lateCheck !== 1)
      return fail(
        j,
        "延后回电不等于药物已经造成损害。请保留原时间和实际回电时间。",
      );
    t.error = "";
    t.checked = true;
    log(d.bed + " 床 · 两份证据与会诊回执核验通过");
    open(j, "audit");
  }
  function audit(j: number) {
    const t = rows[j],
      d = desk[j];
    if (t.chain.length !== 3 || (d.numeric && !t.number.trim())) {
      t.error = "请补齐三步机制链和本床计算项。";
      return save();
    }
    if (d.numeric && Number(t.number) !== Number(d.numeric[1]))
      return fail(j, d.numeric[2]);
    if (t.chain.includes(3))
      return fail(j, "混入了与本例不符的机制。" + d.hint);
    if (t.chain.join() !== "0,1,2")
      return fail(
        j,
        "三项证据可以保留，但因果顺序有误。请先确定起点，再推演结果。",
      );
    t.done = elapsed;
    t.error = "";
    mark(db, "case" + (j + 8), true, +t.hint);
    log(d.bed + " 床 · 药师签收修订意见");
    pop(
      "陈药师 · " + d.bed + " 床已交班",
      <>
        <p>{d.why}</p>
        <button
          className="primary"
          onClick={() => {
            let n = priority().find((k) => rows[k].done == null);
            if (n != null) open(n);
            else nav("/rounds");
          }}
        >
          {count === 3 ? "进入主任查房" : "转下一份记录"} <ArrowRight />
        </button>
        <button onClick={() => nav("")}>返回调度台</button>
      </>,
    );
  }
  function inspect(j: number) {
    const t = rows[j],
      d = desk[j],
      b = d.consult[t.branch ?? 0];
    const labels = ["原始记录", "会诊回执", "机制纠错"];
    const error = t.error && (
      <div role="alert" className="mError">
        {t.error}
      </div>
    );
    const branch =
      t.ack == null ? (
        <div className="choiceBox">
          <h3>选择回电对象</h3>
          <p>
            两条路径会收到不同的补充证据。接通一条即可，回电后本床停止催办。
          </p>
          <div className="mRow">
            {d.consult.map((q, k) => (
              <button key={k} onClick={() => ack(j, k)}>
                <PhoneCall />
                {q.unit}
              </button>
            ))}
          </div>
        </div>
      ) : null;
    return (
      <div className="mSheet" key={j + tab}>
        <div className="mIdentity">
          <strong>
            {d.bed} 床　{d.name}
          </strong>
          <span>{d.age}</span>
          <span>{d.dept}</span>
          <em>{state(j)}</em>
        </div>
        <div className="mTabs">
          {["file", "consult", "audit"].map((p, k) => (
            <button
              key={p}
              className={tab === p ? "focus" : ""}
              onClick={() => open(j, p)}
            >
              {labels[k]}
              {[t.proof.length === 2, t.checked, t.done != null][k] && (
                <Check />
              )}
            </button>
          ))}
        </div>
        <section>
          {tab === "file" ? (
            <>
              <h2>{d.title}</h2>
              <p>{d.story}</p>
              <div className="draft">待核草稿　{d.draft}</div>
              {branch}
              <h3>
                勾选两条支持复核的原始记录　<small>{t.proof.length} / 2</small>
              </h3>
              {d.records.map(([tm, dept, content], k) => (
                <label
                  key={k}
                  className={
                    "recordLine " + (t.proof.includes(k) ? "picked" : "")
                  }
                >
                  <input
                    type="checkbox"
                    checked={t.proof.includes(k)}
                    disabled={t.checked}
                    onChange={() => {
                      t.proof = t.proof.includes(k)
                        ? t.proof.filter((x) => x !== k)
                        : [...t.proof, k];
                      t.error = "";
                      save();
                    }}
                  />
                  <time>{tm}</time>
                  <b>{dept}</b>
                  <span>{content}</span>
                </label>
              ))}
              <div className="mRow">
                <button className="mainAct" onClick={() => open(j, "consult")}>
                  查看会诊回执 <ArrowRight />
                </button>
              </div>
            </>
          ) : tab === "consult" ? (
            <>
              <h2>跨科回电</h2>
              {branch || (
                <>
                  <div className="reply">
                    <Radio />
                    <div>
                      <b>
                        {b.unit}　·　接通于 {fmt(t.ack!)}
                      </b>
                      <p>{b.reply}</p>
                    </div>
                  </div>
                  {late(j) && (
                    <>
                      <h3>信息科补签 · 如何处理超时标记？</h3>
                      {["补写成按时回电", "保留原始记录，注明实际回电时间"].map(
                        (o, k) => (
                          <label key={k} className="answerLine">
                            <input
                              type="radio"
                              name="late"
                              checked={t.lateCheck === k}
                              disabled={t.checked}
                              onChange={() => {
                                t.lateCheck = k;
                                save();
                              }}
                            />
                            {o}
                          </label>
                        ),
                      )}
                    </>
                  )}
                  <h3>{b.label}</h3>
                  {b.options.map((o, k) => (
                    <label key={k} className="answerLine">
                      <input
                        type="radio"
                        name="branch"
                        checked={t.reply === k}
                        disabled={t.checked}
                        onChange={() => {
                          t.reply = k;
                          t.error = "";
                          save();
                        }}
                      />
                      {o}
                    </label>
                  ))}
                  <h3>随回执提交的证据</h3>
                  {t.proof.map((k) => (
                    <p className="tagged" key={k}>
                      {d.records[k].join("　")}
                    </p>
                  ))}
                  <button onClick={() => open(j)}>
                    回看原始记录（{t.proof.length}/2）
                  </button>
                  {error}
                  <button
                    className="mainAct"
                    onClick={() => (t.checked ? open(j, "audit") : review(j))}
                  >
                    {t.checked ? "前往机制纠错" : "核验回执"} <ArrowRight />
                  </button>
                </>
              )}
            </>
          ) : !t.checked ? (
            <>
              <h2>尚未取得会诊回执</h2>
              <button onClick={() => open(j, "consult")}>
                前往会诊 <ArrowRight />
              </button>
            </>
          ) : (
            <>
              <h2>纠错工作单</h2>
              <div className="draft">原文　{d.draft}</div>
              {t.proof.map((k) => (
                <p key={k} className="tagged">
                  {d.records[k].join("　")}
                </p>
              ))}
              {d.numeric && (
                <label className="numeric">
                  {d.numeric[0]}　
                  <input
                    type="number"
                    step="any"
                    value={t.number}
                    disabled={t.done != null}
                    onChange={(e) => {
                      t.number = e.target.value;
                      t.error = "";
                      save();
                    }}
                  />
                </label>
              )}
              <h3>按因果顺序拼出三步机制</h3>
              <div className="mChain">
                {[0, 1, 2].map((k) => (
                  <button
                    key={k + "-" + t.chain[k]}
                    disabled={t.done != null || t.chain[k] == null}
                    onClick={() => {
                      t.chain.splice(k, 1);
                      t.error = "";
                      save();
                    }}
                  >
                    <b>{k + 1}</b>
                    {d.steps[t.chain[k]] ||
                      (t.chain[k] === 3 ? d.distractor : "待放入")}
                  </button>
                ))}
              </div>
              {t.done == null && (
                <>
                  <small>点击下方词条依次放入。点击已放入的词条可撤回。</small>
                  <div className="pool">
                    {t.pool.map((k) => (
                      <button
                        key={k}
                        disabled={t.chain.includes(k) || t.chain.length === 3}
                        onClick={() => {
                          t.chain.push(k);
                          t.error = "";
                          save();
                        }}
                      >
                        {d.steps[k] || d.distractor}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {error}
              {t.done != null ? (
                <p className="reply">{d.why}</p>
              ) : (
                <button className="mainAct" onClick={() => audit(j)}>
                  <Send />
                  提交修订并交班
                </button>
              )}
            </>
          )}
          <details className="mRef">
            <summary>中文药品速查　·　{d.drug}</summary>
            <p>{d.en}</p>
            <p>{d.brief}</p>
            <small>期末笔记 · {d.loc}　</small>
            <a href={d.ref} target="_blank" rel="noopener noreferrer">
              DailyMed 原文 ↗
            </a>
          </details>
          {t.done == null && (
            <>
              <button
                onClick={() => {
                  t.hint = true;
                  save();
                }}
              >
                <Lightbulb />
                带教提示
              </button>
              {t.hint && <p className="draft">{d.hint}</p>}
              <textarea
                rows={2}
                placeholder="本床交班备注，切换科室时自动保存"
                maxLength={500}
                value={t.note}
                onChange={(e) => {
                  t.note = e.target.value;
                  save();
                }}
              />
            </>
          )}
        </section>
      </div>
    );
  }

  const timely = rows.filter((t, j) => t.ack != null && !late(j)).length;
  const summary =
    "第 " +
    run.round +
    " 班　用时 " +
    fmt(elapsed) +
    "　" +
    (free ? "自由练习" : "按时回电 " + timely + "/4") +
    "　一次通过 " +
    rows.filter((t) => t.done != null && !t.errors).length +
    "/4";
  function submitAll() {
    if (rows.some((t) => !t.direction)) {
      run.comment = "请对四个观察指标分别作判断。";
      return save();
    }
    const bad = rows
      .map((t, j) =>
        t.direction !== dir[/增加|升高/.test(desk[j].outcome) ? 0 : 1]
          ? desk[j].bed
          : "",
      )
      .filter(Boolean);
    if (bad.length) {
      run.finalErrors++;
      run.comment =
        "请重看 " +
        bad.join("、") +
        " 床。区分活性成分、前药和吸收过程，注意题目具体问的是哪个量。";
      rows.forEach((t, j) => {
        if (bad.includes(desk[j].bed)) {
          t.corrected = true;
          mark(db, "case" + (j + 8), false);
        }
      });
      return save();
    }
    run.complete = true;
    run.comment = "";
    log("交班簿封存 · 王主任签收");
    rows.forEach((t, j) => {
      if (t.corrected) mark(db, "case" + (j + 8), true);
    });
    nav("/report");
  }
  function reportText() {
    return [
      "明德医院 · 零点交接 · 教学模拟（待医学审核）",
      summary,
      "查房修订 " + run.finalErrors + " 次",
      ...desk.map((d, j) => {
        const t = rows[j];
        return [
          "\n" + d.bed + " 床　" + d.title,
          "回电 " +
            fmt(t.ack!) +
            "　" +
            d.consult[t.branch!].unit +
            "　交班 " +
            fmt(t.done!),
          ...t.proof.map((k) => d.records[k].join("　")),
          d.steps.join(" → "),
          d.why,
          t.note ? "个人备注　" + t.note : "",
          "笔记定位　" + d.loc,
          d.ref,
        ].join("\n");
      }),
      "\n事件记录",
      ...run.log
        .slice()
        .reverse()
        .map(([sec, event]) => fmt(sec) + "　" + event),
    ].join("\n");
  }
  function finish() {
    if (count !== 4)
      return (
        <section>
          <h2>还有 {4 - count} 份记录未归档</h2>
          <button onClick={() => nav("")}>返回调度台</button>
        </section>
      );
    return (
      <div className="mSheet">
        <section>
          <h2>
            {run.complete ? "联合值班 · 交班回顾" : "王主任查房 · 四床对照"}
          </h2>
          {!run.complete ? (
            <>
              <p>
                “你们写了好几次抑制。我只问一句，最后变多或变少的，究竟是什么？”
              </p>
              <p>
                对照每张纠错单，选择与未发生该相互作用时相比的变化方向。不同床位可以选择相同方向。
              </p>
              {desk.map((d, j) => (
                <div className="mCompare" key={j}>
                  <button onClick={() => open(j, "audit")}>
                    {d.bed} 床 <FileText />
                  </button>
                  <b>{d.cross}</b>
                  <select
                    aria-label={d.bed + "床判断"}
                    value={rows[j].direction || ""}
                    onChange={(e) => {
                      rows[j].direction = e.target.value;
                      run.comment = "";
                      save();
                    }}
                  >
                    <option value="">选择方向</option>
                    {dir.map((q) => (
                      <option key={q}>{q}</option>
                    ))}
                  </select>
                </div>
              ))}
              {run.comment && <div className="mError">{run.comment}</div>}
              <button className="mainAct" onClick={submitAll}>
                <ShieldCheck />
                签署整班交班单
              </button>
            </>
          ) : (
            <>
              <p className="reply">{summary}</p>
              <p>
                王主任　“你们终于把每句话的主语补齐了。小周，把写着‘酶抑制等于浓度升高’的便利贴拿下来吧。”
              </p>
              <p>
                查房修订 {run.finalErrors} 次　·　使用提示{" "}
                {rows.filter((t) => t.hint).length} 床　·　
                {free
                  ? "本班未限时"
                  : elapsed <= run.duration
                    ? "按时完成整班"
                    : "延时完成，已保留所有记录"}
              </p>
              {run.last && <small>上一班　{run.last}</small>}
              {desk.map((d, j) => (
                <details
                  className="mRef"
                  key={j}
                  open={!!(rows[j].errors || rows[j].corrected)}
                >
                  <summary>
                    {d.bed} 床　{d.tag}　
                    {rows[j].errors || rows[j].corrected
                      ? "建议复习"
                      : "一次通过"}
                  </summary>
                  <p>{d.steps.join(" → ")}</p>
                  <p>{d.why}</p>
                  <p>{rows[j].note}</p>
                  <small>{d.loc}</small>
                </details>
              ))}
              <div className="mRow">
                <button
                  className="mainAct"
                  onClick={() =>
                    download(
                      reportText(),
                      "明德医院-零点交接-第" + run.round + "班.txt",
                    )
                  }
                >
                  <Download />
                  导出交班单
                </button>
                <button onClick={() => go("/learning")}>
                  <BookOpen />
                  学习档案
                </button>
                <button
                  onClick={() =>
                    pop(
                      "再值一班",
                      <>
                        <p>
                          保留累计学习档案和上一班摘要，当前班的详细记录会被替换。需要详细记录时请先导出交班单。
                        </p>
                        <button onClick={close}>取消</button>
                        <button
                          className="primary"
                          onClick={() => {
                            db.midnight = fresh(run.round + 1, summary);
                            nav("");
                          }}
                        >
                          开始下一班
                        </button>
                      </>,
                    )
                  }
                >
                  <RotateCcw />
                  再值一班
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    );
  }
  function urgency(j: number) {
    if (!run.start || free || rows[j].ack != null) return "";
    return late(j) ? "over" : limit(j) - elapsed <= 45 ? "soon" : "";
  }
  function board() {
    return (
      <div className="mSheet">
        <div className="wardCover">
          <div>
            <small>明德医院　/　跨科药学会诊</small>
            <h1>零点交接</h1>
            <p>
              四个科室，四份待核药历。
              <br />
              先决定给谁回电，再查清记录为何矛盾。
            </p>
          </div>
          <WardArt run={run} onPick={(j) => (run.start ? open(j) : start(j))} />
        </div>
        {!run.start ? (
          <div className="briefing">
            <h3>00:00　总值班室 · 王主任</h3>
            <p>
              “信息科合并了两套药历。四条审核意见都过于武断，天亮前，替我把依据找回来。”
            </p>
            <div className="mRow">
              <select
                aria-label="联班节奏"
                value={run.duration}
                onChange={(e) => {
                  run.duration = Number(e.target.value);
                  save();
                }}
              >
                <option value={720}>标准 · 12 分钟</option>
                <option value={420}>冲刺 · 7 分钟</option>
                <option value={0}>自由 · 不限时</option>
              </select>
              <button className="mainAct" onClick={() => start()}>
                接班并启动调度 <ArrowRight />
              </button>
            </div>
          </div>
        ) : (
          <div className="briefing">
            <h3>
              已回电 {rows.filter((x) => x.ack != null).length} / 4　　已交班{" "}
              {count} / 4
            </h3>
            <button
              className="mainAct"
              onClick={() =>
                next != null
                  ? open(next)
                  : nav(run.complete ? "/report" : "/rounds")
              }
            >
              {next == null
                ? run.complete
                  ? "查看复盘"
                  : "主任查房"
                : "前往 " + desk[next].bed + " 床"}
              <ArrowRight />
            </button>
          </div>
        )}
        <section>
          <h3>
            联班清单　
            <small>
              {run.start ? "按签收状态和回电时限排列" : "点床位可直接接班"}
            </small>
          </h3>
          {run.start && !free && (
            <div className="callSchedule">
              <div className="scheduleText">
                <span>回电时限</span>
                <span>已用 {fmt(elapsed)}</span>
              </div>
              <div className="ruler">
                <div
                  className="played"
                  style={{
                    width:
                      Math.min(100, (elapsed / (limit(2) + 18)) * 100) + "%",
                  }}
                />
                {desk.map((d, j) => (
                  <button
                    key={j}
                    style={{ left: (limit(j) / (limit(2) + 18)) * 100 + "%" }}
                    title={d.dept + " · " + state(j)}
                    className={rows[j].ack != null ? "called" : urgency(j)}
                    onClick={() => open(j)}
                  >
                    <span>{d.bed} 床</span>
                    <i />
                    <small>{fmt(limit(j))}</small>
                  </button>
                ))}
              </div>
            </div>
          )}
          {priority().map((j) => (
            <button
              className={"ticket " + urgency(j)}
              key={j}
              onClick={() => (run.start ? open(j) : start(j))}
            >
              <b>{desk[j].bed}</b>
              <span>
                <strong>{desk[j].title}</strong>
                <small>
                  {desk[j].dept}　·　{desk[j].request}
                </small>
              </span>
              <em>{!run.start && !free ? fmt(limit(j)) : state(j)}</em>
              <ChevronRight />
            </button>
          ))}
        </section>
      </div>
    );
  }
  return (
    <div className="mid">
      <header>
        <button onClick={() => go("/workstation")}>
          <ArrowLeft />
          医生工作站
        </button>
        <i />
        <Hospital />
        <strong>明德医院</strong>
        <b>零点交接</b>
        <span className="badge">教学模拟</span>
        <div className="grow" />
        <button onClick={toggleTheme}>
          {db.night ? <Sun /> : <Moon />}配色
        </button>
        <button
          onClick={() =>
            pop(
              "联班说明",
              <>
                <p>
                  四床同时计时。先点床位，选择一个科室回电，核对回执后再进行机制纠错。其他科室无需等待，可随时切换。
                </p>
                <p>
                  标准班 12 分钟，冲刺班 7
                  分钟。超时可继续，迟回电需补签。自由班不催办。时间仅用于教学游戏，与临床处理优先级无关。
                </p>
                <p>
                  数字 1–4 切换 09–12 床，P 暂停，Esc
                  回调度台。切到后台或返回经典工作站自动停表。
                </p>
                <p>
                  按题目完成四床交班，进行主任查房，导出复盘。所有病例均为虚构，资料待医学审核。
                </p>
              </>,
            )
          }
        >
          值班说明
        </button>
      </header>
      <div className="mBar">
        <button
          className={idx < 0 && !now[2] ? "focus" : ""}
          onClick={() => nav("")}
        >
          <Radio />
          调度台
        </button>
        <button onClick={() => nav(run.complete ? "/report" : "/rounds")}>
          <ClipboardCheck />
          {run.complete ? "整班复盘" : "主任查房"}　{count}/4
        </button>
        <button onClick={() => nav("/events")}>
          <MessagesSquare />
          事件簿
        </button>
        <div className="grow" />
        <div
          className={
            "mClock " + (!free && remain <= 60 && !run.complete ? "over" : "")
          }
        >
          <Clock />
          {run.complete || free
            ? "用时"
            : remain < 0
              ? "延时"
              : "交班倒计时"}{" "}
          <b>{fmt(free || run.complete ? elapsed : Math.abs(remain))}</b>
          {run.start && !run.complete && (
            <button
              onClick={() => {
                run.pause = !run.pause;
                save();
              }}
            >
              {run.pause ? <Play /> : <Pause />}
              {run.pause ? "继续" : "暂停"}
            </button>
          )}
        </div>
      </div>
      <div className="mLayout">
        <div className="mLeft">
          <h3>
            呼叫队列　<small>{run.start ? "按时限排序" : "待接班"}</small>
          </h3>
          {priority().map((j) => (
            <button
              key={j}
              className={"callTile " + (idx === j ? "focus " : "") + urgency(j)}
              onClick={() => (run.start ? open(j) : start(j))}
            >
              <strong>{desk[j].bed}</strong>
              <span>
                {desk[j].dept}
                <small>
                  {desk[j].name}　{desk[j].age}
                </small>
              </span>
              <em>
                {rows[j].done != null ? (
                  <CheckCircle2 />
                ) : rows[j].ack != null ? (
                  <FileText />
                ) : (
                  <PhoneCall />
                )}
                {state(j)}
              </em>
            </button>
          ))}
          <div className="mAsideText">
            <b>回电规则</b>
            <p>
              签收后可先回拨下一床。四床共享时间，回电超时需要补签，仍可继续。
            </p>
            <p>模拟时限与临床优先级无关。</p>
            <div className="shortKey">
              <kbd>1</kbd> 至 <kbd>4</kbd> 切换床位
              <br />
              <kbd>P</kbd> 暂停　<kbd>Esc</kbd> 调度台
            </div>
          </div>
        </div>
        <div className="mBody" key={path}>
          {now[2] === "events" ? (
            <div className="mSheet">
              <section>
                <h2>事件簿</h2>
                {!run.log.length && (
                  <p>接班后将在这里记录回电、核验和交班时间。</p>
                )}
                {run.log.map(([time, event], j) => (
                  <p className="tagged" key={j}>
                    {fmt(time)}　{event}
                  </p>
                ))}
              </section>
            </div>
          ) : now[2] === "rounds" || now[2] === "report" ? (
            finish()
          ) : idx >= 0 && run.start ? (
            inspect(idx)
          ) : (
            board()
          )}
        </div>
        <div className="mRight">
          <h3>
            <Radio />
            值班频道
          </h3>
          <Relay
            state={
              run.start &&
              !run.pause &&
              !run.complete &&
              rows.some((t) => t.ack == null)
                ? "broadcast"
                : ""
            }
          />
          <div className="mAsideText">
            <b>
              {run.complete
                ? "王主任 · 已签收"
                : count === 4
                  ? "王主任 · 查房"
                  : next != null
                    ? desk[next].dept + " · " + desk[next].bed + " 床"
                    : ""}
            </b>
            <p>
              {run.complete
                ? "本班复核完成，交班单可下载。"
                : count === 4
                  ? "请把四份记录放到一起，比较作用方向。"
                  : next != null
                    ? rows[next].ack == null
                      ? desk[next].request
                      : rows[next].checked
                        ? "回执已核实，请还原作用机制。"
                        : "请核实回电内容，配对两份证据。"
                    : ""}
            </p>
            {run.start && (
              <button
                onClick={() =>
                  next != null
                    ? open(next, rows[next].checked ? "audit" : "file")
                    : nav("/rounds")
                }
              >
                前往处理 <ChevronRight />
              </button>
            )}
          </div>
          <h3>
            <Clock />
            最近记录
          </h3>
          {!run.log.length && (
            <div className="mAsideText">
              小周同学　“今晚的四份药历里，有两位老师都写了‘抑制’，结论却是反的。”
            </div>
          )}
          {run.log.slice(0, 6).map(([time, event], k) => (
            <div key={k} className="mEvent">
              <time>{fmt(time)}</time>
              {event}
            </div>
          ))}
        </div>
      </div>
      <div className="mFoot">
        <span>{failed ? "保存失败，请检查空间" : "本机存档 · 自动保存"}</span>
        <span>明德医院　v2.0　/　虚构病例 · 待医学审核 · 禁止用于诊疗</span>
      </div>
      {run.pause && run.start && !run.complete && (
        <div className="pauseCover">
          <div>
            <Pause />
            <h2>联班已暂停</h2>
            <p>回电与交班计时均已暂停。</p>
            <button
              className="mainAct"
              onClick={() => {
                run.pause = false;
                save();
              }}
            >
              继续值班
            </button>
            <button onClick={() => go("/workstation")}>返回工作站</button>
          </div>
        </div>
      )}
    </div>
  );
}
