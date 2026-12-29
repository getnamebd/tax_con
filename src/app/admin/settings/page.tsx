"use client";

import React, { useState } from "react";
import AdminShell from "@/src/components/admin/AdminShell";
import { API_BASE_URL } from "@/src/lib/apiConfig";

interface ChangePasswordResponse {
  success?: boolean;
  message?: string;
}

export default function AdminSettingsPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMsg({
        type: "error",
        text: "Please fill in all password fields.",
      });
      return;
    }

    if (newPassword.length < 8) {
      setPasswordMsg({
        type: "error",
        text: "New password must be at least 8 characters long.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMsg({
        type: "error",
        text: "New passwords do not match.",
      });
      return;
    }

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("accessToken")
        : null;

    if (!token) {
      setPasswordMsg({
        type: "error",
        text: "Session expired. Please sign in again.",
      });
      return;
    }

    try {
      setSubmitting(true);

      // Calls backend PUT /api/v1/auth/change-password with Bearer token & cookies
      const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = (await response
        .json()
        .catch(() => ({}))) as ChangePasswordResponse;

      if (!response.ok || data.success === false) {
        throw new Error(
          data.message || `Failed to update password (${response.status}).`
        );
      }

      setPasswordMsg({
        type: "success",
        text: data.message || "Password updated successfully.",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setPasswordMsg({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Unable to update password right now.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminShell title="Settings">
      <div className="space-y-6">
        <section className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">
            Change Password
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-5">
            Choose a strong password for your admin account.
          </p>

          <form onSubmit={handlePasswordSave} className="space-y-4">
            {passwordMsg && (
              <div
                className={`text-xs px-3 py-2 rounded-md border ${
                  passwordMsg.type === "success"
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-red-50 text-red-700 border-red-200"
                }`}
              >
                {passwordMsg.text}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                disabled={submitting}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15 disabled:bg-slate-50"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={submitting}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15 disabled:bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={submitting}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15 disabled:bg-slate-50"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium text-white bg-[#0F172A] rounded-md hover:bg-slate-800 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
            >
              {submitting ? "Updating..." : "Update Password"}
            </button>
          </form>
        </section>
      </div>
    </AdminShell>
  );
}