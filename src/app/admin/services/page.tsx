"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, FolderPlus, RefreshCw } from "lucide-react";
import AdminShell from "@/src/components/admin/AdminShell";
import ServiceModal from "@/src/components/admin/ServiceModal";
import CategoryModal from "@/src/components/admin/CategoryModal";
import DescriptionHtmlList from "@/src/components/admin/DescriptionHtmlList";
import { LUCIDE_ICON_MAP } from "@/src/data/lucideIcons";
import {
  createCategory,
  createService,
  deleteCategory,
  deleteService,
  listCategories,
  listServices,
  resolveServiceAssetUrl,
  updateCategory,
  updateService,
} from "@/src/services/serviceCatalogService";
import type {
  AdminServiceItem,
  CategoryItem,
  SectionType,
  ServiceFormPayload,
  ServiceStatus,
  ServiceType,
} from "@/src/types/service";

export default function AdminServicesPage() {
  const [services, setServices] = useState<AdminServiceItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [monthlyPlanCount, setMonthlyPlanCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [serviceTypeFilter, setServiceTypeFilter] = useState<"all" | ServiceType>(
    "all"
  );
  const [sectionTypeFilter, setSectionTypeFilter] = useState<"all" | SectionType>(
    "all"
  );
  const [categoryFilter, setCategoryFilter] = useState<"all" | number>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ServiceStatus>("all");
  const [search, setSearch] = useState("");

  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<AdminServiceItem | null>(
    null
  );
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);

  const loadCategories = useCallback(async () => {
    const cats = await listCategories();
    setCategories(cats);
  }, []);

  const loadMonthlyPlanCount = useCallback(async () => {
    const plans = await listServices({ section_type: "monthly_plan" });
    setMonthlyPlanCount(plans.length);
  }, []);

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const items = await listServices({
        service_type: serviceTypeFilter,
        section_type: sectionTypeFilter,
        category_id: categoryFilter,
        status: statusFilter,
        search,
      });
      setServices(items);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load services.");
    } finally {
      setLoading(false);
    }
  }, [serviceTypeFilter, sectionTypeFilter, categoryFilter, statusFilter, search]);

  useEffect(() => {
    loadCategories().catch(() => {});
    loadMonthlyPlanCount().catch(() => {});
  }, [loadCategories, loadMonthlyPlanCount]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const handleSaveService = async (payload: ServiceFormPayload, id?: number) => {
    if (id !== undefined) {
      const updated = await updateService(id, payload);
      setServices((prev) => prev.map((s) => (s.id === id ? updated : s)));
    } else {
      const created = await createService(payload);
      setServices((prev) => [created, ...prev]);
    }
    await Promise.all([loadCategories(), loadMonthlyPlanCount()]);
  };

  const handleDeleteService = async (id: number) => {
    try {
      await deleteService(id);
      setServices((prev) => prev.filter((s) => s.id !== id));
      await Promise.all([loadCategories(), loadMonthlyPlanCount()]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete service.");
    }
  };

  const formatMoney = (s: AdminServiceItem) => {
    const symbol = s.currency === "USD" ? "$" : "£";
    return `${symbol}${s.price.toFixed(2)}`;
  };

  return (
    <AdminShell title="Services">
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Service Catalog
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Filter independently by Service Type, Section Type, and Category.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategoryModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              Categories ({categories.length})
            </button>
            <button
              type="button"
              onClick={() => {
                loadServices();
                loadMonthlyPlanCount().catch(() => {});
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingService(null);
                setServiceModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F172A] rounded-md hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Service
            </button>
          </div>
        </div>

        {/* Separate Filters */}
        <div className="px-5 py-3 bg-slate-50/70 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search service..."
            className="rounded-md border border-slate-300 bg-white px-3 py-2"
          />

          <select
            value={serviceTypeFilter}
            onChange={(e) =>
              setServiceTypeFilter(e.target.value as "all" | ServiceType)
            }
            className="rounded-md border border-slate-300 bg-white px-3 py-2"
          >
            <option value="all">All Service Types</option>
            <option value="monthly">Monthly</option>
            <option value="fixed">Fixed</option>
            <option value="hourly">Hourly</option>
          </select>

          <select
            value={sectionTypeFilter}
            onChange={(e) =>
              setSectionTypeFilter(e.target.value as "all" | SectionType)
            }
            className="rounded-md border border-slate-300 bg-white px-3 py-2"
          >
            <option value="all">All Section Types</option>
            <option value="service">Service</option>
            <option value="monthly_plan">Monthly Plan</option>
            <option value="per_hour_services">PER HOUR SERVICES</option>
            <option value="training_programs">TRAINING PROGRAMS</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(
                e.target.value === "all" ? "all" : Number(e.target.value)
              )
            }
            className="rounded-md border border-slate-300 bg-white px-3 py-2"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | ServiceStatus)
            }
            className="rounded-md border border-slate-300 bg-white px-3 py-2"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {error && (
          <div className="mx-5 mt-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[920px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="px-5 py-3">Service</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Type / Section</th>
                <th className="px-5 py-3">WhatsApp</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-xs text-slate-500"
                  >
                    Loading services...
                  </td>
                </tr>
              ) : services.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-xs text-slate-500"
                  >
                    No services found.
                  </td>
                </tr>
              ) : (
                services.map((s) => {
                  const IconComp =
                    LUCIDE_ICON_MAP[s.icon] || LUCIDE_ICON_MAP.Briefcase;
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70 align-top">
                      <td className="px-5 py-3.5 max-w-[320px]">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded bg-slate-100 flex items-center justify-center shrink-0">
                            <IconComp className="w-4 h-4 text-slate-700" />
                          </div>
                          <div className="min-w-0 flex-1 flex items-center justify-center text-center">
                            <div className="font-medium text-slate-900 truncate w-full">
                              {s.serviceName}
                            </div>
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-5 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                        {s.categoryName || "—"}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="font-medium text-slate-900">
                          {formatMoney(s)}
                        </div>
                        {s.comparePrice !== null && (
                          <div className="text-xs text-slate-400 line-through">
                            {s.currency === "USD" ? "$" : "£"}
                            {s.comparePrice.toFixed(2)}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                        <div className="capitalize">{s.serviceType}</div>
                        <div className="text-slate-400">{s.sectionType}</div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                        {s.whatsappNumber}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded border text-xs font-medium capitalize ${
                            s.status === "active"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingService(s);
                              setServiceModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteService(s.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-md hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ServiceModal
        open={serviceModalOpen}
        initialData={editingService}
        categories={categories}
        monthlyPlanCount={monthlyPlanCount}
        onClose={() => setServiceModalOpen(false)}
        onSave={handleSaveService}
      />

      <CategoryModal
        open={categoryModalOpen}
        categories={categories}
        onClose={() => setCategoryModalOpen(false)}
        onCreate={async (name) => {
          const created = await createCategory(name);
          setCategories((prev) => [...prev, created]);
        }}
        onUpdate={async (id, name) => {
          const updated = await updateCategory(id, name);
          setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
          await loadServices();
        }}
        onDelete={async (id) => {
          await deleteCategory(id);
          setCategories((prev) => prev.filter((c) => c.id !== id));
        }}
      />
    </AdminShell>
  );
}