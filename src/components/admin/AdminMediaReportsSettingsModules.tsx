import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit2,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { useTravelData } from '../../context/TravelDataContext';
import type { CustomerReview, GalleryItem } from '../../types/travel';
import { Button, ErrorAlert, StatusBadge } from '../common/UIComponents';

/* 9. Gallery Management */
export const AdminGalleryManagement: React.FC = () => {
  const { gallery, addGalleryItem, updateGalleryItem, deleteGalleryItem } = useTravelData();
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GalleryItem['category']>('Bus Photos');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [url, setUrl] = useState('/images/bus-ac-coach.jpg');
  const [caption, setCaption] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setCategory('Bus Photos');
    setMediaType('image');
    setUrl('/images/bus-ac-coach.jpg');
    setCaption('');
    setShowForm(true);
  };

  const openEdit = (item: GalleryItem) => {
    setEditing(item);
    setTitle(item.title);
    setCategory(item.category);
    setMediaType(item.mediaType);
    setUrl(item.url);
    setCaption(item.caption);
    setShowForm(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUrl(reader.result);
        setMediaType(file.type.startsWith('video/') ? 'video' : 'image');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    setFormError('');
    setSaving(true);
    const payload: Omit<GalleryItem, 'id'> = {
      title: title.trim(),
      category,
      mediaType,
      url: url.trim(),
      thumbnailUrl: mediaType === 'image' ? url.trim() : '/images/hero-banner.jpg',
      caption: caption.trim(),
      isSamplePreview: false,
    };
    try {
      if (editing) {
        await updateGalleryItem({ ...editing, ...payload });
      } else {
        await addGalleryItem(payload);
      }
      setShowForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save gallery item.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGallery = async (id: string) => {
    if (!window.confirm('Delete this media item from MongoDB?')) return;
    setFormError('');
    try {
      await deleteGalleryItem(id);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to delete media item.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Gallery Management</h2>
          <p className="text-sm text-slate-600">
            Upload, edit, and delete bus, destination, and customer travel photos or videos.
          </p>
        </div>
        <Button onClick={openNew} variant="gold">
          <Plus className="h-4 w-4" /> Upload Photo / Video
        </Button>
      </div>

      {formError && <ErrorAlert message={formError} onDismiss={() => setFormError('')} />}

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#D4AF37] bg-white p-6 shadow-sm space-y-4 text-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryItem['category'])}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="Bus Photos">Bus Photos</option>
                <option value="Destination Photos">Destination Photos</option>
                <option value="Customer Travel Experiences">Customer Travel Experiences</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Media Type</label>
              <select
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value as 'image' | 'video')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold mb-1">Image/Video URL *</label>
              <input
                type="text"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Or Upload Local File</label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-[#F4F6F9] px-3 py-2 text-xs font-semibold text-[#0B1F3A] hover:border-[#D4AF37]">
                <Upload className="h-4 w-4 text-[#D4AF37]" />
                <span>Choose Image / Video File</span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Caption</label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update Media' : 'Save Media'}
            </Button>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {gallery.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div>
              <img
                src={item.thumbnailUrl || item.url}
                alt={item.title}
                className="h-44 w-full object-cover"
              />
              <div className="p-4">
                <span className="text-[11px] font-semibold uppercase text-[#B69121]">
                  {item.category} • {item.mediaType}
                </span>
                <h3 className="mt-1 font-display text-base font-bold text-[#0B1F3A]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">{item.caption}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 p-3">
              <Button size="sm" variant="outline" onClick={() => openEdit(item)}>
                <Edit2 className="h-3.5 w-3.5" /> Edit
              </Button>
              <Button size="sm" variant="danger" onClick={() => void handleDeleteGallery(item.id)}>
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* 10. Review Management */
export const AdminReviewManagement: React.FC = () => {
  const { reviews, addReview, updateReview, deleteReview } = useTravelData();
  const [showForm, setShowForm] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [location, setLocation] = useState('Perundurai');
  const [destinationVisited, setDestinationVisited] = useState('Ooty');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [revError, setRevError] = useState('');
  const [savingRev, setSavingRev] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !comment.trim()) return;
    setRevError('');
    setSavingRev(true);
    try {
      await addReview({
        customerName: customerName.trim(),
        location: location.trim(),
        destinationVisited: destinationVisited.trim(),
        rating,
        comment: comment.trim(),
        date: new Date().toISOString().slice(0, 10),
        approved: true,
        isSamplePreview: false,
      });
      setCustomerName('');
      setComment('');
      setShowForm(false);
    } catch (err) {
      setRevError(err instanceof Error ? err.message : 'Failed to save review.');
    } finally {
      setSavingRev(false);
    }
  };

  const handleToggleApproval = async (rev: CustomerReview) => {
    setRevError('');
    try {
      await updateReview({ ...rev, approved: !rev.approved });
    } catch (err) {
      setRevError(err instanceof Error ? err.message : 'Failed to update review.');
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!window.confirm('Delete this review from MongoDB?')) return;
    setRevError('');
    try {
      await deleteReview(id);
    } catch (err) {
      setRevError(err instanceof Error ? err.message : 'Failed to delete review.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Review Management</h2>
          <p className="text-sm text-slate-600">
            Approve, hide, add, or remove verified customer reviews shown on the homepage.
          </p>
        </div>
        <Button onClick={() => setShowForm((s) => !s)} variant="gold">
          <Plus className="h-4 w-4" /> Add Verified Review
        </Button>
      </div>

      {revError && <ErrorAlert message={revError} onDismiss={() => setRevError('')} />}

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-2xl border border-[#D4AF37] bg-white p-6 shadow-sm space-y-4 text-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Customer Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">City / Town</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Destination</label>
              <input
                type="text"
                value={destinationVisited}
                onChange={(e) => setDestinationVisited(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Rating</label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Stars
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Review Comment *</label>
            <textarea
              rows={2}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <Button type="submit" variant="primary" disabled={savingRev}>
            {savingRev ? 'Saving...' : 'Publish Review'}
          </Button>
        </form>
      )}

      <div className="space-y-4">
        {reviews.map((rev: CustomerReview) => (
          <div
            key={rev.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="space-y-1 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-[#0B1F3A]">{rev.customerName}</span>
                <span className="text-xs text-slate-500">
                  ({rev.location} • {rev.destinationVisited})
                </span>
                <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#D4AF37]">
                  <Star className="h-3.5 w-3.5 fill-current" /> {rev.rating}/5
                </span>
                {rev.isSamplePreview && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                    Sample Preview
                  </span>
                )}
                <StatusBadge status={rev.approved ? 'Active' : 'Closed'} />
              </div>
              <p className="text-sm text-slate-700">“{rev.comment}”</p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => void handleToggleApproval(rev)}
              >
                {rev.approved ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Hide
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Approve
                  </>
                )}
              </Button>
              <Button size="sm" variant="danger" onClick={() => void handleDeleteReview(rev.id)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* 11. Reports */
export const AdminReports: React.FC = () => {
  const { fixedEnquiries, privateEnquiries, contactEnquiries } = useTravelData();

  const report = useMemo(() => {
    const all = [
      ...contactEnquiries.map((e) => ({
        id: e.referenceId || e.id,
        type: 'Contact Enquiry',
        customer: e.customerName,
        mobile: e.mobileNumber,
        target: e.subject || 'General Contact',
        bus: 'N/A',
        status: e.status,
        date: e.createdAt.slice(0, 10),
      })),
      ...fixedEnquiries.map((e) => ({
        id: e.id,
        type: 'Fixed Departure',
        customer: e.customerName,
        mobile: e.mobileNumber,
        target: e.packageTitle,
        bus: e.busPreference,
        status: e.status,
        date: e.travelDate,
      })),
      ...privateEnquiries.map((e) => ({
        id: e.id,
        type: 'Private Group',
        customer: e.customerName,
        mobile: e.mobileNumber,
        target: e.destination,
        bus: e.busPreference,
        status: e.status,
        date: e.journeyDate,
      })),
    ];

    const byStatus = {
      New: all.filter((x) => x.status === 'New').length,
      Contacted: all.filter((x) => x.status === 'Contacted').length,
      'Confirmed Manually': all.filter((x) => x.status === 'Confirmed Manually').length,
      Closed: all.filter((x) => x.status === 'Closed').length,
    };

    const acCount = all.filter((x) => x.bus === 'AC').length;
    const nonAcCount = all.filter((x) => x.bus === 'Non-AC').length;

    return { all, byStatus, acCount, nonAcCount };
  }, [fixedEnquiries, privateEnquiries, contactEnquiries]);

  const exportCsv = () => {
    const headers = ['ID', 'Type', 'Customer', 'Mobile', 'Package/Destination', 'Bus', 'Date', 'Status'];
    const rows = report.all.map((r) => [
      r.id,
      r.type,
      `"${r.customer.replace(/"/g, '""')}"`,
      r.mobile,
      `"${r.target.replace(/"/g, '""')}"`,
      r.bus,
      r.date,
      r.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `kongu-raja-enquiries-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Enquiry &amp; Booking Reports
          </h2>
          <p className="text-sm text-slate-600">
            Analytics across Fixed Departure and Private Group enquiries.
          </p>
        </div>
        <Button onClick={exportCsv} variant="gold">
          <Download className="h-4 w-4" /> Export CSV Report
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs uppercase text-slate-500 font-semibold">Total Enquiries</p>
          <p className="mt-2 font-display text-3xl font-bold text-[#0B1F3A]">
            {report.all.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {contactEnquiries.length} Contact • {fixedEnquiries.length} Fixed •{' '}
            {privateEnquiries.length} Private
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs uppercase text-slate-500 font-semibold">Confirmed Manually</p>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-700">
            {report.byStatus['Confirmed Manually']}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Pending Follow-up: {report.byStatus.New + report.byStatus.Contacted}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs uppercase text-slate-500 font-semibold">AC Coach Demand</p>
          <p className="mt-2 font-display text-3xl font-bold text-[#0B1F3A]">{report.acCount}</p>
          <p className="text-xs text-slate-500 mt-1">Enquiries requesting AC</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs uppercase text-slate-500 font-semibold">Non-AC Coach Demand</p>
          <p className="mt-2 font-display text-3xl font-bold text-[#0B1F3A]">
            {report.nonAcCount}
          </p>
          <p className="text-xs text-slate-500 mt-1">Enquiries requesting Non-AC</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F4F6F9] text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Ref ID</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Package / Destination</th>
              <th className="px-4 py-3">Coach</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {report.all.map((row) => (
              <tr key={row.id}>
                <td className="px-4 py-3 font-mono text-xs">{row.id}</td>
                <td className="px-4 py-3 text-xs">{row.type}</td>
                <td className="px-4 py-3 font-semibold text-[#0B1F3A]">{row.customer}</td>
                <td className="px-4 py-3">{row.target}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={row.bus} />
                </td>
                <td className="px-4 py-3 text-xs">{row.date}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={row.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* 12. Website Settings */
export const AdminWebsiteSettings: React.FC = () => {
  const { settings, updateSettings, refreshPublicData } = useTravelData();
  const [form, setForm] = useState(settings);
  const [savedMsg, setSavedMsg] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  React.useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError('');
    setSaving(true);
    try {
      await updateSettings({ ...form, isPlaceholderContact: false });
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 3000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save website settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, logoImageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Website Settings</h2>
          <p className="text-sm text-slate-600">
            Manage company name, logo, phone number, WhatsApp number, email, address, and social
            links.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => void refreshPublicData()}
        >
          <RotateCcw className="h-4 w-4" /> Refresh from Database
        </Button>
      </div>

      {saveError && <ErrorAlert message={saveError} onDismiss={() => setSaveError('')} />}

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span>Website settings updated live across the customer portal!</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5 text-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Company Name</label>
            <input
              type="text"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold mb-1">Custom Logo Image URL (Optional)</label>
            <input
              type="text"
              value={form.logoImageUrl}
              onChange={(e) => setForm({ ...form, logoImageUrl: e.target.value })}
              placeholder="Leave blank to use default royal SVG emblem"
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-[#F4F6F9] px-3 py-2 text-xs font-semibold text-[#0B1F3A]">
              <Upload className="h-4 w-4 text-[#D4AF37]" />
              <span>Upload Custom Logo Image</span>
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Phone Number (Display)</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              WhatsApp Number (Country code + digits, e.g. 9198...)
            </label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">WhatsApp Display Text</label>
            <input
              type="text"
              value={form.whatsappDisplay}
              onChange={(e) => setForm({ ...form, whatsappDisplay: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Official Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Office Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Facebook URL</label>
            <input
              type="url"
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Instagram URL</label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">YouTube URL</label>
            <input
              type="url"
              value={form.youtubeUrl}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
        </div>

        <Button type="submit" variant="gold" size="lg" disabled={saving}>
          {saving ? 'Saving Settings...' : 'Save Website Settings'}
        </Button>
      </form>
    </div>
  );
};
