'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
  Check,
  AlertTriangle,
  Eye,
  EyeOff,
  RefreshCw,
} from 'lucide-react';
import {
  createSlider,
  deleteSlider,
  listAdminSliders,
  resolveSliderImageUrl,
  updateSlider,
  updateSliderStatus,
} from '@/src/services/sliderService';
import type { SliderItem, SliderStatus } from '@/src/types/slider';

export default function SlidersManager() {
  const [sliders, setSliders] = useState<SliderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlider, setEditingSlider] = useState<SliderItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    image_url: '',
    status: 'Active' as SliderStatus,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [deleteTarget, setDeleteTarget] = useState<SliderItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchSliders = useCallback(async () => {
    setLoading(true);
    setPageError('');
    try {
      const items = await listAdminSliders({ status: statusFilter });
      setSliders(items);
    } catch (err: unknown) {
      setPageError(
        err instanceof Error ? err.message : 'Failed to load sliders.'
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchSliders();
  }, [fetchSliders]);

  const openAddModal = () => {
    setEditingSlider(null);
    setImageFile(null);
    setPreviewUrl('');
    setFormData({ image_url: '', status: 'Active' });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (slider: SliderItem) => {
    setEditingSlider(slider);
    setImageFile(null);
    setPreviewUrl(resolveSliderImageUrl(slider.image_url));
    setFormData({
      image_url: slider.image_url,
      status: slider.status,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setIsModalOpen(false);
    setEditingSlider(null);
    setImageFile(null);
    setPreviewUrl('');
    setFormError('');
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (PNG, JPG, WebP, GIF).');
      return;
    }

    setImageFile(file);
    setFormError('');
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSlider = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile && !formData.image_url.trim()) {
      setFormError('Please upload an image or provide image_url.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const payload = {
        image_url: formData.image_url.trim(),
        imageFile,
        status: formData.status,
      };

      if (editingSlider) {
        const res = await updateSlider(editingSlider.id, payload);
        setSliders((prev) =>
          prev.map((item) => (item.id === editingSlider.id ? res.data : item))
        );
        showToast('Slider updated successfully!');
      } else {
        const res = await createSlider(payload);
        setSliders((prev) => [res.data, ...prev]);
        showToast('Slider added successfully!');
      }

      closeModal();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to save slider.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteSlider(deleteTarget.id);
      setSliders((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      showToast(`Deleted ${deleteTarget.code}`);
      setDeleteTarget(null);
    } catch (err: unknown) {
      setPageError(
        err instanceof Error ? err.message : 'Failed to delete slider.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const toggleStatus = async (slider: SliderItem) => {
    if (togglingId !== null) return;
    const nextStatus: SliderStatus =
      slider.status === 'Active' ? 'Inactive' : 'Active';
    setTogglingId(slider.id);
    try {
      const res = await updateSliderStatus(slider.id, nextStatus);
      setSliders((prev) =>
        prev.map((item) => (item.id === slider.id ? res.data : item))
      );
      showToast(`Status changed to ${nextStatus}`);
    } catch (err: unknown) {
      setPageError(
        err instanceof Error ? err.message : 'Failed to update status.'
      );
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Sliders</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Upload image, set image URL, and toggle status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')
              }
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <button
              type="button"
              onClick={fetchSliders}
              disabled={loading}
              className="inline-flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium px-3 py-2 rounded-lg cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 bg-[#111927] hover:bg-[#1E293B] text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Slider
            </button>
          </div>
        </div>

        {pageError && (
          <div className="mx-6 mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
            {pageError}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-3.5 px-6">ID</th>
                <th className="py-3.5 px-4">Image</th>
                <th className="py-3.5 px-4">image_url</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    Loading sliders...
                  </td>
                </tr>
              ) : sliders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    No sliders found.
                  </td>
                </tr>
              ) : (
                sliders.map((slider) => (
                  <tr key={slider.id} className="hover:bg-slate-50/60">
                    <td className="py-4 px-6 font-medium text-slate-700 whitespace-nowrap">
                      {slider.code}
                    </td>
                    <td className="py-4 px-4">
                      <div className="w-28 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                        <img
                          src={resolveSliderImageUrl(slider.image_url)}
                          alt={slider.code}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600 max-w-xs truncate">
                      {slider.image_url}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={togglingId === slider.id}
                        onClick={() => toggleStatus(slider)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer disabled:opacity-60 ${
                          slider.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {slider.status === 'Active' ? (
                          <Eye className="w-3 h-3" />
                        ) : (
                          <EyeOff className="w-3 h-3" />
                        )}
                        {slider.status}
                      </button>
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(slider)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(slider)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                {editingSlider ? 'Edit Slider' : 'Add Slider'}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSlider} className="p-6 space-y-4">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2.5 rounded-lg flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Image Upload / image_url <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.image_url}
                    onChange={(e) => {
                      setFormData({ ...formData, image_url: e.target.value });
                      if (!imageFile) {
                        setPreviewUrl(resolveSliderImageUrl(e.target.value));
                      }
                    }}
                    placeholder="/uploads/sliders/... or https://..."
                    className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg cursor-pointer shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                  </button>
                </div>

                {previewUrl && (
                  <div className="mt-3 w-full h-40 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as SliderStatus,
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#111927] hover:bg-[#1E293B] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {saving ? 'Saving...' : editingSlider ? 'Save Changes' : 'Add Slider'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-sm p-6">
            <h3 className="text-base font-semibold text-slate-900">Delete Slider?</h3>
            <p className="text-sm text-slate-500 mt-1">
              Are you sure you want to delete <strong>{deleteTarget.code}</strong>?
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#111927] text-white px-4 py-2.5 rounded-lg shadow-lg text-sm flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}