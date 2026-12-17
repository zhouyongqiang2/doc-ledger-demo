import { useState, type ReactNode } from "react";
import type { AiSummary, DocRecord, User } from "../types";
import { StatusBadge, TypeBadge } from "../components/Badges";
import { cx, formatDateTime, formatRelative } from "../lib/format";
import { requestAiSummary } from "../lib/aiSummary";
import { nowISO } from "../lib/storage";

interface Props {
  record: DocRecord;
  currentUser: User;
  editable: boolean;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onSummarySaved: (id: string, summary: AiSummary, updatedAt: string) => void;
  onToast: (message: string, tone?: "success" | "error" | "info") => void;
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-4 py-3 border-b border-[var(--color-ink-100)] last:border-0">
      <dt className="w-24 shrink-0 text-[13px] text-[var(--color-ink-500)]">{label}</dt>
      <dd className="min-w-0 flex-1 text-[13px] text-[var(--color-ink-900)] break-words">{children}</dd>
    </div>
  );
}

const SUMMARY_BLOCKS = [
  {
    key: "core" as const,
    title: "核心内容",
    desc: "文档讲了什么",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.9}>
        <path d="M5 4.5h10M5 8.5h10M5 12.5h6.5" strokeLinecap="round" />
      </svg>
    ),
    tone: "bg-blue-50 text-blue-600 ring-blue-100",
  },
  {
    key: "conclusion" as const,
    title: "主要结论",
    desc: "可以直接执行的判断",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.9}>
        <path d="m4.5 10.5 3.5 3.5 7.5-8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    tone: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  },
  {
    key: "risks" as const,
    title: "风险或注意事项",
    desc: "需要提前规避的点",
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.9}>
        <path d="M10 3.5 17 16H3l7-12.5Z" strokeLinejoin="round" />
        <path d="M10 8v3.4M10 13.4v.3" strokeLinecap="round" />
      </svg>
    ),
    tone: "bg-amber-50 text-amber-600 ring-amber-100",
  },
];

export default function DocDetailPage({
  record,
  currentUser,
  editable,
  onBack,
  onEdit,
  onDelete,
  onSummarySaved,
  onToast,
}: Props) {
  const [loading, setLoading] = useState(false);
  const summary = record.aiSummary;

  const handleGenerate = async () => {
    if (!editable) {
      onToast("仅创建人或责任人可以生成并保存摘要", "error");
      return;
    }
    if (loading) return;
    setLoading(true);
    try {
      const result = await requestAiSummary(record, currentUser.name);
      onSummarySaved(record.id, result, nowISO());
      onToast("AI 摘要已生成并保存到当前记录");
    } catch {
      onToast("摘要生成失败，请稍后重试", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--color-ink-500)] hover:text-[var(--color-brand-600)] transition"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M12 5 7 10l5 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        返回文档列表
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 左侧：基础信息 + AI 摘要 */}
        <div className="lg:col-span-2 space-y-4">
          <section className="rounded-xl border border-[var(--color-ink-100)] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-[var(--color-ink-100)]">
              <div className="flex flex-wrap items-center gap-2">
                <TypeBadge type={record.type} />
                <StatusBadge status={record.status} />
                {record.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-[var(--color-ink-50)] px-1.5 py-0.5 text-[11px] text-[var(--color-ink-700)] ring-1 ring-inset ring-[var(--color-ink-100)]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <h1 className="mt-3 text-lg sm:text-xl font-semibold leading-snug text-[var(--color-ink-900)]">
                {record.name}
              </h1>
              <p className="mt-1.5 text-xs text-[var(--color-ink-500)]">
                记录编号 <span className="tabular-nums">{record.id}</span> · 最近更新 {formatRelative(record.updatedAt)}
              </p>
            </div>

            <dl className="px-5 sm:px-6 py-1">
              <InfoRow label="文档类型">{record.type}</InfoRow>
              <InfoRow label="状态">
                <StatusBadge status={record.status} />
              </InfoRow>
              <InfoRow label="责任人">{record.owner}</InfoRow>
              <InfoRow label="创建人">
                {record.creatorName}
                <span className="ml-1.5 text-[var(--color-ink-500)]">（{record.creatorId}）</span>
              </InfoRow>
              <InfoRow label="文件链接">
                {record.fileUrl ? (
                  <a
                    href={record.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 break-all text-[var(--color-brand-600)] hover:underline"
                  >
                    {record.fileUrl}
                    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M8 5h7v7M15 5 6 14" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                ) : (
                  <span className="text-[var(--color-ink-300)]">未填写</span>
                )}
              </InfoRow>
              <InfoRow label="创建时间">{formatDateTime(record.createdAt)}</InfoRow>
              <InfoRow label="更新时间">{formatDateTime(record.updatedAt)}</InfoRow>
              <InfoRow label="文档说明">
                <p className="whitespace-pre-wrap leading-relaxed">
                  {record.description || <span className="text-[var(--color-ink-300)]">暂无说明</span>}
                </p>
              </InfoRow>
            </dl>
          </section>

          {/* AI 摘要 */}
          <section className="rounded-xl border border-[var(--color-ink-100)] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-[var(--color-ink-100)]">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-[var(--color-brand-500)] to-[var(--color-brand-700)] text-white">
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.9}>
                    <path d="M10 3.5 11.6 8l4.4 1.6L11.6 11.2 10 15.7 8.4 11.2 4 9.6 8.4 8 10 3.5Z" strokeLinejoin="round" />
                  </svg>
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[var(--color-ink-900)]">AI 摘要</h2>
                  <p className="text-[11px] text-[var(--color-ink-500)]">
                    {summary
                      ? `生成于 ${formatDateTime(summary.generatedAt)} · 由 ${summary.generatedBy} 触发`
                      : "按核心内容、主要结论、风险或注意事项三段式输出并自动保存"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleGenerate}
                disabled={loading || !editable}
                title={editable ? "" : "仅创建人或责任人可生成并保存摘要"}
                className={cx(
                  "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-medium transition",
                  editable
                    ? "bg-[var(--color-brand-600)] text-white shadow-sm shadow-brand-600/25 hover:bg-[var(--color-brand-700)]"
                    : "cursor-not-allowed bg-[var(--color-ink-100)] text-[var(--color-ink-500)]",
                  loading && "cursor-wait opacity-80",
                )}
              >
                {loading ? (
                  <>
                    <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                    生成中…
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M10 3.5 11.6 8l4.4 1.6L11.6 11.2 10 15.7 8.4 11.2 4 9.6 8.4 8 10 3.5Z" strokeLinejoin="round" />
                    </svg>
                    {summary ? "重新生成" : "生成 AI 摘要"}
                  </>
                )}
              </button>
            </div>

            <div className="px-5 sm:px-6 py-5">
              {loading && !summary && (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="animate-pulse rounded-lg bg-[var(--color-ink-50)] p-4">
                      <div className="h-3 w-24 rounded bg-[var(--color-ink-100)]" />
                      <div className="mt-2.5 h-3 w-full rounded bg-[var(--color-ink-100)]" />
                      <div className="mt-2 h-3 w-4/5 rounded bg-[var(--color-ink-100)]" />
                    </div>
                  ))}
                </div>
              )}

              {!loading && !summary && (
                <div className="rounded-lg border border-dashed border-[var(--color-ink-300)] bg-[var(--color-ink-50)]/60 px-5 py-8 text-center">
                  <p className="text-sm font-medium text-[var(--color-ink-700)]">还没有生成摘要</p>
                  <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[var(--color-ink-500)]">
                    点击右上角「生成 AI 摘要」，系统会阅读文档说明与台账字段，输出核心内容、主要结论与风险提示，并自动回写到当前记录。
                  </p>
                </div>
              )}

              {summary && (
                <div className="space-y-3">
                  {SUMMARY_BLOCKS.map((block) => (
                    <div
                      key={block.key}
                      className="rounded-lg border border-[var(--color-ink-100)] bg-white p-4"
                    >
                      <div className="flex items-center gap-2">
                        <span className={cx("grid h-6 w-6 place-items-center rounded-md ring-1 ring-inset", block.tone)}>
                          {block.icon}
                        </span>
                        <span className="text-[13px] font-semibold text-[var(--color-ink-900)]">
                          {block.title}
                        </span>
                        <span className="text-[11px] text-[var(--color-ink-500)]">· {block.desc}</span>
                      </div>
                      <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-ink-700)]">
                        {summary[block.key]}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* 右侧：操作区 */}
        <aside className="space-y-4">
          <section className="rounded-xl border border-[var(--color-ink-100)] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h3 className="text-sm font-semibold text-[var(--color-ink-900)]">操作</h3>
            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={onEdit}
                disabled={!editable}
                className={cx(
                  "w-full rounded-lg px-3 py-2 text-sm font-medium transition",
                  editable
                    ? "bg-[var(--color-brand-600)] text-white hover:bg-[var(--color-brand-700)]"
                    : "cursor-not-allowed bg-[var(--color-ink-100)] text-[var(--color-ink-500)]",
                )}
              >
                编辑文档信息
              </button>
              <button
                type="button"
                onClick={onDelete}
                disabled={!editable}
                className={cx(
                  "w-full rounded-lg border px-3 py-2 text-sm font-medium transition",
                  editable
                    ? "border-rose-200 text-rose-600 hover:bg-rose-50"
                    : "cursor-not-allowed border-[var(--color-ink-100)] text-[var(--color-ink-300)]",
                )}
              >
                从台账移除
              </button>
            </div>
            {!editable && (
              <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-700 ring-1 ring-inset ring-amber-100">
                当前身份为「{currentUser.name}」，既不是创建人也不是责任人，只能查看。可在右上角切换身份验证权限。
              </p>
            )}
          </section>

          <section className="rounded-xl border border-[var(--color-ink-100)] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <h3 className="text-sm font-semibold text-[var(--color-ink-900)]">权限说明</h3>
            <ul className="mt-2.5 space-y-2 text-[12px] leading-relaxed text-[var(--color-ink-500)]">
              <li className="flex gap-1.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--color-ink-300)]" />
                创建人：<span className="text-[var(--color-ink-700)]">{record.creatorName}</span>
              </li>
              <li className="flex gap-1.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--color-ink-300)]" />
                责任人：<span className="text-[var(--color-ink-700)]">{record.owner}</span>
              </li>
              <li className="flex gap-1.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--color-ink-300)]" />
                以上两类身份可编辑记录与生成摘要，其他成员仅可查看。
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
