import { useMemo, useState } from "react";
import type { DocRecord, User } from "../types";
import { DOC_STATUSES, DOC_TYPES, canEdit } from "../types";
import { StatusBadge, TypeBadge } from "../components/Badges";
import { cx, formatRelative } from "../lib/format";

interface Props {
  records: DocRecord[];
  currentUser: User;
  onCreate: () => void;
  onEdit: (record: DocRecord) => void;
  onOpen: (id: string) => void;
}

const selectClass =
  "h-9 rounded-lg border border-[var(--color-ink-300)] bg-white pl-3 pr-8 text-sm text-[var(--color-ink-700)] outline-none transition focus:border-[var(--color-brand-500)] focus:ring-2 focus:ring-[var(--color-brand-100)] appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 20%22 fill=%22none%22 stroke=%22%2364748b%22 stroke-width=%222%22><path d=%22m5 7.5 5 5 5-5%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/></svg>')] bg-[length:14px_14px] bg-[right_0.55rem_center] bg-no-repeat";

export default function DocListPage({ records, currentUser, onCreate, onEdit, onOpen }: Props) {
  const [keyword, setKeyword] = useState("");
  const [type, setType] = useState<string>("全部类型");
  const [status, setStatus] = useState<string>("全部状态");
  const [mineOnly, setMineOnly] = useState(false);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return records
      .filter((item) => {
        if (type !== "全部类型" && item.type !== type) return false;
        if (status !== "全部状态" && item.status !== status) return false;
        if (mineOnly && !canEdit(item, currentUser)) return false;
        if (!kw) return true;
        return (
          item.name.toLowerCase().includes(kw) ||
          item.owner.toLowerCase().includes(kw) ||
          item.description.toLowerCase().includes(kw) ||
          item.tags.some((tag) => tag.toLowerCase().includes(kw))
        );
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [records, keyword, type, status, mineOnly, currentUser]);

  const stats = useMemo(
    () => ({
      total: records.length,
      published: records.filter((r) => r.status === "已发布").length,
      reviewing: records.filter((r) => r.status === "评审中").length,
      withSummary: records.filter((r) => r.aiSummary).length,
    }),
    [records],
  );

  const hasFilter = keyword.trim() !== "" || type !== "全部类型" || status !== "全部状态" || mineOnly;

  const resetFilters = () => {
    setKeyword("");
    setType("全部类型");
    setStatus("全部状态");
    setMineOnly(false);
  };

  return (
    <div className="space-y-5">
      {/* 概览 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "文档总数", value: stats.total, hint: "全部在库记录" },
          { label: "已发布", value: stats.published, hint: "可直接作为执行依据" },
          { label: "评审中", value: stats.reviewing, hint: "等待评审确认" },
          { label: "已生成摘要", value: stats.withSummary, hint: "AI 摘要覆盖情况" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-[var(--color-ink-100)] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
          >
            <p className="text-xs text-[var(--color-ink-500)]">{item.label}</p>
            <p className="mt-1.5 text-2xl font-semibold leading-none text-[var(--color-ink-900)] tabular-nums">
              {item.value}
            </p>
            <p className="mt-1.5 text-[11px] text-[var(--color-ink-500)]">{item.hint}</p>
          </div>
        ))}
      </div>

      {/* 工具栏 */}
      <div className="rounded-xl border border-[var(--color-ink-100)] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-3 p-4 sm:p-5 border-b border-[var(--color-ink-100)]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-ink-500)]">
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2}>
                  <circle cx="9" cy="9" r="5.25" />
                  <path d="m13 13 4 4" strokeLinecap="round" />
                </svg>
              </span>
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索文档名称、责任人、标签或说明"
                className="h-9 w-full rounded-lg border border-[var(--color-ink-300)] bg-white pl-9 pr-3 text-sm text-[var(--color-ink-900)] outline-none transition placeholder:text-[var(--color-ink-300)] focus:border-[var(--color-brand-500)] focus:ring-2 focus:ring-[var(--color-brand-100)]"
              />
            </div>
            <button
              type="button"
              onClick={onCreate}
              className="h-9 shrink-0 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--color-brand-600)] px-4 text-sm font-medium text-white shadow-sm shadow-brand-600/25 hover:bg-[var(--color-brand-700)] transition"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2}>
                <path d="M10 4.5v11M4.5 10h11" strokeLinecap="round" />
              </svg>
              新增文档
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select className={selectClass} value={type} onChange={(e) => setType(e.target.value)} aria-label="文档类型筛选">
              <option>全部类型</option>
              {DOC_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <select className={selectClass} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="状态筛选">
              <option>全部状态</option>
              {DOC_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setMineOnly((v) => !v)}
              className={cx(
                "h-9 inline-flex items-center gap-1.5 rounded-lg border px-3 text-sm transition",
                mineOnly
                  ? "border-[var(--color-brand-500)] bg-[var(--color-brand-50)] text-[var(--color-brand-700)]"
                  : "border-[var(--color-ink-300)] bg-white text-[var(--color-ink-700)] hover:bg-[var(--color-ink-50)]",
              )}
            >
              <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M10 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM5 15.5c.9-2.2 2.7-3.5 5-3.5s4.1 1.3 5 3.5" strokeLinecap="round" />
              </svg>
              我负责的
            </button>
            {hasFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="h-9 rounded-lg px-2.5 text-sm text-[var(--color-brand-600)] hover:bg-[var(--color-brand-50)] transition"
              >
                重置筛选
              </button>
            )}
            <span className="ml-auto text-xs text-[var(--color-ink-500)] tabular-nums">
              共 {filtered.length} 条
            </span>
          </div>
        </div>

        {/* 桌面表格 */}
        <div className="hidden md:block overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[880px] text-sm">
            <thead>
              <tr className="border-b border-[var(--color-ink-100)] bg-[var(--color-ink-50)]/60 text-left">
                <th className="px-5 py-2.5 text-xs font-medium text-[var(--color-ink-500)]">文档名称</th>
                <th className="px-3 py-2.5 text-xs font-medium text-[var(--color-ink-500)] w-28">文档类型</th>
                <th className="px-3 py-2.5 text-xs font-medium text-[var(--color-ink-500)] w-24">状态</th>
                <th className="px-3 py-2.5 text-xs font-medium text-[var(--color-ink-500)] w-28">责任人</th>
                <th className="px-3 py-2.5 text-xs font-medium text-[var(--color-ink-500)] w-32">更新时间</th>
                <th className="px-5 py-2.5 text-xs font-medium text-[var(--color-ink-500)] w-24 text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((record) => {
                const editable = canEdit(record, currentUser);
                return (
                  <tr
                    key={record.id}
                    className="group border-b border-[var(--color-ink-100)] last:border-0 hover:bg-[var(--color-brand-50)]/45 transition"
                  >
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => onOpen(record.id)}
                        className="block max-w-[420px] text-left"
                      >
                        <span className="block truncate font-medium text-[var(--color-ink-900)] group-hover:text-[var(--color-brand-700)] transition">
                          {record.name}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--color-ink-500)]">
                          <span className="tabular-nums">{record.id}</span>
                          {record.aiSummary && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-[var(--color-brand-50)] px-1 py-px text-[10px] font-medium text-[var(--color-brand-700)]">
                              AI 摘要
                            </span>
                          )}
                        </span>
                      </button>
                    </td>
                    <td className="px-3 py-3">
                      <TypeBadge type={record.type} />
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={record.status} />
                    </td>
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center gap-1.5 text-[var(--color-ink-700)]">
                        <span className="h-5 w-5 rounded-full bg-[var(--color-ink-100)] text-[var(--color-ink-700)] grid place-items-center text-[10px] font-medium">
                          {record.owner.slice(-2)}
                        </span>
                        {record.owner}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[var(--color-ink-500)] whitespace-nowrap">
                      {formatRelative(record.updatedAt)}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpen(record.id)}
                        className="rounded-md px-2 py-1 text-xs font-medium text-[var(--color-brand-600)] hover:bg-[var(--color-brand-50)] transition"
                      >
                        查看
                      </button>
                      <button
                        type="button"
                        onClick={() => (editable ? onEdit(record) : undefined)}
                        disabled={!editable}
                        title={editable ? "编辑" : "仅创建人或责任人可编辑"}
                        className={cx(
                          "ml-1 rounded-md px-2 py-1 text-xs font-medium transition",
                          editable
                            ? "text-[var(--color-ink-700)] hover:bg-[var(--color-ink-100)]"
                            : "text-[var(--color-ink-300)] cursor-not-allowed",
                        )}
                      >
                        编辑
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 移动端卡片 */}
        <div className="md:hidden divide-y divide-[var(--color-ink-100)]">
          {filtered.map((record) => (
            <button
              key={record.id}
              type="button"
              onClick={() => onOpen(record.id)}
              className="w-full text-left px-4 py-3.5 active:bg-[var(--color-brand-50)] transition"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-sm font-medium leading-snug text-[var(--color-ink-900)]">
                  {record.name}
                </span>
                <StatusBadge status={record.status} />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-[var(--color-ink-500)]">
                <TypeBadge type={record.type} />
                <span>责任人 {record.owner}</span>
                <span>更新于 {formatRelative(record.updatedAt)}</span>
              </div>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto h-11 w-11 rounded-full bg-[var(--color-ink-100)] grid place-items-center text-[var(--color-ink-500)]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8}>
                <path d="M7 3.75h7.5L19 8.25v12A1.75 1.75 0 0 1 17.25 22H7a1.75 1.75 0 0 1-1.75-1.75V5.5A1.75 1.75 0 0 1 7 3.75Z" strokeLinejoin="round" />
                <path d="M14 3.75v4.5h4.5" strokeLinecap="round" />
              </svg>
            </div>
            <p className="mt-3 text-sm font-medium text-[var(--color-ink-900)]">没有匹配的文档</p>
            <p className="mt-1 text-xs text-[var(--color-ink-500)]">
              {hasFilter ? "试试调整搜索关键词或筛选条件" : "点击「新增文档」开始记录第一条文档"}
            </p>
            {hasFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-lg border border-[var(--color-ink-300)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink-700)] hover:bg-[var(--color-ink-50)] transition"
              >
                重置筛选
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
