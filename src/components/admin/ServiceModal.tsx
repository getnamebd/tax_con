"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, Upload, Loader2 } from "lucide-react";
import IconPicker from "@/src/components/admin/IconPicker";
import DescriptionHtmlList from "@/src/components/admin/DescriptionHtmlList";
import { resolveServiceAssetUrl } from "@/src/services/serviceCatalogService";
import type {
  AdminServiceItem,
  CategoryItem,
  SectionType,
  ServiceCurrency,
  ServiceFormPayload,
  ServiceStatus,
  ServiceType,
} from "@/src/types/service";

const MAX_MONTHLY_PLANS = 3;

interface ServiceModalProps {
  open: boolean;
  initialData: AdminServiceItem | null;
  categories: CategoryItem[];
  monthlyPlanCount: number;
  onClose: () => void;
  onSave: (payload: ServiceFormPayload, id?: number) => Promise<void>;
}

export default function ServiceModal({
  open,
  initialData,
  categories,
  monthlyPlanCount,
  onClose,
  onSave,
}: ServiceModalProps) {
  const [serviceName, setServiceName] = useState("");
  const [price, setPrice] = useState("");
  const [comparePrice, setComparePrice] = useState("");
  const [currency, setCurrency] = useState<ServiceCurrency>("GBP");
  const [description, setDescription] = useState("");
  const [listColor, setListColor] = useState("#0f766e");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [serviceType, setServiceType] = useState<ServiceType>("monthly");
  const [sectionType, setSectionType] = useState<SectionType>("service");
  const [categoryId, setCategoryId] = useState<number>(0);
  const [icon, setIcon] = useState("Briefcase");
  const [status, setStatus] = useState<ServiceStatus>("active");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setError("");
    setImageFile(null);
    if (initialData) {
      setServiceName(initialData.serviceName);
      setPrice(String(initialData.price));
      setComparePrice(
        initialData.comparePrice !== null ? String(initialData.comparePrice) : ""
      );
      setCurrency(initialData.currency);
      setDescription(initialData.description || "");
      setImageUrl(initialData.imageUrl || "");
      setPreviewUrl(resolveServiceAssetUrl(initialData.imageUrl || ""));
      setWhatsappNumber(initialData.whatsappNumber);
      setServiceType(initialData.serviceType);
      setSectionType(initialData.sectionType);
      setCategoryId(initialData.categoryId);
      setIcon(initialData.icon || "Briefcase");
      setStatus(initialData.status);
    } else {
      setServiceName("");
      setPrice("");
      setComparePrice("");
      setCurrency("GBP");
      setDescription("");
      setImageUrl("");
      setPreviewUrl("");
      setWhatsappNumber("");
      setServiceType("monthly");
      setSectionType("service");
      setCategoryId(categories[0]?.id || 0);
      setIcon("Briefcase");
      setStatus("active");
    }
  }, [open, initialData, categories]);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreviewUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSectionTypeChange = (nextSection: SectionType) => {
    const isBecomingMonthlyPlan =
      nextSection === "monthly_plan" &&
      initialData?.sectionType !== "monthly_plan";

    if (isBecomingMonthlyPlan && monthlyPlanCount >= MAX_MONTHLY_PLANS) {
      setError(
        `Maximum ${MAX_MONTHLY_PLANS} Monthly Plan services are allowed. You cannot add more than ${MAX_MONTHLY_PLANS}.`
      );
      return;
    }

    setError("");
    setSectionType(nextSection);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceName.trim() || !whatsappNumber.trim() || !categoryId) {
      setError("Service name, WhatsApp number, and category are required.");
      return;
    }

    const isBecomingMonthlyPlan =
      sectionType === "monthly_plan" &&
      initialData?.sectionType !== "monthly_plan";
    if (isBecomingMonthlyPlan && monthlyPlanCount >= MAX_MONTHLY_PLANS) {
      setError(
        `Maximum ${MAX_MONTHLY_PLANS} Monthly Plan services are allowed. You cannot add more than ${MAX_MONTHLY_PLANS}.`
      );
      return;
    }

    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setError("Valid price is required.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onSave(
        {
          serviceName: serviceName.trim(),
          price: numericPrice,
          comparePrice: comparePrice.trim() ? Number(comparePrice) : null,
          currency,
          description: description.trim(),
          imageUrl: imageUrl.trim(),
          imageFile,
          whatsappNumber: whatsappNumber.trim(),
          serviceType,
          sectionType,
          categoryId,
          icon,
          status,
        },
        initialData?.id
      );
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save service.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">
            {initialData ? "Edit Service" : "Add Service"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 max-h-[82vh] overflow-y-auto text-sm"
        >
          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Service Name *
            </label>
            <input
              type="text"
              required
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Price *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Compare Price
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={comparePrice}
                onChange={(e) => setComparePrice(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as ServiceCurrency)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white"
              >
                <option value="GBP">UK (GBP £)</option>
                <option value="USD">US (USD $)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(Number(e.target.value))}
                className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Service Type
              </label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value as ServiceType)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white"
              >
                <option value="monthly">Monthly</option>
                <option value="fixed">Fixed</option>
                <option value="hourly">Hourly</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Section Type
              </label>
              <select
                value={sectionType}
                onChange={(e) =>
                  handleSectionTypeChange(e.target.value as SectionType)
                }
                className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white"
              >
                <option value="service">Service</option>
                <option value="monthly_plan">
                  Monthly Plan ({monthlyPlanCount}/{MAX_MONTHLY_PLANS})
                </option>
                <option value="per_hour_services">PER HOUR SERVICES</option>
                <option value="training_programs">TRAINING PROGRAMS</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                WhatsApp Number *
              </label>
              <input
                type="text"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="+44 7000 000000"
                className="w-full rounded-md border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ServiceStatus)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Description + Image Upload + HTML List */}
          <div className="space-y-2 border border-slate-200 rounded-lg p-3.5 bg-slate-50/40">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-medium text-slate-700">
                Description & Image (HTML list supported)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={listColor}
                  onChange={(e) => setListColor(e.target.value)}
                  title="List item color"
                  className="h-7 w-9 rounded border border-slate-300 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => {
                    const sample = `<ul>\n  <li style="color: ${listColor}">Feature 1</li>\n  <li style="color: ${listColor}">Feature 2</li>\n</ul>`;
                    setDescription((prev) =>
                      prev ? `${prev}\n${sample}` : sample
                    );
                  }}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  + HTML List
                </button>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Image
                </button>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder='Write text or HTML list e.g. <ul><li style="color:#0f766e">Item</li></ul>'
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs"
            />

            {description.trim() && (
              <div className="rounded-md border border-slate-200 bg-white p-3">
                <div className="text-[11px] font-medium text-slate-400 mb-1.5">
                  Preview
                </div>
                <DescriptionHtmlList html={description} />
              </div>
            )}

            <input
              type="text"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                if (!imageFile) {
                  setPreviewUrl(resolveServiceAssetUrl(e.target.value));
                }
              }}
              placeholder="Or paste image URL..."
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs"
            />

            {previewUrl && (
              <div className="h-32 w-full rounded-md overflow-hidden border border-slate-200 bg-slate-100">
                <img
                  src={previewUrl}
                  alt="Service preview"
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Icon (Lucide)
            </label>
            <IconPicker value={icon} onChange={setIcon} />
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-md border border-slate-300 px-4 py-2 text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F172A] px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {saving ? "Saving..." : initialData ? "Save Changes" : "Add Service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}