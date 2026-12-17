import type { AiSummary, DocRecord, DocStatus, DocType } from "../types";

/**
 * 本地演示版摘要生成器。
 * 生产环境应替换为服务端调用大模型 API（POST /api/ai/summary）。
 * 这里基于文档字段与正文做规则化抽取，输出「核心内容 / 主要结论 / 风险或注意事项」三段式结构。
 */

const TYPE_HINT: Record<DocType, { focus: string; risk: string }> = {
  需求文档: {
    focus: "功能范围、字段定义与验收口径",
    risk: "需求变更未同步到排期，容易造成开发与测试理解偏差",
  },
  设计文档: {
    focus: "数据模型、状态流转与接口契约",
    risk: "状态机边界与幂等性设计若不严谨，可能引发重复写入",
  },
  合同协议: {
    focus: "服务范围、结算方式与权责条款",
    risk: "违约责任与数据合规条款需法务复核，避免出现责任真空",
  },
  会议纪要: {
    focus: "达成共识、待办事项与责任人",
    risk: "待办事项缺少明确截止时间，存在遗漏跟进的隐患",
  },
  测试报告: {
    focus: "用例覆盖、通过率与遗留缺陷",
    risk: "阻塞级缺陷未关闭前不建议进入发布流程",
  },
  运营方案: {
    focus: "推广节奏、目标人群与核心指标",
    risk: "推广资源依赖跨部门配合，需提前确认人力投入",
  },
};

const STATUS_TEXT: Record<DocStatus, string> = {
  草稿: "当前仍处于草稿阶段，内容尚未定稿，相关结论仅供内部讨论",
  评审中: "当前进入评审流程，关键结论需经评审会确认后方可执行",
 已发布: "文档已发布，可作为执行与验收依据",
  已归档: "文档已归档，仅作为历史记录留存，不再更新",
};

/** 按中文标点切句 */
function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[。！？；])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function condense(sentences: string[], limit: number): string {
  const picked = sentences.slice(0, limit);
  return picked.join("");
}

function findRiskSentence(sentences: string[]): string | null {
  const keyword = /(风险|问题|缺陷|阻塞|偏差|逾期|延迟|依赖|限制|违约|隐患|不足)/;
  return sentences.find((s) => keyword.test(s)) ?? null;
}

function findConclusionSentence(sentences: string[]): string | null {
  const keyword = /(建议|确认|明确|结论|决定|一致|建议按|达成)/;
  return sentences.find((s) => keyword.test(s)) ?? null;
}

export function buildSummary(record: DocRecord, operator: string): AiSummary {
  const hint = TYPE_HINT[record.type];
  const sentences = splitSentences(record.description || "");
  const firstTwo = condense(sentences, 2) || `${record.name}，暂无正文内容可用于摘要。`;

  const core = `《${record.name}》属于${record.type}，责任人为${record.owner}，重点关注${hint.focus}。${firstTwo}`;

  const statusText = STATUS_TEXT[record.status];
  const conclusionBase = findConclusionSentence(sentences);
  const conclusion = conclusionBase
    ? `${statusText}。文档中的关键结论为：${conclusionBase}`
    : `${statusText}。综合现有内容，建议按「${record.type}」既定流程推进，并在下次更新时补充可量化的验收标准。`;

  const riskBase = findRiskSentence(sentences);
  const risks = riskBase
    ? `${riskBase.replace(/。$/, "。")}此外需关注：${hint.risk}。`
    : `暂未在正文中识别到显式风险条目，但仍需关注：${hint.risk}。`;

  return {
    core,
    conclusion,
    risks,
    generatedAt: new Date().toISOString(),
    generatedBy: operator,
  };
}

/** 模拟服务端调用耗时，返回结构化摘要 */
export async function requestAiSummary(record: DocRecord, operator: string): Promise<AiSummary> {
  await new Promise((resolve) => setTimeout(resolve, 1100));
  return buildSummary(record, operator);
}
