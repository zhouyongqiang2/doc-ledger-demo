import { useEffect, useState } from "react";
import type { DocFormValues, DocRecord } from "../types";
import { DOC_STATUSES, DOC_TYPES } from "../types";

interface Props {
  record: DocRecord | null;
  onClose: () => void;
  onSubmit: (values: DocFormValues) => void;
}

const EMPTY: DocFormValues = {
  name: "",
  fileUrl: "",
  type: "需求文档",
  status: "草稿",
  owner: "",
  description: "",
  tags: [],
};

const inputClass =
  "w-full rounded-lg border border-[var(--color-ink-300)] bg-white px-3 py-2 text-sm text-[var(--color-ink-900)] outline-none transition placeholder:text-[var(--color-ink-300)] focus:border-[var(--color-brand-500)] focus:ring-2 focus:ring-[var(--color-brand-100)]";

const labelClass = "block text-[13px] font-medium text-[var(--color-ink-700)] mb-1.5";

export default function DocFormDialog({ record, onClose, onSubmit }: Props) {
  const [values, setValues] = useState<DocFormValues>(EMPTY);
  const [tagInput, setTagInput] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (record) {
      setValues({
        name: record.name,
        fileUrl: record.fileUrl,
        type: record.type,
        status: record.status,
        owner: record.owner,
        description: record.description,
        tags: [...record.tags],
      });
    } else {
      setValues(EMPTY);
    }
    setTagInput("");
    setErrors({});
  }, [record]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const setField = <K extends keyof DocFormValues>(key: K, value: DocFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const addTag = () => {
    const tag = tagInput.trim();
    if (!tag) return;
    if (values.tags.includes(tag)) {
      setTagInput("");
      return;
    }
    setField("tags", [...values.tags, tag]);
    setTagInput("");
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!values.name.trim()) next.name = "请填写文档名称";
    if (!values.owner.trim()) next.owner = "请填写责任人";
    if (values.fileUrl.trim() && !/^https?:\/\//i.test(values.fileUrl.trim())) {
      next.fileUrl = "文件链接需以 http:// 或 https:// 开头";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      ...values,
      name: values.name.trim(),
      owner: values.owner.trim(),
      fileUrl: values.fileUrl.trim(),
      description: values.description.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="animate-fade absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className="animate-in-up relative w-full sm:max-w-2xl max-h-[92vh] sm:max-h-[88vh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-ink-100)] px-5 sm:px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--color-ink-900)]">
              {record ? "编辑文档信息" : "新增文档记录"}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-ink-500)]">
              {record ? "修改后更新时间将自动刷新" : "带 * 的为必填项，新增后可在详情页生成 AI 摘要"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--color-ink-500)] hover:bg-[var(--color-ink-50)] hover:text-[var(--color-ink-900)] transition"
            aria-label="关闭"
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin px-5 sm:px-6 py-5 space-y-4">
          <div>
            <label className={labelClass} htmlFor="doc-name">
              文档名称 <span className="text-rose-500">*</span>
            </label>
            <input
              id="doc-name"
              className={inputClass}
              placeholder="例如：文档台账产品需求说明书 V2.1"
              value={values.name}
              onChange={(e) => setField("name", e.target.value)}
              maxLength={120}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
          </div>

          <div>
            <label className={labelClass} htmlFor="doc-url">
              文件链接
            </label>
            <input
              id="doc-url"
              className={inputClass}
              placeholder="https://docs.example.com/..."
              value={values.fileUrl}
              onChange={(e) => setField("fileUrl", e.target.value)}
            />
            {errors.fileUrl && <p className="mt-1 text-xs text-rose-600">{errors.fileUrl}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass} htmlFor="doc-type">
                文档类型
              </label>
              <select
                id="doc-type"
                className={inputClass}
                value={values.type}
                onChange={(e) => setField("type", e.target.value as DocFormValues["type"])}
              >
                {DOC_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="doc-status">
                状态
              </label>
              <select
                id="doc-status"
                className={inputClass}
                value={values.status}
                onChange={(e) => setField("status", e.target.value as DocFormValues["status"])}
              >
                {DOC_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="doc-owner">
              责任人 <span className="text-rose-500">*</span>
            </label>
            <input
              id="doc-owner"
              className={inputClass}
              placeholder="填写姓名，责任人同样具备编辑权限"
              value={values.owner}
              onChange={(e) => setField("owner", e.target.value)}
              maxLength={20}
            />
            {errors.owner && <p className="mt-1 text-xs text-rose-600">{errors.owner}</p>}
          </div>

          <div>
            <label className={labelClass} htmlFor="doc-desc">
              文档说明
            </label>
            <textarea
              id="doc-desc"
              className={`${inputClass} min-h-[112px] resize-y leading-relaxed`}
              placeholder="简要描述文档内容，AI 摘要会以此为素材"
              value={values.description}
              onChange={(e) => setField("description", e.target.value)}
              maxLength={1200}
            />
            <p className="mt-1 text-right text-[11px] text-[var(--color-ink-500)]">
              {values.description.length}/1200
            </p>
          </div>

          <div>
            <label className={labelClass} htmlFor="doc-tags">
              标签
            </label>
            <div className="flex items-center gap-2">
              <input
                id="doc-tags"
                className={inputClass}
                placeholder="输入标签后回车添加"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                maxLength={16}
              />
              <button
                type="button"
                onClick={addTag}
                className="shrink-0 rounded-lg border border-[var(--color-ink-300)] px-3 py-2 text-sm text-[var(--color-ink-700)] hover:bg-[var(--color-ink-50)] transition"
              >
                添加
              </button>
            </div>
            {values.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {values.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-md bg-[var(--color-ink-50)] px-2 py-1 text-xs text-[var(--color-ink-700)] ring-1 ring-inset ring-[var(--color-ink-100)]"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => setField("tags", values.tags.filter((t) => t !== tag))}
                      className="text-[var(--color-ink-500)] hover:text-rose-600"
                      aria-label={`移除标签 ${tag}`}
                    >
                      <svg viewBox="0 0 20 20" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2.4}>
                        <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[var(--color-ink-100)] px-5 sm:px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--color-ink-300)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-ink-700)] hover:bg-[var(--color-ink-50)] transition"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="rounded-lg bg-[var(--color-brand-600)] px-4 py-2 text-sm font-medium text-white shadow-sm shadow-brand-600/25 hover:bg-[var(--color-brand-700)] transition"
          >
            {record ? "保存修改" : "确认新增"}
          </button>
        </div>
      </div>
    </div>
  );
}
