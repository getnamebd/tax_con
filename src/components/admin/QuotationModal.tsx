"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { QuotationItem, QuotationStatus } from "@/src/types/admin";

interface QuotationModalProps {
  quotation: QuotationItem | null;
  onClose: () => void;
  onSave: (id: string, status: QuotationStatus, notes: string) => void;
}

export default function QuotationModal({
  quotation,
  onClose,
  onSave,
}: QuotationModalProps) {
  const [status, setStatus] = useState<QuotationStatus>("pending");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (quotation) {
      setStatus(quotation.status);
      setNotes(quotation.notes || "");
    }
  }, [quotation]);

  if (!quotation) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(quotation.id, status, notes);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="bg-white rounded-lg border border-slate-200 shadow-lg w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Update Quotation Status
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{quotation.id}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-md p-3 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Client</span>
              <span className="font-medium text-slate-900">
                {quotation.clientName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Service</span>
              <span className="font-medium text-slate-900">
                {quotation.serviceName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Amount</span>
              <span className="font-semibold text-slate-900">
                {quotation.amount}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as QuotationStatus)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-500"
            >
              <option value="pending">Pending</option>
              <option value="send">Send</option>
              <option value="reject">Reject</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Internal Note
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional note about this quotation..."
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-[#0F172A] rounded-md hover:bg-slate-800 cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}