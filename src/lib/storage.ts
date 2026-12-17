import type { AiSummary, DocRecord, User } from "../types";

const DOC_KEY = "doc-ledger:documents:v1";
const USER_KEY = "doc-ledger:current-user:v1";

export const DEMO_USERS: User[] = [
  { id: "u-1001", name: "林晓薇", role: "产品经理", department: "产品部" },
  { id: "u-1002", name: "陈立恒", role: "技术负责人", department: "研发部" },
  { id: "u-1003", name: "赵可欣", role: "法务专员", department: "法务合规部" },
];

function nowISO() {
  return new Date().toISOString();
}

function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(10, 24, 0, 0);
  return d.toISOString();
}

function makeSummary(core: string, conclusion: string, risks: string, by: string): AiSummary {
  return { core, conclusion, risks, generatedAt: daysAgo(1), generatedBy: by };
}

export function createSeedRecords(): DocRecord[] {
  return [
    {
      id: "doc-2026-0001",
      name: "文档台账产品需求说明书 V2.1",
      fileUrl: "https://docs.example.com/product/prd-doc-ledger-v2.1",
      type: "需求文档",
      status: "已发布",
      owner: "林晓薇",
      creatorId: "u-1001",
      creatorName: "林晓薇",
      description:
        "本需求说明书定义了文档台账管理应用第二期的功能范围，包括文档全生命周期管理、权限分级、AI 摘要能力接入三大部分。文档明确了列表页与详情页的字段定义、搜索与筛选的交互规则，以及仅创建人或责任人可编辑的权限模型。二期将优先交付 PC 与移动端自适应页面，并预留与企业云文档系统的双向同步接口。",
      tags: ["台账", "二期", "权限模型"],
      aiSummary: makeSummary(
        "文档说明二期功能范围，覆盖文档全生命周期管理、权限分级与 AI 摘要接入三部分，并给出列表页、详情页的字段与交互定义。",
        "建议按「先权限、后 AI」的顺序排期，二期先交付响应式页面与企业云文档同步接口。",
        "同步接口依赖外部系统联调，若对端排期延后会影响二期上线时间；权限模型需在灰度阶段重点验证越权编辑场景。",
        "林晓薇",
      ),
      createdAt: daysAgo(26),
      updatedAt: daysAgo(1),
    },
    {
      id: "doc-2026-0002",
      name: "文档台账数据模型与接口设计",
      fileUrl: "https://docs.example.com/tech/design-data-model",
      type: "设计文档",
      status: "评审中",
      owner: "陈立恒",
      creatorId: "u-1002",
      creatorName: "陈立恒",
      description:
        "本文档描述文档台账的核心数据模型，包含文档主表字段、状态流转规则与摘要结果的存储结构。接口部分定义了列表查询、详情查询、新增与更新四组 REST 接口，并约定分页与筛选参数。评审重点关注状态机边界与摘要重复生成的幂等性。",
      tags: ["数据模型", "接口设计", "状态机"],
      aiSummary: null,
      createdAt: daysAgo(18),
      updatedAt: daysAgo(2),
    },
    {
      id: "doc-2026-0003",
      name: "企业文档管理平台服务采购合同",
      fileUrl: "https://docs.example.com/legal/contract-2026-031",
      type: "合同协议",
      status: "评审中",
      owner: "赵可欣",
      creatorId: "u-1003",
      creatorName: "赵可欣",
      description:
        "本合同约定企业文档管理平台的年度服务采购事项，包含服务范围、服务等级协议、数据安全与保密条款、费用结算方式及违约责任。合同期为 2026 年 1 月 1 日至 2026 年 12 月 31 日，数据存储地要求在中国境内。",
      tags: ["采购合同", "数据安全", "SLA"],
      aiSummary: makeSummary(
        "合同覆盖平台年度服务采购，明确服务范围、SLA、数据安全与保密、结算方式及违约责任，合同期为 2026 全年。",
        "服务等级与数据存储地要求明确，可作为验收依据；建议在签署前确认续约与调价条款。",
        "违约金上限与不可抗力条款表述较宽，需关注数据出境限制与到期自动续约的触发条件。",
        "赵可欣",
      ),
      createdAt: daysAgo(40),
      updatedAt: daysAgo(3),
    },
    {
      id: "doc-2026-0004",
      name: "2026 年 Q1 产品评审会会议纪要",
      fileUrl: "https://docs.example.com/meeting/2026-q1-review",
      type: "会议纪要",
      status: "已归档",
      owner: "林晓薇",
      creatorId: "u-1001",
      creatorName: "林晓薇",
      description:
        "会议围绕 Q1 产品目标达成情况展开，确认文档台账一期的交付范围与验收标准，明确由产品部牵头完成字段口径统一。会上同步了移动端适配的排期，并敲定 AI 摘要采用结构化三段式输出。",
      tags: ["会议纪要", "Q1", "验收"],
      aiSummary: makeSummary(
        "会议确认文档台账一期交付范围与验收标准，明确字段口径由产品部统一，并敲定 AI 摘要采用三段式输出。",
        "一期范围与验收标准已达成一致，可按现有排期推进开发与测试。",
        "移动端适配排期较紧，存在与测试窗口重叠的风险，需提前锁定联调资源。",
        "林晓薇",
      ),
      createdAt: daysAgo(60),
      updatedAt: daysAgo(9),
    },
    {
      id: "doc-2026-0005",
      name: "文档台账功能测试报告",
      fileUrl: "https://docs.example.com/qa/test-report-ledger",
      type: "测试报告",
      status: "草稿",
      owner: "陈立恒",
      creatorId: "u-1002",
      creatorName: "陈立恒",
      description:
        "本次测试覆盖文档新增、编辑、搜索、筛选与详情展示五条主流程，共执行用例 86 条，通过 79 条，遗留缺陷 7 个，其中阻塞级 1 个。权限相关用例覆盖了非责任人编辑拦截与越权访问两个场景。",
      tags: ["测试", "缺陷", "权限"],
      aiSummary: null,
      createdAt: daysAgo(7),
      updatedAt: daysAgo(4),
    },
    {
      id: "doc-2026-0006",
      name: "文档资产运营推广方案",
      fileUrl: "https://docs.example.com/operation/doc-asset-plan",
      type: "运营方案",
      status: "已发布",
      owner: "林晓薇",
      creatorId: "u-1003",
      creatorName: "赵可欣",
      description:
        "本方案针对文档台账在企业内部的推广制定三阶段计划：第一阶段完成核心部门试点，第二阶段扩展至全公司并配套培训，第三阶段沉淀运营指标看板。方案同时定义了活跃文档数、摘要生成率两项核心指标。",
      tags: ["运营", "推广", "指标"],
      aiSummary: null,
      createdAt: daysAgo(32),
      updatedAt: daysAgo(12),
    },
  ];
}

export function loadRecords(): DocRecord[] {
  try {
    const raw = localStorage.getItem(DOC_KEY);
    if (!raw) {
      const seed = createSeedRecords();
      localStorage.setItem(DOC_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as DocRecord[];
    if (!Array.isArray(parsed)) return createSeedRecords();
    return parsed;
  } catch {
    return createSeedRecords();
  }
}

export function saveRecords(records: DocRecord[]): void {
  localStorage.setItem(DOC_KEY, JSON.stringify(records));
}

export function loadCurrentUser(): User {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as User;
      const found = DEMO_USERS.find((u) => u.id === parsed.id);
      if (found) return found;
    }
  } catch {
    /* ignore */
  }
  return DEMO_USERS[0];
}

export function saveCurrentUser(user: User): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function newRecordId(): string {
  const seq = Math.floor(Math.random() * 9000) + 1000;
  return `doc-${new Date().getFullYear()}-${seq}`;
}

export { nowISO };
