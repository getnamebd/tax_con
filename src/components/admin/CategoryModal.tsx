"use client";

import React, { useState } from "react";
import { X, Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import type { CategoryItem } from "@/src/types/service";

interface CategoryModalProps {
  open: boolean;
  categories: CategoryItem[];
  onClose: () => void;
  onCreate: (name: string) => Promise<void>;
  onUpdate: (id: number, name: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export default function CategoryModal({
  open,
  categories,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}: CategoryModalProps) {
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (editingId !== null) {
        await onUpdate(editingId, name.trim());
        setEditingId(null);
      } else {
        await onCreate(name.trim());
      }
      setName("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Operation failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Manage Categories
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                editingId !== null ? "Update category name" : "New category name"
              }
              className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1 rounded-md bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              {busy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              {editingId !== null ? "Update" : "Add"}
            </button>
            {editingId !== null && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setName("");
                }}
                className="rounded-md border border-slate-300 px-2.5 py-2 text-xs cursor-pointer"
              >
                Cancel
              </button>
            )}
          </form>

          <div className="max-h-60 overflow-y-auto divide-y divide-slate-200 border border-slate-200 rounded-lg">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="px-3.5 py-2.5 flex items-center justify-between text-sm"
              >
                <div>
                  <span className="font-medium text-slate-900">{cat.name}</span>
                  <span className="ml-2 text-xs text-slate-400">
                    ({cat.serviceCount ?? 0})
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(cat.id);
                      setName(cat.name);
                    }}
                    className="p-1.5 text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      setError("");
                      try {
                        await onDelete(cat.id);
                      } catch (err: unknown) {
                        setError(
                          err instanceof Error ? err.message : "Delete failed."
                        );
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}