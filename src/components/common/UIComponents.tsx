import React from 'react';
import { AlertCircle, Inbox, Loader2, MessageCircle } from 'lucide-react';
import type { EnquiryStatus } from '../../types/travel';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'gold' | 'outline' | 'whatsapp' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/60 active:scale-[0.99]';
  const variants = {
    primary:
      'bg-gradient-to-r from-[#0B1F3A] to-[#153663] text-white hover:from-[#122D54] hover:to-[#1B457D] shadow-sm hover:shadow-md',
    gold: 'bg-gradient-to-r from-[#E4C254] via-[#D4AF37] to-[#C29922] text-[#0B1F3A] hover:brightness-105 shadow-sm hover:shadow-md',
    outline:
      'border border-[#0B1F3A]/20 bg-white text-[#0B1F3A] hover:border-[#D4AF37] hover:bg-[#FAF7ED]',
    whatsapp:
      'bg-gradient-to-r from-[#128C7E] to-[#0F766E] text-white hover:from-[#0E7367] hover:to-[#0C615A] shadow-sm hover:shadow-md',
    danger: 'bg-red-600 text-white hover:bg-red-700 shadow-sm',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
};

export const SectionHeading: React.FC<{
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  light?: boolean;
}> = ({ eyebrow, title, subtitle, align = 'center', light = false }) => (
  <div className={`max-w-3xl ${align === 'center' ? 'mx-auto text-center' : 'text-left'} mb-11`}>
    {eyebrow && (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1 text-[11px] font-bold uppercase tracking-[0.16em] mb-3 border ${
          light
            ? 'border-[#D4AF37]/40 bg-[#D4AF37]/15 text-[#F0D77B]'
            : 'border-[#D4AF37]/35 bg-gradient-to-r from-[#FDF8E8] to-[#F9F1D5] text-[#9A7414]'
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
        {eyebrow}
      </span>
    )}
    <h2
      className={`font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight ${
        light ? 'text-white' : 'text-[#0B1F3A]'
      }`}
    >
      {title}
    </h2>
    <div
      className={`mt-3 h-1 w-16 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F0D77B] ${
        align === 'center' ? 'mx-auto' : ''
      }`}
    />
    {subtitle && (
      <p className={`mt-3.5 text-sm sm:text-base leading-relaxed ${light ? 'text-slate-300' : 'text-slate-600'}`}>
        {subtitle}
      </p>
    )}
  </div>
);

export const StatusBadge: React.FC<{ status: EnquiryStatus | string }> = ({ status }) => {
  const styles: Record<string, string> = {
    New: 'bg-amber-100 text-amber-800 border-amber-200',
    Contacted: 'bg-sky-100 text-sky-800 border-sky-200',
    'Confirmed Manually': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Closed: 'bg-slate-200 text-slate-700 border-slate-300',
    Active: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Inactive: 'bg-slate-200 text-slate-700 border-slate-300',
    'Under Maintenance': 'bg-rose-100 text-rose-800 border-rose-200',
    Scheduled: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    'Open for Enquiry': 'bg-amber-100 text-amber-800 border-amber-200',
    Completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'In Maintenance': 'bg-rose-100 text-rose-800 border-rose-200',
    Valid: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Expiring Soon': 'bg-amber-100 text-amber-800 border-amber-200',
    Expired: 'bg-rose-100 text-rose-800 border-rose-200',
    'Not Added': 'bg-slate-100 text-slate-600 border-slate-200',
    Paid: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Pending: 'bg-amber-100 text-amber-800 border-amber-200',
    Overdue: 'bg-rose-100 text-rose-800 border-rose-200',
    Available: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'On Trip': 'bg-sky-100 text-sky-800 border-sky-200',
    'Off Duty': 'bg-slate-200 text-slate-700 border-slate-300',
    AC: 'bg-[#0B1F3A] text-[#D4AF37] border-[#0B1F3A]',
    'Non-AC': 'bg-slate-100 text-[#0B1F3A] border-slate-300',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {status}
    </span>
  );
};

export const LoadingState: React.FC<{ label?: string }> = ({ label = 'Loading content...' }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <Loader2 className="h-9 w-9 animate-spin text-[#D4AF37]" />
    <p className="mt-3 text-sm font-medium text-slate-600">{label}</p>
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4F6F9] text-[#0B1F3A]">
      <Inbox className="h-6 w-6 text-[#D4AF37]" />
    </div>
    <h3 className="mt-4 font-display text-lg font-bold text-[#0B1F3A]">{title}</h3>
    <p className="mt-1.5 max-w-md text-sm text-slate-600">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ErrorAlert: React.FC<{ message: string; onDismiss?: () => void }> = ({
  message,
  onDismiss,
}) => (
  <div
    role="alert"
    className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
  >
    <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
    <div className="flex-1">{message}</div>
    {onDismiss && (
      <button
        type="button"
        onClick={onDismiss}
        className="text-xs font-semibold text-red-700 underline hover:text-red-900"
      >
        Dismiss
      </button>
    )}
  </div>
);

export const WhatsAppActionLink: React.FC<{
  href: string;
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
}> = ({ href, label = 'WhatsApp Enquiry', size = 'sm', className = '' }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#128C7E] to-[#0F766E] font-semibold text-white transition-all duration-200 hover:from-[#0E7367] hover:to-[#0C615A] shadow-sm hover:shadow-md ${
      size === 'sm' ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm'
    } ${className}`}
  >
    <MessageCircle className="h-4 w-4" />
    <span>{label}</span>
  </a>
);
