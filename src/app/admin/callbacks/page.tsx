"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2, Search, RefreshCw } from "lucide-react";
import AdminShell from "@/src/components/admin/AdminShell";
import CallbackStatusModal from "@/src/components/admin/CallbackStatusModal";
import {
  deleteCallbackRequest,
  listCallbacks,
  updateCallbackStatus,
} from "@/src/services/callbackService";
import type {
  CallbackItem,
  CallbackPagination,
  CallbackStatus,
} from "@/src/types/callback";

const statusStyles: Record<CallbackStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  contacted: "bg-sky-50 text-sky-800 border-sky-200",
  completed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  cancelled: "bg-rose-50 text-rose-800 border-rose-200",
};

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function AdminCallbacksPage() {
  const [callbacks, setCallbacks] = useState<CallbackItem[]>([]);
  const [pagination, setPagination] = useState<CallbackPagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });

  const [statusFilter, setStatusFilter] = useState<"all" | CallbackStatus>("all");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingItem, setEditingItem] = useState<CallbackItem | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchCallbacks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await listCallbacks({
        status: statusFilter,
        search: searchQuery,
        page,
        limit: 20,
      });
      setCallbacks(res.data || []);
      setPagination(
        res.pagination || {
          page,
          limit: 20,
          total: res.data?.length || 0,
          totalPages: 1,
        }
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load callbacks."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery, page]);

  useEffect(() => {
    fetchCallbacks();
  }, [fetchCallbacks]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  const handleSaveStatus = async (
    id: number,
    status: CallbackStatus,
    adminNote: string
  ) => {
    const res = await updateCallbackStatus(id, { status, adminNote });
    setCallbacks((prev) =>
      prev.map((item) => (item.id === id ? res.data : item))
    );
  };

  const handleDelete = async (id: number) => {
    if (deletingId !== null) return;
    setDeletingId(id);
    setError("");
    try {
      await deleteCallbackRequest(id);
      setCallbacks((prev) => prev.filter((item) => item.id !== id));
      setPagination((prev) => ({
        ...prev,
        total: Math.max(0, prev.total - 1),
      }));
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to delete callback."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AdminShell title="Callbacks">
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              All Callbacks
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage status across pending, contacted, completed, and cancelled.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              {pagination.total} total
            </span>
            <button
              type="button"
              onClick={fetchCallbacks}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/60 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              ["all", "pending", "contacted", "completed", "cancelled"] as const
            ).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setPage(1);
                  setStatusFilter(st);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                  statusFilter === st
                    ? "bg-[#0F172A] text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name, phone, service..."
                className="w-full rounded-md border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:border-slate-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-md bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700 cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>

        {error && (
          <div className="mx-5 mt-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[860px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Client / Contact</th>
                <th className="px-5 py-3">Service</th>
                <th className="px-5 py-3">Preferred Time</th>
                <th className="px-5 py-3">Created</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-8 text-center text-xs text-slate-500"
                  >
                    Loading callbacks...
                  </td>
                </tr>
              ) : callbacks.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-8 text-center text-xs text-slate-500"
                  >
                    No callback requests found.
                  </td>
                </tr>
              ) : (
                callbacks.map((cb) => (
                  <tr key={cb.id} className="hover:bg-slate-50/70 align-top">
                    <td className="px-5 py-3.5 font-medium text-slate-900 whitespace-nowrap">
                      #{cb.id}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-900">
                        {cb.fullName}
                      </div>
                      <div className="text-xs text-slate-600">{cb.phone}</div>
                      {cb.email && (
                        <div className="text-xs text-slate-400">{cb.email}</div>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-slate-800 font-medium">
                        {cb.service}
                      </div>
                      {cb.message && (
                        <div className="text-xs text-slate-500 line-clamp-2 max-w-xs mt-0.5">
                          {cb.message}
                        </div>
                      )}
                      {cb.adminNote && (
                        <div className="text-[11px] text-slate-500 italic mt-1">
                          Note: {cb.adminNote}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {cb.preferredTime || "Any time"}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {formatDate(cb.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded border text-xs font-medium capitalize ${
                          statusStyles[cb.status]
                        }`}
                      >
                        {cb.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingItem(cb)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cb.id)}
                          disabled={deletingId === cb.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-700 bg-white border border-rose-200 rounded-md hover:bg-rose-50 disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {deletingId === cb.id ? "..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-5 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages || loading}
                onClick={() =>
                  setPage((p) => Math.min(pagination.totalPages, p + 1))
                }
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <CallbackStatusModal
        callback={editingItem}
        onClose={() => setEditingItem(null)}
        onSave={handleSaveStatus}
      />
    </AdminShell>
  );
}