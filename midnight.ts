export type FileSheet = {
  bed: string;
  name: string;
  age: string;
  dept: string;
  title: string;
  tag: string;
  due: number;
  request: string;
  draft: string;
  story: string;
  records: string[][];
  proof: number[];
  consult: {
    unit: string;
    reply: string;
    label: string;
    options: string[];
    answer: number;
    why: string;
  }[];
  drug: string;
  en: string;
  brief: string;
  loc: string;
  ref: string;
  numeric?: [string, string, string];
  steps: string[];
  distractor: string;
  hint: string;
  why: string;
  cross: string;
  outcome: string;
  question: string;
  alternatives: string[];
  answer: number;
};
export const desk: FileSheet[] = [
  {
    bed: "09",
    name: "冯海林",
    age: "男 · 58 岁",
    dept: "呼吸内科",
    title: "两个相同的剂量",
    tag: "酶抑制与暴露",
    due: 45,
    request: "药师要在晨会前核对两次茶碱浓度。请先签收送检单。",
    draft: "茶碱剂量未变，浓度变化可直接忽略。",
    story:
      "一周内两次检测。近日新加抗菌药，患者自述恶心。临床团队已接手评估，现请复核记录中的相互作用判断。",
    records: [
      ["周一 07:00", "检验科", "茶碱 10 mg/L，下一次给药前留样。"],
      ["周二 16:00", "药房", "阿莫西林备选单，已取消，未发药。"],
      ["周五 07:00", "检验科", "茶碱 16 mg/L，下一次给药前留样。"],
      ["周五 07:30", "护理站", "体温 36.7 ℃，晨间记录。"],
    ],
    proof: [0, 2],
    consult: [
      {
        unit: "药房发药台",
        reply:
          "周二起新增环丙沙星，药房发药与病区执行记录一致。备选的阿莫西林没有执行。",
        label: "哪种新增药应进入相互作用核对？",
        options: ["阿莫西林", "环丙沙星"],
        answer: 1,
        why: "药名出现在撤销单上不能证明实际使用。",
      },
      {
        unit: "病区护士站",
        reply:
          "两次都是晨间下一次给药前采样，茶碱方案未变。周二新增环丙沙星，已执行。",
        label: "哪条信息支持比较两次结果？",
        options: ["相对给药的采样时点一致", "两份报告打印在同一张纸上"],
        answer: 0,
        why: "采样与给药的时间关系比打印时间更重要。",
      },
    ],
    drug: "茶碱 · 环丙沙星",
    en: "Theophylline / Ciprofloxacin",
    brief:
      "茶碱的清除涉及 CYP1A2。环丙沙星可抑制 CYP1A2，合用时茶碱的暴露可能升高。",
    loc: "呼吸系统用药与相互作用 · 段 1303、3155、3157",
    ref: "https://www.dailymed.nlm.nih.gov/dailymed/getFile.cfm?setid=351b41db-622f-a1eb-e063-6294a90a5667&type=pdf#page=22",
    numeric: ["周五较周一升高（%）", "60", "相对升幅以周一为分母。"],
    steps: ["CYP1A2 受抑", "茶碱代谢减慢", "茶碱暴露可能升高"],
    distractor: "茶碱吸收被螯合阻断",
    hint: "先选同一项目两次可比的结果。底物清除变慢时，即使输入相同，体内也可能剩得更多。",
    why: "两次采样条件可比，浓度相对升高 60%。环丙沙星抑制 CYP1A2 是需要核实的解释。不能凭两个数值或单一症状确诊中毒。",
    cross: "茶碱 · 全身暴露",
    outcome: "可能升高",
    question: "同一茶碱方案下新增环丙沙星，哪一项值得复核？",
    alternatives: [
      "茶碱暴露可能因代谢减慢而增加",
      "茶碱必须先经 CYP1A2 活化",
      "剂量不变就不可能出现相互作用",
    ],
    answer: 0,
  },
  {
    bed: "10",
    name: "程予宁",
    age: "女 · 61 岁",
    dept: "心内科",
    title: "隔开十二小时",
    tag: "前药活化",
    due: 105,
    request: "心内科送来一张写着“错开即可”的药历，请核对两条执行时间。",
    draft: "两药错开十二小时，已完全排除相互作用。",
    story:
      "抗血小板药与胃药分别出现在两张执行单上。实习生在药历末尾写了“时间不重叠”。陈药师想知道，这句话能否支持结论。",
    records: [
      ["07:30", "药房", "泮托拉唑，拟用，未执行。"],
      ["08:00", "执行单 A", "氯吡格雷，已执行。"],
      ["11:00", "检验科", "血钠 139 mmol/L。"],
      ["20:00", "执行单 B", "奥美拉唑，已执行。"],
    ],
    proof: [1, 3],
    consult: [
      {
        unit: "药师资料室",
        reply:
          "药品资料注明，氯吡格雷需要转化为活性代谢物。奥美拉唑影响其中的 CYP2C19 途径。",
        label: "本例应关注哪个成分？",
        options: ["活性代谢物", "片剂辅料"],
        answer: 0,
        why: "前药的关键在活化过程。",
      },
      {
        unit: "临床药学组",
        reply:
          "调回的研究摘要显示，两药相隔 12 小时仍可观察到抗血小板作用减弱。没有本人的血小板功能测定结果。",
        label: "可以写入的判断是？",
        options: ["本人已发生治疗失败", "仍需保留相互作用警示"],
        answer: 1,
        why: "资料中的风险与个体已经发生的结局需要分开。",
      },
    ],
    drug: "氯吡格雷 · 奥美拉唑",
    en: "Clopidogrel / Omeprazole",
    brief:
      "氯吡格雷是前药。奥美拉唑抑制 CYP2C19，可减少活性代谢物生成。说明书记载，间隔 12 小时也可观察到抗血小板作用减弱。",
    loc: "抗血小板药、抑酸药 · 段 1254、1337",
    ref: "https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=669f0bc6-f173-484d-8efe-c006683b25d1",
    numeric: [
      "两次实际给药相隔（小时）",
      "12",
      "对照两张已执行的记录，排除拟用药。",
    ],
    steps: ["CYP2C19 受抑", "活性代谢物生成减少", "抗血小板作用可能减弱"],
    distractor: "前药活化加快",
    hint: "只比较已执行的两种药。先想清楚，哪一步才能产生具有活性的成分？",
    why: "08:00 到 20:00 相隔 12 小时。奥美拉唑仍可能影响氯吡格雷活化，不能据时差删除警示，也不能认定个体已经发生治疗失败。",
    cross: "氯吡格雷 · 活性代谢物生成",
    outcome: "可能减少",
    question: "氯吡格雷与奥美拉唑相隔 12 小时，能否据此排除相互作用？",
    alternatives: [
      "可以，作用完全取决于胃内同时接触",
      "可以，前药无需代谢",
      "不能，前药活化仍可能受影响",
    ],
    answer: 2,
  },
  {
    bed: "11",
    name: "梁松",
    age: "男 · 69 岁",
    dept: "神经内科",
    title: "被划掉的成分",
    tag: "外周脱羧与入脑",
    due: 180,
    request: "复方制剂拆成了两个条目。信息科请你复核“重复成分”标记。",
    draft: "两种成分都在脑内生成多巴胺，属于重复记录。",
    story:
      "患者的复方制剂在系统迁移后拆成两行。旧药盒已经回收，电子病历只留下一张标签照片和两段录入日志。查明两种成分各自的作用。",
    records: [
      ["21:10", "标签正面", "复方制剂，成分之一为左旋多巴。"],
      ["21:11", "标签背面", "同一包装的第二成分为卡比多巴。"],
      ["21:12", "信息科", "旧药名字体由宋体改为黑体。"],
      ["21:20", "备选目录", "单方多巴胺条目，未关联该患者。"],
    ],
    proof: [0, 1],
    consult: [
      {
        unit: "制剂室",
        reply:
          "包装核验完成。卡比多巴在常规使用时不易通过血脑屏障，主要作用部位在外周。",
        label: "哪部分作用会直接受卡比多巴影响？",
        options: ["脑内多巴胺受体激动", "左旋多巴在外周的脱羧"],
        answer: 1,
        why: "先按能否通过血脑屏障区分作用部位。",
      },
      {
        unit: "神经科带教组",
        reply:
          "左旋多巴可进入中枢，随后转化为多巴胺。卡比多巴主要减少外周转化。",
        label: "哪种成分是进入中枢的前体？",
        options: ["左旋多巴", "卡比多巴"],
        answer: 0,
        why: "抑制外周转化的是辅助成分，进入中枢的前体是左旋多巴。",
      },
    ],
    drug: "左旋多巴 · 卡比多巴",
    en: "Levodopa / Carbidopa",
    brief:
      "卡比多巴抑制外周芳香族 L-氨基酸脱羧酶，减少左旋多巴在外周转化，使更多左旋多巴有机会进入中枢。",
    loc: "抗帕金森病药 · 段 833–837、893",
    ref: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?audience=professional&setid=5682a705-de0e-6b70-e063-6394a90aadfb",
    steps: ["外周脱羧酶受抑", "外周转化减少", "可入脑的左旋多巴增多"],
    distractor: "卡比多巴直接激动中枢受体",
    hint: "取同一个药盒的正反两面。按外周、血脑屏障、中枢三个位置追踪左旋多巴。",
    why: "两个条目是同一复方的不同成分。卡比多巴主要抑制外周脱羧，保留更多左旋多巴进入中枢，不应把两者标为相同机制。",
    cross: "左旋多巴 · 可供入脑的量",
    outcome: "可能增加",
    question: "卡比多巴为何能使更多左旋多巴有机会进入中枢？",
    alternatives: ["增加外周转化", "抑制外周脱羧", "在脑内直接补充多巴胺"],
    answer: 1,
  },
  {
    bed: "12",
    name: "郑文",
    age: "女 · 32 岁",
    dept: "感染科",
    title: "同一格药盒",
    tag: "金属离子与口服吸收",
    due: 135,
    request: "随访记录显示一格药盒装了两种药。请向病区查证实际服用方式。",
    draft: "两种药均已服下，可认定口服吸收不受影响。",
    story:
      "患者带来一周分装药盒。抗菌药与补充剂被分在同一格。药房清单还残留两条过期记录，需要排除。",
    records: [
      ["周一", "旧处方", "钙剂，已撤销，未使用。"],
      ["周二 08:00", "随访单", "口服多西环素，患者确认。"],
      ["周二 08:00", "自带药", "硫酸亚铁，与晨药同时服用。"],
      ["周二 12:00", "旧目录", "外用软膏，已停用。"],
    ],
    proof: [1, 2],
    consult: [
      {
        unit: "随访护士",
        reply:
          "患者逐一确认药盒内容，蓝色标签为口服铁剂，旧钙片未服。两种晨药一起吞服。",
        label: "实际重叠的是哪种补充剂？",
        options: ["硫酸亚铁", "已撤销的钙剂"],
        answer: 0,
        why: "要依据实际服用情况判断，不能纳入已撤销处方。",
      },
      {
        unit: "药学门诊",
        reply:
          "此处关注胃肠道中铁离子和口服多西环素形成复合物的可能。没有检测该患者的血药浓度。",
        label: "现有材料首先支持核查哪一步？",
        options: ["肾脏排泄", "胃肠道吸收"],
        answer: 1,
        why: "两种成分首先在胃肠道相遇。",
      },
    ],
    drug: "多西环素 · 铁剂",
    en: "Doxycycline / Ferrous sulfate",
    brief:
      "四环素类可与铁等金属离子形成不易吸收的复合物。含铁制剂可降低口服多西环素的吸收。",
    loc: "四环素类 · 段 3050、3400",
    ref: "https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=c36798a1-b865-4e94-9905-5af024a9e250",
    steps: ["胃肠道内接触铁离子", "形成难吸收的复合物", "口服吸收可能减少"],
    distractor: "肝药酶诱导加速清除",
    hint: "关注实际吞服时间。先判断相互作用是在进入血液前还是之后发生。",
    why: "多西环素与铁剂实际同服，可能发生螯合而降低吸收。服药完成不代表吸收完全，仅据记录也不能证明治疗失败。",
    cross: "多西环素 · 口服吸收",
    outcome: "可能降低",
    question: "多西环素和铁剂同时口服，首先要考虑哪种相互作用？",
    alternatives: ["受体竞争", "肝酶诱导", "胃肠道螯合"],
    answer: 2,
  },
];
export const chapter2 = "零点交接 · 联合值班";
export const followUps = desk.map((d) => ({
  id: "@SHIFT" + d.bed,
  chapter: chapter2,
  tags: [d.tag],
  zh: d.drug,
  en: d.en,
  difficulty: 4,
  type: "A2",
  stem: d.question,
  options: d.alternatives,
  answer: [d.answer],
  explanation: d.why,
  source: "Pharmacology_Final_Print.docx",
  location: d.loc,
  status: "待审核",
  caseId: d.bed,
  origin: "资料改编题",
}));
