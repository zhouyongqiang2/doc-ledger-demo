import type { DocStatus, DocType } from "../types";
import { cx } from "../lib/format";

const STATUS_STYLE: Record<DocStatus, string> = {
  草稿: "bg-slate-100 text-slate-600 ring-slate-200",
  评审中: "bg-amber-50 text-amber-700 ring-amber-200",
  已发布: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  已归档: "bg-slate-100 text-slate-500 ring-slate-200",
};

const DOT_STYLE: Record<DocStatus, string> = {
  草稿: "bg-slate-400",
  评审中: "bg-amber-500",
  已发布: "bg-emerald-500",
  已归档: "bg-slate-400",
};

export function StatusBadge({ status }: { status: DocStatus }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full pl-1.5 pr-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap",
        STATUS_STYLE[status],
      )}
    >
      <span className={cx("h-1.5 w-1.5 rounded-full", DOT_STYLE[status])} />
      {status}
    </span>
  );
}

const TYPE_STYLE: Record<DocType, string> = {
  需求文档: "bg-blue-50 text-blue-700 ring-blue-100",
  设计文档: "bg-violet-50 text-violet-700 ring-violet-100",
  合同协议: "bg-rose-50 text-rose-700 ring-rose-100",
  会议纪要: "bg-teal-50 text-teal-700 ring-teal-100",
  测试报告: "bg-cyan-50 text-cyan-700 ring-cyan-100",
  运营方案: "bg-orange-50 text-orange-700 ring-orange-100",
};

export function TypeBadge({ type }: { type: DocType }) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap",
        TYPE_STYLE[type],
      )}
    >
      {type}
    </span>
  );
}
