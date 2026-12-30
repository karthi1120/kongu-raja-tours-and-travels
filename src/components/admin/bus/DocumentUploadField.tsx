import React, { useState } from 'react';
import { ExternalLink, FileText, Loader2, Trash2, Upload } from 'lucide-react';
import type { BusDocumentMetadata } from '../../../types/travel';
import { openProtectedBusDocument, uploadBusDocumentFile } from '../../../utils/busCompliance';

interface DocumentUploadFieldProps {
  busId: string;
  category: 'fc' | 'insurance' | 'permit' | 'roadTax' | 'puc' | 'service' | 'other';
  label: string;
  value?: BusDocumentMetadata;
  onChange: (next: BusDocumentMetadata) => void;
  onError?: (message: string) => void;
}

export const DocumentUploadField: React.FC<DocumentUploadFieldProps> = ({
  busId,
  category,
  label,
  value,
  onChange,
  onError,
}) => {
  const [uploading, setUploading] = useState(false);
  const [opening, setOpening] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const uploaded = await uploadBusDocumentFile(busId, file, category);
      onChange({
        documentId: uploaded.documentId,
        documentName: uploaded.documentName,
        documentUrl: uploaded.documentUrl,
      });
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Failed to upload document.');
    } finally {
      setUploading(false);
    }
  };

  const handlePreview = async () => {
    if (!value?.documentUrl) return;
    setOpening(true);
    try {
      await openProtectedBusDocument(value.documentUrl, value.documentName);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Unable to open document.');
    } finally {
      setOpening(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#0B1F3A]">{label}</label>
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex items-center gap-2 rounded-lg border border-dashed border-[#0B1F3A]/30 bg-[#F4F6F9] px-3 py-2 text-xs font-semibold text-[#0B1F3A] hover:border-[#D4AF37] hover:bg-[#FDF8E8] cursor-pointer transition-colors">
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D4AF37]" />
          ) : (
            <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
          )}
          <span>
            {uploading
              ? 'Uploading...'
              : value?.documentUrl
              ? 'Replace PDF / Image'
              : 'Upload PDF / Image'}
          </span>
          <input
            type="file"
            accept="application/pdf,image/jpeg,image/png,image/webp"
            onChange={(e) => void handleFileChange(e)}
            disabled={uploading}
            className="hidden"
          />
        </label>

        {value?.documentUrl && (
          <div className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-900">
            <FileText className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
            <span className="max-w-[160px] truncate font-medium">
              {value.documentName || 'Uploaded Document'}
            </span>
            <button
              type="button"
              onClick={() => void handlePreview()}
              disabled={opening}
              className="inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 text-[11px] font-bold text-[#0B1F3A] border border-emerald-200 hover:bg-[#FDF8E8] cursor-pointer"
            >
              <ExternalLink className="h-3 w-3" />
              <span>{opening ? 'Opening...' : 'View'}</span>
            </button>
            <button
              type="button"
              onClick={() => onChange({ documentId: '', documentName: '', documentUrl: '' })}
              aria-label="Remove linked document"
              className="p-0.5 text-rose-600 hover:text-rose-800 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
      <p className="text-[11px] text-slate-500">PDF, JPG, PNG, or WEBP (max 5 MB).</p>
    </div>
  );
};
