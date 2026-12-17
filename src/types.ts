/** 文档类型枚举 */
export const DOC_TYPES = [
  "需求文档",
  "设计文档",
  "合同协议",
  "会议纪要",
  "测试报告",
  "运营方案",
] as const;

export type DocType = (typeof DOC_TYPES)[number];

/** 文档状态枚举 */
export const DOC_STATUSES = ["草稿", "评审中", "已发布", "已归档"] as const;

export type DocStatus = (typeof DOC_STATUSES)[number];

/** AI 摘要结构：核心内容 / 主要结论 / 风险或注意事项 */
export interface AiSummary {
  core: string;
  conclusion: string;
  risks: string;
  generatedAt: string;
  generatedBy: string;
}

/** 文档台账记录 */
export interface DocRecord {
  id: string;
  name: string;
  fileUrl: string;
  type: DocType;
  status: DocStatus;
  owner: string;
  creatorId: string;
  creatorName: string;
  description: string;
  tags: string[];
  aiSummary: AiSummary | null;
  createdAt: string;
  updatedAt: string;
}

/** 演示用登录用户 */
export interface User {
  id: string;
  name: string;
  role: string;
  department: string;
}

export type DocFormValues = Pick<
  DocRecord,
  "name" | "fileUrl" | "type" | "status" | "owner" | "description" | "tags"
>;

/** 判断当前用户是否可编辑某条记录：仅创建人或责任人可编辑 */
export function canEdit(record: DocRecord, user: User | null): boolean {
  if (!user) return false;
  return record.creatorId === user.id || record.owner === user.name;
}
