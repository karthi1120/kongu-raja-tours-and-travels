import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BusFront,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useTravelData } from '../context/TravelDataContext';
import {
  getAdminAuthConfig,
  getAdminSession,
  getPasswordChecks,
  getSavedAdminEmail,
  loginAdmin,
  loginAdminWithGoogle,
  logoutAdmin,
  saveBrowserPasswordCredential,
  validateAdminEmail,
  validateAdminPassword,
  verifyAdminSession,
  type AdminSession,
} from '../services/authService';
import { BrandLogo } from '../components/common/BrandLogo';
import { Button, ErrorAlert } from '../components/common/UIComponents';
import { GoogleSignInButton } from '../components/admin/GoogleSignInButton';
import {
  AdminActiveTripsManagement,
  AdminBusManagement,
  AdminDashboardOverview,
  AdminDestinationManagement,
  AdminDriverManagement,
  AdminPackageManagement,
} from '../components/admin/AdminFleetAndTourModules';
import {
  AdminCustomerManagement,
  AdminFixedEnquiryManagement,
  AdminPrivateEnquiryManagement,
} from '../components/admin/AdminEnquiryAndCustomerModules';
import {
  AdminGalleryManagement,
  AdminReports,
  AdminWebsiteSettings,
} from '../components/admin/AdminMediaReportsSettingsModules';

const ADMIN_MODULES = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'buses', label: 'Bus Management', icon: BusFront },
  { id: 'packages', label: 'Package Management', icon: Package },
  { id: 'destinations', label: 'Destination Management', icon: MapPin },
  { id: 'trips', label: 'Active Trips', icon: Calendar },
  { id: 'drivers', label: 'Drivers', icon: UserCheck },
  { id: 'fixed-enquiries', label: 'Booking Enquiry Management', icon: ClipboardList },
  { id: 'private-enquiries', label: 'Private Group Enquiry Management', icon: Users },
  { id: 'customers', label: 'Customer Management', icon: Users },
  { id: 'gallery', label: 'Gallery Management', icon: ImageIcon },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Website Settings', icon: Settings },
] as const;

export const AdminPage: React.FC = () => {
  const { settings, refreshAdminData, apiError, clearApiError } = useTravelData();
  const [session, setSession] = useState<AdminSession | null>(() => getAdminSession());
  const [verifyingSession, setVerifyingSession] = useState<boolean>(() => Boolean(getAdminSession()));

  const loginFormRef = useRef<HTMLFormElement | null>(null);
  const [email, setEmail] = useState(() => getSavedAdminEmail());
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({
    email: false,
    password: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googleClientId, setGoogleClientId] = useState<string | null>(null);
  const [loadingGoogleConfig, setLoadingGoogleConfig] = useState(true);

  const [activeModule, setActiveModule] = useState<string>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void getAdminAuthConfig().then((cfg) => {
      if (!active) return;
      setGoogleClientId(cfg.googleClientId);
      setLoadingGoogleConfig(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      if (!getAdminSession()) {
        setVerifyingSession(false);
        return;
      }
      const verified = await verifyAdminSession();
      if (!active) return;
      setSession(verified);
      if (verified) {
        await refreshAdminData();
      }
      setVerifyingSession(false);
    };
    void checkSession();
    return () => {
      active = false;
    };
  }, [refreshAdminData]);

  const emailError = touched.email ? validateAdminEmail(email) : undefined;
  const passwordError = touched.password ? validateAdminPassword(password) : undefined;
  const passwordChecks = getPasswordChecks(password);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setError('');

    const eErr = validateAdminEmail(email);
    const pErr = validateAdminPassword(password);
    if (eErr || pErr) {
      setError('Please fix the highlighted Email ID and Password validation errors.');
      return;
    }

    setLoading(true);
    const result = await loginAdmin(email, password, rememberMe);
    if (!result.success || !result.session) {
      setLoading(false);
      setError(result.error || 'Authentication failed.');
      return;
    }

    if (rememberMe) {
      await saveBrowserPasswordCredential({
        email,
        password,
        name: result.session.name,
        form: loginFormRef.current,
      });
    }

    setSession(result.session);
    await refreshAdminData();
    setLoading(false);
    setPassword('');
    setTouched({ email: false, password: false });
  };

  const handleGoogleLogin = async (credential: string) => {
    setError('');
    setLoading(true);
    const result = await loginAdminWithGoogle(credential, rememberMe);
    if (!result.success || !result.session) {
      setLoading(false);
      setError(result.error || 'Google authentication failed.');
      return;
    }

    setSession(result.session);
    await refreshAdminData();
    setLoading(false);
  };

  const handleLogout = () => {
    logoutAdmin();
    setSession(null);
    setActiveModule('dashboard');
  };

  if (verifyingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B1F3A] text-white text-sm">
        Verifying admin session...
      </div>
    );
  }

  /* Separate Secure Admin Login Screen (when not authenticated) */
  if (!session) {
    const passedRuleCount = [
      passwordChecks.minLength,
      passwordChecks.hasUpper,
      passwordChecks.hasLower,
      passwordChecks.hasNumber,
      passwordChecks.hasSpecial,
      passwordChecks.noSpaces,
    ].filter(Boolean).length;

    return (
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden kr-banner-bg px-4 py-10 sm:px-6 lg:px-8">
        {/* Ambient Decorative Glows */}
        <div className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-[#D4AF37]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-sky-400/10 blur-3xl" />

        <div className="relative z-10 w-full max-w-5xl overflow-hidden rounded-3xl border border-white/20 bg-white/10 backdrop-blur-2xl shadow-[0_32px_80px_-20px_rgba(0,0,0,0.65)]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Executive Showcase Panel */}
            <div className="relative hidden lg:flex lg:col-span-5 flex-col justify-between overflow-hidden bg-[#071426] p-8 text-white">
              <img
                src="/images/hero-banner.jpg"
                alt="Kongu Raja Tourist Coach"
                className="absolute inset-0 h-full w-full object-cover opacity-25"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-[#071426]/95 via-[#0B1F3A]/85 to-[#153663]/75" />

              <div className="relative z-10 space-y-6">
                <BrandLogo variant="light" />

                <div className="pt-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full kr-glass-gold px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#F0D77B]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                    <span>Staff Command Center</span>
                  </span>
                  <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-white">
                    Operations &amp; Fleet{' '}
                    <span className="text-[#D4AF37]">Control Portal</span>
                  </h2>
                  <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-200">
                    Manage Ashok Leyland 54-seat coaches, tour packages, Veg &amp; Non-Veg food
                    options, trip schedules, and verified customer enquiries in real time.
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  {[
                    {
                      icon: BusFront,
                      title: 'Fleet & Trip Dispatch',
                      desc: 'Assign AC / Non-AC coaches, drivers & daily departure routes.',
                    },
                    {
                      icon: ClipboardList,
                      title: 'Enquiry & Pricing Sync',
                      desc: 'Review bookings with live Veg/Non-Veg add-on snapshots.',
                    },
                    {
                      icon: ShieldCheck,
                      title: 'Protected JWT + Google Auth',
                      desc: 'Server-verified sessions connected directly to MongoDB.',
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 rounded-2xl kr-glass-dark p-3.5"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl kr-glass-gold text-[#F0D77B]">
                        <item.icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{item.title}</p>
                        <p className="mt-0.5 text-[11px] text-slate-200 leading-snug">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative z-10 mt-8 flex items-center justify-between border-t border-white/15 pt-4 text-[11px] text-slate-200">
                <span>{settings.location}</span>
                <span className="text-[#F0D77B] font-semibold">Authorized Personnel Only</span>
              </div>
            </div>

            {/* Right Login Form Panel */}
            <div className="lg:col-span-7 bg-white/95 backdrop-blur-xl p-6 sm:p-10 flex flex-col justify-between text-[#0B1F3A]">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
                  <div className="lg:hidden">
                    <BrandLogo />
                  </div>
                  <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#FDF8E8] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#9A7414]">
                    <Lock className="h-3 w-3 text-[#D4AF37]" />
                    <span>Secure Admin Access</span>
                  </span>

                  <Link
                    to="/"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:border-[#D4AF37] hover:bg-[#FDF8E8]/60 transition-colors"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Customer Website</span>
                  </Link>
                </div>

                <div className="mb-6">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
                    Sign in to Admin Dashboard
                  </h1>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
                    Use your administrator email &amp; password or sign in with an authorized
                    Google account.
                  </p>
                </div>

                {error && (
                  <div className="mb-5">
                    <ErrorAlert message={error} onDismiss={() => setError('')} />
                  </div>
                )}

                <form
                  ref={loginFormRef}
                  onSubmit={handleLogin}
                  autoComplete="on"
                  noValidate
                  className="space-y-4"
                >
                  <div>
                    <label
                      htmlFor="admin-email"
                      className="block text-xs font-bold uppercase tracking-wider text-[#0B1F3A] mb-1.5"
                    >
                      Admin Email ID *
                    </label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-email"
                        name="username"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                        placeholder="admin@kongurajatravels.in"
                        autoComplete="username"
                        aria-invalid={Boolean(emailError)}
                        className={`w-full rounded-xl border py-3 pl-10 pr-3.5 text-sm text-[#0B1F3A] transition-all focus:bg-white focus:outline-none focus:ring-2 ${
                          emailError
                            ? 'border-red-500 bg-red-50/70 focus:border-red-600 focus:ring-red-200'
                            : 'border-slate-200 bg-[#F7F8FB] focus:border-[#D4AF37] focus:ring-[#D4AF37]/25'
                        }`}
                      />
                    </div>
                    {emailError && (
                      <p className="mt-1 text-xs font-medium text-red-600">{emailError}</p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="admin-password"
                        className="block text-xs font-bold uppercase tracking-wider text-[#0B1F3A]"
                      >
                        Password *
                      </label>
                      {password.length > 0 && (
                        <span className="text-[11px] font-semibold text-slate-500">
                          {passedRuleCount}/6 security rules met
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                        placeholder="Enter administrator password"
                        autoComplete="current-password"
                        aria-invalid={Boolean(passwordError)}
                        className={`w-full rounded-xl border py-3 pl-10 pr-11 text-sm text-[#0B1F3A] transition-all focus:bg-white focus:outline-none focus:ring-2 ${
                          passwordError
                            ? 'border-red-500 bg-red-50/70 focus:border-red-600 focus:ring-red-200'
                            : 'border-slate-200 bg-[#F7F8FB] focus:border-[#D4AF37] focus:ring-[#D4AF37]/25'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-slate-200/70 hover:text-[#0B1F3A] cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>

                    {passwordError && (
                      <p className="mt-1 text-xs font-medium text-red-600">{passwordError}</p>
                    )}

                    {/* Sleek Compact Strength Bar & Rule Pills (shown while typing or if invalid) */}
                    {(password.length > 0 || Boolean(passwordError)) && (
                      <div className="mt-2.5 space-y-2 rounded-xl border border-slate-200/80 bg-[#F7F8FB] p-3">
                        <div className="grid grid-cols-6 gap-1">
                          {Array.from({ length: 6 }).map((_, idx) => (
                            <div
                              key={idx}
                              className={`h-1 rounded-full transition-colors ${
                                idx < passedRuleCount ? 'bg-emerald-500' : 'bg-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-[11px]">
                          {[
                            { ok: passwordChecks.minLength, label: '8+ chars' },
                            { ok: passwordChecks.hasUpper, label: 'A-Z' },
                            { ok: passwordChecks.hasLower, label: 'a-z' },
                            { ok: passwordChecks.hasNumber, label: '0-9' },
                            { ok: passwordChecks.hasSpecial, label: 'Symbol' },
                            { ok: passwordChecks.noSpaces, label: 'No spaces' },
                          ].map((rule) => (
                            <span
                              key={rule.label}
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 ${
                                rule.ok
                                  ? 'bg-emerald-100 text-emerald-800 font-semibold'
                                  : 'bg-white text-slate-500 border border-slate-200'
                              }`}
                            >
                              <CheckCircle2
                                className={`h-3 w-3 ${
                                  rule.ok ? 'text-emerald-600' : 'text-slate-300'
                                }`}
                              />
                              <span>{rule.label}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <label className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-[#F7F8FB] px-3.5 py-2.5 text-xs text-[#0B1F3A] cursor-pointer select-none">
                    <span className="flex items-center gap-2 font-medium">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-[#0B1F3A] focus:ring-[#D4AF37]"
                      />
                      <span>Save email &amp; stay signed in (browser password prompt)</span>
                    </span>
                    <span className="text-[11px] font-semibold text-[#9A7414]">Enter to submit</span>
                  </label>

                  <Button type="submit" variant="gold" size="lg" className="w-full py-3.5" disabled={loading}>
                    <span>{loading ? 'Verifying Credentials...' : 'Sign In to Admin Dashboard'}</span>
                    {!loading && <ArrowRight className="h-4 w-4" />}
                  </Button>
                </form>

                <div className="my-6 flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Or continue with Google
                  </span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                <GoogleSignInButton
                  clientId={googleClientId}
                  loadingConfig={loadingGoogleConfig}
                  disabled={loading}
                  onCredential={(credential) => void handleGoogleLogin(credential)}
                  onError={(msg) => setError(msg)}
                />
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-4 text-[11px] text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
                  <span>Backend JWT &amp; MongoDB Protected</span>
                </span>
                <span className="font-semibold text-[#0B1F3A]">{settings.companyName}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* Authenticated Separate Admin Dashboard Layout */
  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <AdminDashboardOverview onNavigateModule={setActiveModule} />;
      case 'buses':
        return <AdminBusManagement />;
      case 'packages':
        return <AdminPackageManagement />;
      case 'destinations':
        return <AdminDestinationManagement />;
      case 'trips':
        return <AdminActiveTripsManagement />;
      case 'drivers':
        return <AdminDriverManagement />;
      case 'fixed-enquiries':
        return <AdminFixedEnquiryManagement />;
      case 'private-enquiries':
        return <AdminPrivateEnquiryManagement />;
      case 'customers':
        return <AdminCustomerManagement />;
      case 'gallery':
        return <AdminGalleryManagement />;
      case 'reports':
        return <AdminReports />;
      case 'settings':
        return <AdminWebsiteSettings />;
      default:
        return <AdminDashboardOverview onNavigateModule={setActiveModule} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F4F6F9]">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 transform bg-[#0B1F3A] text-white transition-transform duration-200 lg:static lg:translate-x-0 flex flex-col ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <p className="font-display text-base font-bold text-[#D4AF37]">ADMIN DASHBOARD</p>
            <p className="text-[11px] text-slate-300 truncate">{settings.companyName}</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1 text-slate-300 hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {ADMIN_MODULES.map((mod) => {
            const active = activeModule === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  setActiveModule(mod.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#D4AF37] text-[#0B1F3A] font-bold shadow-sm'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <mod.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{mod.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-2">
          <Link
            to="/"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>View Customer Site</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600/90 px-3 py-2 text-xs font-semibold text-white hover:bg-red-600 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Admin Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-[#0B1F3A]"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                Management Console
              </p>
              <p className="text-sm font-bold text-[#0B1F3A]">
                {ADMIN_MODULES.find((m) => m.id === activeModule)?.label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#F4F6F9] px-3 py-1 font-medium text-[#0B1F3A]">
              {session.avatarUrl && (
                <img
                  src={session.avatarUrl}
                  alt={session.name}
                  className="h-5 w-5 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              )}
              <span>
                Signed in as <strong>{session.email}</strong> ({session.role})
              </span>
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {apiError && (
            <div className="mb-4">
              <ErrorAlert message={apiError} onDismiss={clearApiError} />
            </div>
          )}
          {renderModule()}
        </main>
      </div>
    </div>
  );
};
