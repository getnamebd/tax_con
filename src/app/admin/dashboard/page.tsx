"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import AdminShell from "@/src/components/admin/AdminShell";
import { listCallbacks } from "@/src/services/callbackService";
import type { CallbackItem, CallbackStatus } from "@/src/types/callback";

const statusBadgeStyles: Record<CallbackStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  contacted: "bg-sky-50 text-sky-800 border-sky-200",
  completed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  cancelled: "bg-rose-50 text-rose-800 border-rose-200",
};

function getLocalDateKey(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function AdminDashboardPage() {
  const [callbacks, setCallbacks] = useState<CallbackItem[]>([]);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [todayStr, setTodayStr] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await listCallbacks({ page: 1, limit: 100 });
      const items = res.data || [];
      setCallbacks(items);
      setTotalRecords(res.pagination?.total ?? items.length);
      setTodayStr(getLocalDateKey(new Date()));
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load callback stats."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const todayCount = useMemo(() => {
    if (!todayStr) return 0;
    return callbacks.filter((c) => getLocalDateKey(c.createdAt) === todayStr)
      .length;
  }, [callbacks, todayStr]);

  const pendingCount = useMemo(
    () => callbacks.filter((c) => c.status === "pending").length,
    [callbacks]
  );

  const recentCallbacks = useMemo(() => callbacks.slice(0, 5), [callbacks]);

  return (
    <AdminShell title="Dashboard">
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchDashboardData}
            className="font-medium underline cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs font-medium text-slate-500">
            Today's Callbacks
          </div>
          <div className="mt-2 text-3xl font-semibold text-slate-900 tabular-nums">
            {loading ? "—" : todayCount}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {todayStr ? `Received on ${todayStr}` : "Loading..."}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs font-medium text-slate-500">
            Total Callbacks
          </div>
          <div className="mt-2 text-3xl font-semibold text-slate-900 tabular-nums">
            {loading ? "—" : totalRecords}
          </div>
          <div className="mt-1 text-xs text-slate-500">All time records</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs font-medium text-slate-500">
            Pending Review
          </div>
          <div className="mt-2 text-3xl font-semibold text-slate-900 tabular-nums">
            {loading ? "—" : pendingCount}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Awaiting response
          </div>
        </div>
      </div>

      {/* Recent Callbacks Preview */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Recent Callbacks
          </h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchDashboardData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <Link
              href="/admin/callbacks"
              className="text-xs font-medium text-slate-700 hover:text-slate-900 underline underline-offset-2"
            >
              View all
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[640px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Client / Phone</th>
                <th className="px-5 py-3">Service</th>
                <th className="px-5 py-3">Preferred Time</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-xs text-slate-500"
                  >
                    Loading callbacks...
                  </td>
                </tr>
              ) : recentCallbacks.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-xs text-slate-500"
                  >
                    No callback requests yet.
                  </td>
                </tr>
              ) : (
                recentCallbacks.map((cb) => (
                  <tr key={cb.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-medium text-slate-900 whitespace-nowrap">
                      #{cb.id}
                    </td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-slate-900">
                        {cb.fullName}
                      </div>
                      <div className="text-xs text-slate-500">{cb.phone}</div>
                    </td>
                    <td className="px-5 py-3 text-slate-700">{cb.service}</td>
                    <td className="px-5 py-3 text-xs text-slate-600 whitespace-nowrap">
                      {cb.preferredTime || "Any time"}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded border text-xs font-medium capitalize ${
                          statusBadgeStyles[cb.status]
                        }`}
                      >
                        {cb.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}