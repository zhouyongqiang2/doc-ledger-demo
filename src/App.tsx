import { useCallback, useEffect, useMemo, useState } from "react";
import type { DocRecord, User } from "./types";
import { canEdit } from "./types";
import {
  DEMO_USERS,
  loadCurrentUser,
  loadRecords,
  newRecordId,
  nowISO,
  saveCurrentUser,
  saveRecords,
} from "./lib/storage";
import AppHeader from "./components/AppHeader";
import DocListPage from "./pages/DocListPage";
import DocDetailPage from "./pages/DocDetailPage";
import DocFormDialog from "./components/DocFormDialog";
import Toast, { type ToastState } from "./components/Toast";
import type { DocFormValues } from "./types";

type Route = { name: "list" } | { name: "detail"; id: string };

function parseHash(): Route {
  const hash = window.location.hash.replace(/^#\/?/, "");
  const [segment, id] = hash.split("/");
  if (segment === "doc" && id) return { name: "detail", id };
  return { name: "list" };
}

export default function App() {
  const [records, setRecords] = useState<DocRecord[]>(() => loadRecords());
  const [currentUser, setCurrentUser] = useState<User>(() => loadCurrentUser());
  const [route, setRoute] = useState<Route>(() => parseHash());
  const [formState, setFormState] = useState<{ open: boolean; record: DocRecord | null }>({
    open: false,
    record: null,
  });
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    saveRecords(records);
  }, [records]);

  useEffect(() => {
    saveCurrentUser(currentUser);
  }, [currentUser]);

  const navigate = useCallback((next: Route) => {
    window.location.hash = next.name === "detail" ? `#/doc/${next.id}` : "#/";
    setRoute(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const showToast = useCallback(
    (message: string, tone: "success" | "error" | "info" = "success") => {
      setToast({ id: Date.now(), message, tone });
    },
    [],
  );

  const handleCreate = () => {
    setFormState({ open: true, record: null });
  };

  const handleEdit = (record: DocRecord) => {
    if (!canEdit(record, currentUser)) {
      showToast("仅创建人或责任人可以编辑该记录", "error");
      return;
    }
    setFormState({ open: true, record });
  };

  const handleSubmit = (values: DocFormValues) => {
    const timestamp = nowISO();
    if (formState.record) {
      const target = formState.record;
      setRecords((prev) =>
        prev.map((item) =>
          item.id === target.id ? { ...item, ...values, updatedAt: timestamp } : item,
        ),
      );
      showToast("文档信息已更新");
    } else {
      const record: DocRecord = {
        id: newRecordId(),
        ...values,
        creatorId: currentUser.id,
        creatorName: currentUser.name,
        aiSummary: null,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      setRecords((prev) => [record, ...prev]);
      showToast("文档已新增到台账");
    }
    setFormState({ open: false, record: null });
  };

  const handleDelete = (record: DocRecord) => {
    if (!canEdit(record, currentUser)) {
      showToast("仅创建人或责任人可以删除该记录", "error");
      return;
    }
    const confirmed = window.confirm(`确认从台账中移除《${record.name}》？该操作不可撤销。`);
    if (!confirmed) return;
    setRecords((prev) => prev.filter((item) => item.id !== record.id));
    showToast("记录已移除");
    navigate({ name: "list" });
  };

  const handleSummarySaved = (id: string, summary: DocRecord["aiSummary"], updatedAt: string) => {
    setRecords((prev) =>
      prev.map((item) => (item.id === id ? { ...item, aiSummary: summary, updatedAt } : item)),
    );
  };

  const activeRecord = useMemo(
    () => (route.name === "detail" ? (records.find((item) => item.id === route.id) ?? null) : null),
    [route, records],
  );

  const editable = activeRecord ? canEdit(activeRecord, currentUser) : false;

  return (
    <div className="min-h-full flex flex-col bg-[var(--color-ink-50)]">
      <AppHeader
        currentUser={currentUser}
        users={DEMO_USERS}
        onSwitchUser={setCurrentUser}
        onNavigateList={() => navigate({ name: "list" })}
      />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {route.name === "list" || !activeRecord ? (
          <DocListPage
            records={records}
            currentUser={currentUser}
            onCreate={handleCreate}
            onEdit={handleEdit}
            onOpen={(id) => navigate({ name: "detail", id })}
          />
        ) : (
          <DocDetailPage
            record={activeRecord}
            currentUser={currentUser}
            editable={editable}
            onBack={() => navigate({ name: "list" })}
            onEdit={() => handleEdit(activeRecord)}
            onDelete={() => handleDelete(activeRecord)}
            onSummarySaved={handleSummarySaved}
            onToast={showToast}
          />
        )}
      </main>

      <footer className="border-t border-[var(--color-ink-100)] bg-white/70">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 text-xs text-[var(--color-ink-500)] flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>文档台账管理</span>
          <span className="hidden sm:inline">·</span>
          <span>本地演示版本，数据保存在当前浏览器</span>
        </div>
      </footer>

      {formState.open && (
        <DocFormDialog
          record={formState.record}
          onClose={() => setFormState({ open: false, record: null })}
          onSubmit={handleSubmit}
        />
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
