import { cases, chapters } from "./data";
export const key = "mingde.shift.v1";
export function blank() {
  return {
    id: 0,
    name: "林同学",
    role: "实习医师",
    records: {},
    stats: {},
    bank: [],
    read: [],
    logged: true,
  };
}
export function read() {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || blank();
  } catch {
    return blank();
  }
}
export function record(db: any, i: number) {
  return (db.records[i] ??= { labs: [], values: {}, hints: 0, tries: 0 });
}
export function unlocked(db: any, i: number) {
  return (
    i === 0 ||
    cases[i]?.bed === "06" ||
    !!db.records[i - 1]?.done ||
    !!db.lastShift?.[i - 1]?.done
  );
}
export function mark(db: any, id: string, ok: boolean, hint = 0) {
  let t = (db.stats[id] ??= { first: ok, errors: 0, streak: 0, hints: 0 });
  t.hints += hint;
  t.last = Date.now();
  t.wrong = !ok;
  if (ok) t.streak++;
  else {
    t.errors++;
    t.streak = 0;
  }
  t.due =
    t.last +
    (ok
      ? Math.max(
          0.25,
          Math.min(30, 2 ** (t.streak - 1)) / (1 + t.errors + t.hints),
        )
      : 0) *
      86400000;
}
export function score(t: any) {
  return !t
    ? 0
    : Math.max(
        0,
        Math.min(
          100,
          (t.first ? 45 : 20) +
            t.streak * 22 -
            t.errors * 9 -
            t.hints * 6 -
            Math.floor((Date.now() - t.last) / 86400000) * 3,
        ),
      );
}
export function questions() {
  return cases.map((c, i) => {
    let [type, stem, options, answer, explanation] = c.question;
    return {
      id: "MD" + c.bed,
      chapter: chapters[c.chapter],
      tags: "tags" in c ? c.tags : [c.tag],
      zh: c.drug,
      en: c.en,
      difficulty: c.chapter === 7 ? (i === 7 ? 5 : 4) : i < 2 ? 1 : 2,
      type,
      stem,
      options,
      answer,
      explanation,
      source: c.src,
      location: c.loc,
      status: "待审核",
      caseId: c.bed,
      origin: c.chapter === 7 ? "资料改编题" : "原创补充练习",
    };
  });
}
