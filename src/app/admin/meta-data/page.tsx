"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Pencil, Check, X, Loader2, RefreshCw } from "lucide-react";
import AdminShell from "@/src/components/admin/AdminShell";
import {
  listAdminMetaData,
  updateMetaData,
} from "@/src/services/metaDataService";
import type { MetaDataItem } from "@/src/types/metaData";

export default function AdminMetaDataPage() {
  const [items, setItems] = useState<MetaDataItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [draftValue, setDraftValue] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchMetaData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listAdminMetaData();
      setItems(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load meta data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMetaData();
  }, [fetchMetaData]);

  const startEdit = (item: MetaDataItem) => {
    setEditingId(item.id);
    setDraftValue(item.meta_txt);
    setError("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraftValue("");
  };

  const handleSave = async (item: MetaDataItem) => {
    const trimmed = draftValue.trim();
    if (!trimmed) {
      setError(`${item.meta_name} cannot be empty.`);
      return;
    }

    setSavingId(item.id);
    setError("");
    try {
      const res = await updateMetaData(item.id, trimmed);
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? res.data : row))
      );
      setEditingId(null);
      setDraftValue("");
      showToast(res.message || `${item.meta_name} updated!`);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to update meta data."
      );
    } finally {
      setSavingId(null);
    }
  };

  return (
    <AdminShell title="Meta Data">
      <div className="mx-auto">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Site Meta Data
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Edit contact details and experience counters shown on the website.
              </p>
            </div>
            <button
              type="button"
              onClick={fetchMetaData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>

          {error && (
            <div className="mx-6 mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="px-6 py-3.5 w-1/3">Meta Name</th>
                  <th className="px-6 py-3.5">Meta Value (meta_txt)</th>
                  <th className="px-6 py-3.5 text-right w-40">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-6 py-10 text-center text-xs text-slate-500"
                    >
                      Loading meta data...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-6 py-10 text-center text-xs text-slate-500"
                    >
                      No meta data records found. Run meta_data.sql first.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => {
                    const isEditing = editingId === item.id;
                    const isSaving = savingId === item.id;

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/60">
                        <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                          {item.meta_name}
                        </td>

                        <td className="px-6 py-4">
                          {isEditing ? (
                            <input
                              type="text"
                              value={draftValue}
                              onChange={(e) => setDraftValue(e.target.value)}
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSave(item);
                                if (e.key === "Escape") cancelEdit();
                              }}
                              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                            />
                          ) : (
                            <span className="text-slate-700 font-medium">
                              {item.meta_txt}
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleSave(item)}
                                disabled={isSaving}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                              >
                                {isSaving ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Check className="h-3.5 w-3.5" />
                                )}
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                disabled={isSaving}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startEdit(item)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-lg shadow-lg text-sm flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </AdminShell>
  );
}