import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  ShieldAlert,
  Package,
  Users,
  QrCode,
  Activity,
  LogOut,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle,
  Archive,
  RotateCcw,
  Sun,
  Moon,
  Globe,
  TrendingUp,
  MapPin,
  Star,
  AlertTriangle,
  Sparkles,
  ClipboardCheck,
  Trash2,
  UserPlus,
  Edit3,
  Eye,
  Ban,
  Check,
  X,
  Download,
  Languages,
  Shield,
} from 'lucide-react';
import {
  adminApi,
  getApiBase,
  getToken,
  LIVE_API_URL,
  LOCAL_API_URL,
  setApiBase,
  setToken,
} from './api';
import { exportCsv } from './utils/csv';
import { ErrorBoundary } from './components/ErrorBoundary';
const AiCyclesTab = lazy(() =>
  import('./components/AiCyclesTab').then((m) => ({ default: m.AiCyclesTab }))
);
const AuditLogsTab = lazy(() =>
  import('./components/AuditLogsTab').then((m) => ({ default: m.AuditLogsTab }))
);
const SystemHealthTab = lazy(() =>
  import('./components/SystemHealthTab').then((m) => ({ default: m.SystemHealthTab }))
);
const AnalyticsTab = lazy(() =>
  import('./components/AnalyticsTab').then((m) => ({ default: m.AnalyticsTab }))
);
const OverviewTab = lazy(() =>
  import('./components/OverviewTab').then((m) => ({ default: m.OverviewTab }))
);
const DataManagementTabs = lazy(() =>
  import('./components/DataManagementTabs').then((m) => ({ default: m.DataManagementTabs }))
);
const ExchangesTab = lazy(() =>
  import('./components/ExchangesTab').then((m) => ({ default: m.ExchangesTab }))
);

type TabKey =
  | 'overview'
  | 'pending'
  | 'listings'
  | 'users'
  | 'reports'
  | 'exchanges'
  | 'ai_cycles'
  | 'analytics'
  | 'audit'
  | 'health';

const MOROCCAN_CITIES = [
  { id: 1, name: 'Meknès', ar: 'مكناس' },
  { id: 2, name: 'Fès', ar: 'فاس' },
  { id: 3, name: 'Rabat', ar: 'الرباط' },
  { id: 4, name: 'Casablanca', ar: 'الدار البيضاء' },
  { id: 5, name: 'Marrakech', ar: 'مراكش' },
  { id: 6, name: 'Tanger', ar: 'طنجة' },
  { id: 7, name: 'Agadir', ar: 'أكادير' },
  { id: 8, name: 'Oujda', ar: 'وجدة' },
  { id: 9, name: 'Kénitra', ar: 'القنيطرة' },
  { id: 10, name: 'Tétouan', ar: 'تطوان' },
];

const CAT_AR: Record<string, string> = {
  Vêtements: 'ملابس',
  Électronique: 'إلكترونيات',
  Maison: 'منزل',
  Sport: 'رياضة',
  Livres: 'كتب',
  Bricolage: 'أدوات',
  Autre: 'أخرى',
};

const CITY_AR: Record<string, string> = Object.fromEntries(
  MOROCCAN_CITIES.map((c) => [c.name, c.ar]),
);

export default function App() {
  const [token, setTokenState] = useState<string>(getToken());
  const [apiUrl, setApiUrlState] = useState<string>(getApiBase());
  const [dark, setDark] = useState<boolean>(
    () => localStorage.getItem('trocly_admin_dark') === 'true',
  );
  const [lang, setLang] = useState<'fr' | 'ar'>(
    () => (localStorage.getItem('trocly_admin_lang') === 'ar' ? 'ar' : 'fr'),
  );
  useEffect(() => {
    localStorage.setItem('trocly_admin_dark', String(dark));
  }, [dark]);
  useEffect(() => {
    localStorage.setItem('trocly_admin_lang', lang);
  }, [lang]);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  // Login state
  const [loginMode, setLoginMode] = useState<'admin' | 'otp'>('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Data state
  const [loading, setLoading] = useState(false);
  const [translatingAll, setTranslatingAll] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);
  const [dashboard, setDashboard] = useState<any>(null);
  const [categories, setCategories] = useState<Array<{ category: string; count: number }>>([]);
  const [topUsers, setTopUsers] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [reportFilter, setReportFilter] = useState<'all' | 'pending' | 'resolved'>('all');
  const [listings, setListings] = useState<any[]>([]);
  const [pendingListings, setPendingListings] = useState<any[]>([]);
  const [listingSearch, setListingSearch] = useState('');
  const [listingStatusFilter, setListingStatusFilter] = useState('all');
  const [users, setUsers] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [exchanges, setExchanges] = useState<any[]>([]);
  const [aiCycles, setAiCycles] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [health, setHealth] = useState<any>(null);

  // Modals state
  const [inspectListing, setInspectListing] = useState<any | null>(null);
  const [rejectModalListing, setRejectModalListing] = useState<any | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [userForm, setUserForm] = useState({
    displayName: '',
    email: '',
    password: '',
    whatsappNumber: '',
    cityId: 1,
    role: 'user',
    whatsappVerified: true,
    isActive: true,
  });
  const [userSaving, setUserSaving] = useState(false);

  const isAr = lang === 'ar';

  const showToast = (msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3800);
  };

  const resolvePhotoUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${getApiBase()}${url}`;
  };

  const loadAll = async () => {
    if (!getToken()) return;
    setLoading(true);
    try {
      const [dash, cats, top, reps, lsts, pend, usrs, exs, hlth, aiCyc, auds] = await Promise.all([
        adminApi.getDashboard().catch(() => null),
        adminApi.getPopularCategories().catch(() => []),
        adminApi.getTopUsers().catch(() => []),
        adminApi.getReports().catch(() => []),
        adminApi.getListings().catch(() => []),
        adminApi.getPendingListings().catch(() => []),
        adminApi.getUsers().catch(() => []),
        adminApi.getExchanges().catch(() => []),
        adminApi.getSystemHealth().catch(() => null),
        adminApi.getAiAndCycles().catch(() => null),
        adminApi.getAuditLogs().catch(() => []),
      ]);
      setDashboard(dash);
      setCategories(cats || []);
      setTopUsers(top || []);
      setReports(reps || []);
      setListings(lsts || []);
      setPendingListings(pend || []);
      setUsers(usrs || []);
      setExchanges(exs || []);
      setHealth(hlth);
      setAiCycles(aiCyc);
      setAuditLogs(auds || []);
    } catch (e: any) {
      showToast(e?.message || 'Erreur de chargement', 'err');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadAll();
    }
  }, [token]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      setApiBase(apiUrl);
      const res = await adminApi.login(email, password);
      setToken(res.accessToken);
      setTokenState(res.accessToken);
      showToast(isAr ? 'تم تسجيل دخول المدير بنجاح' : 'Connexion administrateur réussie');
    } catch (err: any) {
      setAuthError(err?.message || 'Échec de connexion');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      setApiBase(apiUrl);
      if (!otpSent) {
        await adminApi.sendOtp(phone);
        setOtpSent(true);
        showToast(isAr ? 'تم إرسال الرمز عبر واتساب' : 'Code OTP envoyé sur WhatsApp');
      } else {
        const res = await adminApi.verifyOtp(phone, otpCode);
        setToken(res.accessToken);
        setTokenState(res.accessToken);
        showToast(isAr ? 'تم الاتصال بنجاح' : 'Connecté via WhatsApp OTP');
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Erreur OTP');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setToken('');
    setTokenState('');
  };

  // ==================== LISTING MODERATION ACTIONS ====================

  const handleApproveListing = async (id: string) => {
    try {
      await adminApi.approveListing(id);
      showToast(
        isAr
          ? 'تمت الموافقة على الإعلان ونشره بنجاح'
          : 'Annonce approuvée, traduite en arabe et publiée !',
      );
      if (inspectListing?.id === id) setInspectListing(null);
      loadAll();
    } catch (e: any) {
      showToast(e?.message || 'Erreur', 'err');
    }
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModalListing) return;
    try {
      await adminApi.rejectListing(rejectModalListing.id, rejectReason);
      showToast(
        isAr ? 'تم رفض الإعلان وإشعار صاحبه' : 'Annonce refusée et propriétaire notifié.',
      );
      setRejectModalListing(null);
      setRejectReason('');
      if (inspectListing?.id === rejectModalListing.id) setInspectListing(null);
      loadAll();
    } catch (err: any) {
      showToast(err?.message || 'Erreur', 'err');
    }
  };

  const handleListingStatus = async (id: string, status: string) => {
    try {
      await adminApi.updateListingStatus(id, status);
      showToast(
        isAr
          ? 'تم تحديث حالة الإعلان'
          : status === 'active'
            ? 'Annonce activée'
            : 'Annonce archivée',
      );
      loadAll();
    } catch (e: any) {
      showToast(e?.message || 'Erreur', 'err');
    }
  };

  const handleDeleteListing = async (item: any) => {
    const ok = window.confirm(
      isAr
        ? `هل تريد حذف الإعلان « ${item.title} » نهائياً؟`
        : `Supprimer définitivement l'annonce « ${item.title} » ? Cette action est irréversible.`,
    );
    if (!ok) return;
    try {
      await adminApi.deleteListing(item.id);
      showToast(isAr ? 'تم حذف الإعلان نهائياً' : 'Annonce supprimée définitivement.');
      if (inspectListing?.id === item.id) setInspectListing(null);
      loadAll();
    } catch (e: any) {
      showToast(e?.message || 'Erreur', 'err');
    }
  };

  const handleTranslateAll = async () => {
    setTranslatingAll(true);
    try {
      const res = await adminApi.translateAllListings();
      showToast(
        isAr
          ? `تمت ترجمة ${res.translatedCount} إعلان(ات) إلى العربية`
          : `${res.translatedCount} annonce(s) traduite(s) automatiquement en arabe !`,
      );
      loadAll();
    } catch (e: any) {
      showToast(e?.message || 'Erreur traduction', 'err');
    } finally {
      setTranslatingAll(false);
    }
  };

  // ==================== USER CRUD ACTIONS ====================

  const openCreateUserModal = () => {
    setEditingUser(null);
    setUserForm({
      displayName: '',
      email: '',
      password: '',
      whatsappNumber: '',
      cityId: 1,
      role: 'user',
      whatsappVerified: true,
      isActive: true,
    });
    setUserModalOpen(true);
  };

  const openEditUserModal = (u: any) => {
    setEditingUser(u);
    setUserForm({
      displayName: u.displayName || '',
      email: u.email || '',
      password: '',
      whatsappNumber: u.whatsappNumber || '',
      cityId: u.cityId || 1,
      role: u.role || 'user',
      whatsappVerified: u.whatsappVerified !== false,
      isActive: u.isActive !== false,
    });
    setUserModalOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserSaving(true);
    try {
      if (editingUser) {
        const payload: any = {
          displayName: userForm.displayName,
          email: userForm.email,
          whatsappNumber: userForm.whatsappNumber,
          cityId: Number(userForm.cityId),
          role: userForm.role,
          whatsappVerified: userForm.whatsappVerified,
          isActive: userForm.isActive,
        };
        if (userForm.password.trim().length >= 6) {
          payload.password = userForm.password.trim();
        }
        await adminApi.updateUser(editingUser.id, payload);
        showToast(isAr ? 'تم تحديث المستخدم بنجاح' : 'Utilisateur mis à jour avec succès.');
      } else {
        await adminApi.createUser({
          displayName: userForm.displayName,
          email: userForm.email,
          password: userForm.password,
          whatsappNumber: userForm.whatsappNumber,
          cityId: Number(userForm.cityId),
          role: userForm.role,
          whatsappVerified: userForm.whatsappVerified,
        });
        showToast(isAr ? 'تم إنشاء المستخدم بنجاح' : 'Nouvel utilisateur ajouté avec succès !');
      }
      setUserModalOpen(false);
      loadAll();
    } catch (err: any) {
      showToast(err?.message || 'Erreur sauvegarde utilisateur', 'err');
    } finally {
      setUserSaving(false);
    }
  };

  const handleToggleSuspendUser = async (u: any) => {
    try {
      await adminApi.updateUser(u.id, { isActive: u.isActive === false });
      showToast(
        u.isActive === false
          ? isAr
            ? 'تم إعادة تفعيل الحساب'
            : `Compte de ${u.displayName} réactivé.`
          : isAr
            ? 'تم تعليق الحساب'
            : `Compte de ${u.displayName} suspendu.`,
      );
      loadAll();
    } catch (e: any) {
      showToast(e?.message || 'Erreur', 'err');
    }
  };

  const handleDeleteUser = async (u: any) => {
    const ok = window.confirm(
      isAr
        ? `هل تريد حذف المستخدم « ${u.displayName} » وكل إعلاناته نهائياً؟`
        : `Supprimer définitivement l'utilisateur « ${u.displayName} » et toutes ses données ?`,
    );
    if (!ok) return;
    try {
      await adminApi.deleteUser(u.id);
      showToast(isAr ? 'تم حذف المستخدم بنجاح' : `Utilisateur « ${u.displayName} » supprimé.`);
      loadAll();
    } catch (e: any) {
      showToast(e?.message || 'Erreur', 'err');
    }
  };

  // ==================== REPORT ACTIONS ====================

  const handleResolveReport = async (id: string, archiveListing: boolean) => {
    try {
      await adminApi.resolveReport(
        id,
        archiveListing,
        archiveListing ? 'Annonce archivée par modération web' : 'Classé sans suite',
      );
      showToast(
        archiveListing
          ? 'Signalement résolu et annonce archivée'
          : 'Signalement marqué comme résolu',
      );
      loadAll();
    } catch (e: any) {
      showToast(e?.message || 'Erreur', 'err');
    }
  };

  // ==================== FILTERS ====================

  const filteredReports = useMemo(() => {
    if (reportFilter === 'all') return reports;
    return reports.filter((r) => r.status === reportFilter);
  }, [reports, reportFilter]);

  const filteredListings = useMemo(() => {
    return listings.filter((l) => {
      if (listingStatusFilter !== 'all' && l.status !== listingStatusFilter) return false;
      if (!listingSearch.trim()) return true;
      const q = listingSearch.toLowerCase();
      return (
        (l.title || '').toLowerCase().includes(q) ||
        (l.titleAr || '').toLowerCase().includes(q) ||
        (l.category || '').toLowerCase().includes(q) ||
        (l.city || '').toLowerCase().includes(q) ||
        (l.ownerName || '').toLowerCase().includes(q)
      );
    });
  }, [listings, listingSearch, listingStatusFilter]);

  const filteredUsers = useMemo(() => {
    if (!userSearch.trim()) return users;
    const q = userSearch.toLowerCase();
    return users.filter(
      (u) =>
        (u.displayName || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.whatsappNumber || '').toLowerCase().includes(q) ||
        (u.city || '').toLowerCase().includes(q),
    );
  }, [users, userSearch]);

  const meetingPieData = useMemo(() => {
    if (!dashboard?.meetings) return [];
    const m = dashboard.meetings;
    return [
      { name: isAr ? 'مؤكد QR' : 'Validés QR', value: m.validated || 0 },
      { name: isAr ? 'مقبول' : 'Acceptés', value: m.accepted || 0 },
      { name: isAr ? 'مقترح' : 'Proposés', value: m.proposed || 0 },
      { name: isAr ? 'ملغى' : 'Annulés', value: m.cancelled || 0 },
    ].filter((d) => d.value > 0);
  }, [dashboard, isAr]);

  const statusBadge = (status: string) => {
    switch (status) {
      case 'pending_review':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-600">
            <AlertTriangle className="h-3 w-3" />
            {isAr ? 'قيد المراجعة' : 'En attente'}
          </span>
        );
      case 'active':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-600">
            <CheckCircle2 className="h-3 w-3" />
            {isAr ? 'منشور' : 'Actif'}
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs font-bold text-red-500">
            <XCircle className="h-3 w-3" />
            {isAr ? 'مرفوض' : 'Refusé'}
          </span>
        );
      case 'exchanged':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-bold text-indigo-500">
            {isAr ? 'تم التبادل' : 'Échangé'}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-stone-500/15 px-2.5 py-0.5 text-xs font-bold text-stone-500">
            {isAr ? 'مؤرشف' : 'Archivé'}
          </span>
        );
    }
  };

  // ==================== LOGIN SCREEN ====================
  if (!token) {
    return (
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className={`min-h-screen flex items-center justify-center p-6 transition-colors ${
          dark ? 'bg-[#12100E] text-[#FAF5F0]' : 'bg-[#FAF5F0] text-[#181512]'
        }`}
      >
        <div
          className={`w-full max-w-md rounded-3xl p-8 shadow-2xl border ${
            dark ? 'bg-[#1E1A17] border-white/10' : 'bg-white border-black/5'
          }`}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-extrabold tracking-tight">
                  trocly<span className="text-[#EB764E]">.</span>
                </span>
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EB764E]/15 text-[#EB764E]">
                  Admin Web
                </span>
              </div>
              <p className="text-sm opacity-70 mt-1">
                {isAr
                  ? 'لوحة التحكم ومراجعة الإعلانات وإدارة الأعضاء'
                  : 'Back-office, validation avant publication & gestion membres'}
              </p>
            </div>
            <div className="flex gap-1.5">
              <button
                onClick={() => setLang(isAr ? 'fr' : 'ar')}
                className="p-2 rounded-xl border border-black/10 hover:bg-[#EB764E]/10"
                title="Langue"
              >
                <Globe className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDark(!dark)}
                className="p-2 rounded-xl border border-black/10 hover:bg-[#EB764E]/10"
                title="Thème"
              >
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="mb-5">
            <label className="text-xs font-semibold opacity-70 block mb-1.5">
              {isAr ? 'خادم API' : 'Serveur API cible'}
            </label>
            <div className="flex gap-2 mb-2">
              <button
                type="button"
                onClick={() => setApiUrlState(LIVE_API_URL)}
                className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold border transition ${
                  apiUrl === LIVE_API_URL
                    ? 'bg-[#EB764E] text-white border-[#EB764E]'
                    : 'border-black/10 opacity-75'
                }`}
              >
                Cloud Railway
              </button>
              <button
                type="button"
                onClick={() => setApiUrlState(LOCAL_API_URL)}
                className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold border transition ${
                  apiUrl === LOCAL_API_URL
                    ? 'bg-[#EB764E] text-white border-[#EB764E]'
                    : 'border-black/10 opacity-75'
                }`}
              >
                Localhost:3000
              </button>
            </div>
            <input
              value={apiUrl}
              onChange={(e) => setApiUrlState(e.target.value)}
              className={`w-full px-3.5 py-2 rounded-xl text-xs border outline-none ${
                dark
                  ? 'bg-black/30 border-white/10 text-white'
                  : 'bg-[#FAF5F0] border-black/10'
              }`}
            />
          </div>

          <div className="flex rounded-xl p-1 bg-black/5 mb-5">
            <button
              type="button"
              onClick={() => setLoginMode('admin')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                loginMode === 'admin'
                  ? 'bg-white text-[#181512] shadow-sm'
                  : 'opacity-70'
              }`}
            >
              {isAr ? 'بريد المدير' : 'Compte Admin'}
            </button>
            <button
              type="button"
              onClick={() => setLoginMode('otp')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                loginMode === 'otp'
                  ? 'bg-white text-[#181512] shadow-sm'
                  : 'opacity-70'
              }`}
            >
              WhatsApp OTP
            </button>
          </div>

          {loginMode === 'admin' ? (
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="text-xs font-semibold opacity-75 block mb-1">
                  {isAr ? 'البريد الإلكتروني' : 'E-mail administrateur'}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@trocly.ma"
                  autoComplete="username"
                  required
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none focus:border-[#EB764E] ${
                    dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
                  }`}
                />
              </div>
              <div>
                <label className="text-xs font-semibold opacity-75 block mb-1">
                  {isAr ? 'كلمة المرور' : 'Mot de passe'}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none focus:border-[#EB764E] ${
                    dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
                  }`}
                />
              </div>
              {authError && (
                <div className="p-3 rounded-xl bg-red-500/10 text-red-500 text-xs font-medium">
                  {authError}
                </div>
              )}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-2xl bg-[#EB764E] hover:bg-[#d9653e] text-white font-bold text-sm shadow-lg shadow-[#EB764E]/25 transition disabled:opacity-60"
              >
                {authLoading
                  ? isAr
                    ? 'جارٍ الاتصال...'
                    : 'Connexion...'
                  : isAr
                    ? 'دخول إلى لوحة الإدارة'
                    : 'Accéder au panneau Admin'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold opacity-75 block mb-1">
                  {isAr ? 'رقم واتساب المغربي' : 'Numéro WhatsApp (+212)'}
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="06XXXXXXXX"
                  required
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none ${
                    dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
                  }`}
                />
              </div>
              {otpSent && (
                <div>
                  <label className="text-xs font-semibold opacity-75 block mb-1">
                    {isAr ? 'رمز التحقق (6 أرقام)' : 'Code OTP (6 chiffres)'}
                  </label>
                  <input
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    required
                    className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none ${
                      dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
                    }`}
                  />
                </div>
              )}
              {authError && (
                <div className="p-3 rounded-xl bg-red-500/10 text-red-500 text-xs font-medium">
                  {authError}
                </div>
              )}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-2xl bg-[#EB764E] hover:bg-[#d9653e] text-white font-bold text-sm shadow-lg shadow-[#EB764E]/25 transition"
              >
                {otpSent
                  ? isAr
                    ? 'تأكيد الرمز'
                    : 'Valider le code OTP'
                  : isAr
                    ? 'إرسال رمز واتساب'
                    : 'Envoyer le code WhatsApp'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }
  // ==================== AUTHENTICATED DASHBOARD ====================
  const navItems: Array<{ key: TabKey; label: string; icon: any; badge?: number; urgent?: boolean }> = [
    { key: 'overview', label: isAr ? 'نظرة عامة' : "Vue d'ensemble", icon: LayoutDashboard },
    {
      key: 'pending',
      label: isAr ? 'مراجعة الإعلانات' : 'Validation Pubs',
      icon: ClipboardCheck,
      badge: pendingListings.length,
      urgent: pendingListings.length > 0,
    },
    { key: 'listings', label: isAr ? 'كل الإعلانات' : 'Annonces', icon: Package, badge: listings.length },
    { key: 'users', label: isAr ? 'المستخدمون' : 'Membres', icon: Users, badge: users.length },
    {
      key: 'reports',
      label: isAr ? 'البلاغات' : 'Signalements',
      icon: ShieldAlert,
      badge: reports.filter((r) => r.status === 'pending').length,
      urgent: reports.filter((r) => r.status === 'pending').length > 0,
    },
    { key: 'exchanges', label: isAr ? 'المواعيد QR' : 'RDV & QR', icon: QrCode },
    {
      key: 'ai_cycles',
      label: isAr ? 'الذكاء والدورات 3' : 'IA & Cycles 3',
      icon: Sparkles,
      badge: (aiCycles?.detectedCycles?.length || 0) + (aiCycles?.activeCycles?.length || 0),
    },
    {
      key: 'analytics',
      label: isAr ? 'التحليلات' : 'Analytics',
      icon: TrendingUp,
    },
    {
      key: 'audit',
      label: isAr ? 'سجل التدقيق' : 'Audit Admin',
      icon: Shield,
      badge: auditLogs.length,
    },
    { key: 'health', label: isAr ? 'التشخيص' : 'Diagnostic', icon: Activity },
  ];

  const cardBg = dark
    ? 'bg-[#1D1916] border-white/10 text-[#FAF5F0]'
    : 'bg-white border-black/5 text-[#181512]';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`min-h-screen flex transition-colors ${
        dark ? 'bg-[#12100E] text-[#FAF5F0]' : 'bg-[#FAF5F0] text-[#181512]'
      }`}
    >
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold text-white flex items-center gap-2 ${
            toast.type === 'err' ? 'bg-red-600' : 'bg-[#181512]'
          }`}
        >
          {toast.type === 'err' ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4 text-[#EB764E]" />}
          {toast.msg}
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-[#181512] text-[#FAF5F0] flex flex-col justify-between p-5 border-r border-white/5">
        <div>
          <div className="flex items-center justify-between px-2 mb-8">
            <span className="text-2xl font-extrabold tracking-tight">
              trocly<span className="text-[#EB764E]">.</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EB764E]/20 text-[#EB764E]">
              ADMIN
            </span>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setActiveTab(item.key)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition ${
                    active
                      ? 'bg-[#EB764E] text-white shadow-lg shadow-[#EB764E]/25'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        active
                          ? 'bg-white/25 text-white'
                          : item.urgent
                            ? 'bg-amber-500 text-[#181512]'
                            : 'bg-white/15 text-white/90'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-white/10">
          <div className="px-3 py-2 rounded-2xl bg-white/5 text-[11px] text-white/60 truncate">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 mr-1.5" />
            {getApiBase().replace(/^https?:\/\//, '')}
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-sm font-semibold text-red-300 hover:bg-red-500/15 transition"
          >
            <LogOut className="w-4 h-4" />
            {isAr ? 'تسجيل الخروج' : 'Déconnexion'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <ErrorBoundary isAr={isAr} onReset={() => loadAll()}>
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              {navItems.find((n) => n.key === activeTab)?.label}
            </h1>
            <p className="text-xs opacity-65 mt-0.5">
              {isAr
                ? 'الإشراف المباشر على منصة تروكلي المغرب (مقايضة 100% مجانية)'
                : 'Supervision en temps réel · Trocly Maroc (100 % troc, modération active)'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(isAr ? 'fr' : 'ar')}
              className={`px-3.5 py-2 rounded-2xl text-xs font-bold border flex items-center gap-1.5 ${cardBg}`}
            >
              <Globe className="w-3.5 h-3.5 text-[#EB764E]" />
              {isAr ? 'Français' : 'العربية'}
            </button>
            <button
              onClick={() => setDark(!dark)}
              className={`p-2.5 rounded-2xl border ${cardBg}`}
              title="Mode sombre / clair"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={loadAll}
              disabled={loading}
              className="px-4 py-2 rounded-2xl bg-[#EB764E] hover:bg-[#d9653e] text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#EB764E]/20"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              {isAr ? 'تحديث' : 'Actualiser'}
            </button>
          </div>
        </header>

        {/* Pending Listings Alert Banner */}
        {pendingListings.length > 0 && activeTab !== 'pending' && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ClipboardCheck className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="text-sm font-bold text-amber-700 dark:text-amber-400">
                  {isAr
                    ? `${pendingListings.length} إعلان(ات) تنتظر مراجعتك قبل النشر`
                    : `${pendingListings.length} annonce(s) en attente de validation avant publication`}
                </p>
                <p className="text-xs opacity-75">
                  {isAr
                    ? 'افحص الصور والتفاصيل ووافق أو ارفض بنقرة واحدة.'
                    : 'Examinez les photos et détails avant de les rendre visibles sur le fil public.'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('pending')}
              className="px-4 py-2 rounded-xl bg-amber-500 text-[#181512] font-bold text-xs hover:bg-amber-400 transition"
            >
              {isAr ? 'مراجعة الآن' : 'Examiner maintenant'}
            </button>
          </div>
        )}

        {/* ==================== TAB: OVERVIEW ==================== */}
        {activeTab === 'overview' && (
          <ErrorBoundary isAr={isAr} onReset={() => loadAll()}>
            <Suspense fallback={<div className="p-8 text-center text-sm opacity-60">Loading…</div>}>
              <OverviewTab
                dashboard={dashboard}
                pendingListings={pendingListings}
                users={users}
                categories={categories}
                meetingPieData={meetingPieData}
                topUsers={topUsers}
                dark={dark}
                isAr={isAr}
                cardBg={cardBg}
                onNavigate={(tab) => setActiveTab(tab as TabKey)}
              />
            </Suspense>
          </ErrorBoundary>
        )}

        {['pending', 'listings', 'users', 'reports'].includes(activeTab) && (
          <ErrorBoundary isAr={isAr} onReset={() => loadAll()}>
            <Suspense fallback={<div className="p-8 text-center text-sm opacity-60">Loading?</div>}>
              <DataManagementTabs
                activeTab={activeTab as 'pending' | 'listings' | 'users' | 'reports'}
                isAr={isAr}
                cardBg={cardBg}
                pendingListings={pendingListings}
                categoryArabic={CAT_AR}
                cityArabic={CITY_AR}
                resolvePhotoUrl={resolvePhotoUrl}
                statusBadge={statusBadge}
                handleApproveListing={handleApproveListing}
                setRejectModalListing={setRejectModalListing}
                setRejectReason={setRejectReason}
                setInspectListing={setInspectListing}
                handleDeleteListing={handleDeleteListing}
                listingSearch={listingSearch}
                setListingSearch={setListingSearch}
                listingStatusFilter={listingStatusFilter}
                setListingStatusFilter={setListingStatusFilter}
                handleTranslateAll={handleTranslateAll}
                translatingAll={translatingAll}
                filteredListings={filteredListings}
                handleListingStatus={handleListingStatus}
                userSearch={userSearch}
                setUserSearch={setUserSearch}
                filteredUsers={filteredUsers}
                openCreateUserModal={openCreateUserModal}
                openEditUserModal={openEditUserModal}
                handleToggleSuspendUser={handleToggleSuspendUser}
                handleDeleteUser={handleDeleteUser}
                reportFilter={reportFilter}
                setReportFilter={setReportFilter}
                filteredReports={filteredReports}
                handleResolveReport={handleResolveReport}
              />
            </Suspense>
          </ErrorBoundary>
        )}

        {/* ==================== TAB: EXCHANGES / MEETINGS ==================== */}
        {activeTab === 'exchanges' && (
          <ErrorBoundary isAr={isAr} onReset={() => loadAll()}>
            <Suspense fallback={<div className="p-8 text-center text-sm opacity-60">Loading…</div>}>
              <ExchangesTab exchanges={exchanges} cardBg={cardBg} isAr={isAr} />
            </Suspense>
          </ErrorBoundary>
        )}

        {/* ==================== TAB: AI MODERATION & 3-WAY CYCLES ==================== */}
        {activeTab === 'ai_cycles' && (
          <ErrorBoundary isAr={isAr} onReset={() => loadAll()}>
            <Suspense fallback={<div className="p-8 text-center text-sm opacity-60">Loading…</div>}>
              <AiCyclesTab
                aiCycles={aiCycles}
                health={health}
                isAr={isAr}
                cardBg={cardBg}
              />
            </Suspense>
          </ErrorBoundary>
        )}

        {/* ==================== TAB: ANALYTICS ==================== */}
        {activeTab === 'analytics' && (
          <ErrorBoundary isAr={isAr} onReset={() => loadAll()}>
            <Suspense fallback={<div className="p-8 text-center text-sm opacity-60">Loading…</div>}>
              <AnalyticsTab
                listings={listings}
                users={users}
                cycles={[
                  ...(Array.isArray(aiCycles?.activeCycles) ? aiCycles.activeCycles : []),
                  ...(Array.isArray(aiCycles?.detectedCycles) ? aiCycles.detectedCycles : []),
                ]}
                exchanges={exchanges}
                dark={dark}
                isAr={isAr}
              />
            </Suspense>
          </ErrorBoundary>
        )}

        {/* ==================== TAB: AUDIT LOGS ==================== */}
        {activeTab === 'audit' && (
          <ErrorBoundary isAr={isAr} onReset={() => loadAll()}>
            <Suspense fallback={<div className="p-8 text-center text-sm opacity-60">Loading…</div>}>
              <AuditLogsTab
                auditLogs={auditLogs}
                isAr={isAr}
                cardBg={cardBg}
              />
            </Suspense>
          </ErrorBoundary>
        )}

        {/* ==================== TAB: SYSTEM HEALTH ==================== */}
        {activeTab === 'health' && (
          <ErrorBoundary isAr={isAr} onReset={() => loadAll()}>
            <Suspense fallback={<div className="p-8 text-center text-sm opacity-60">Loading…</div>}>
              <SystemHealthTab
                health={health}
                pendingListingsCount={pendingListings.length}
                isAr={isAr}
                cardBg={cardBg}
              />
            </Suspense>
          </ErrorBoundary>
        )}
        </ErrorBoundary>
      </main>

      {/* ==================== MODAL: INSPECT LISTING ==================== */}
      {inspectListing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-2xl rounded-3xl p-6 border max-h-[90vh] overflow-y-auto ${cardBg}`}>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  {statusBadge(inspectListing.status)}
                  <span className="text-xs opacity-60">
                    {new Date(inspectListing.createdAt).toLocaleString()}
                  </span>
                </div>
                <h2 className="text-xl font-extrabold">{inspectListing.title}</h2>
                {inspectListing.titleAr && (
                  <p className="text-sm text-[#EB764E] font-bold mt-0.5" dir="rtl">
                    {inspectListing.titleAr}
                  </p>
                )}
              </div>
              <button
                onClick={() => setInspectListing(null)}
                className="p-2 rounded-xl bg-black/5 hover:bg-black/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {inspectListing.photos?.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-4">
                {inspectListing.photos.map((p: string, i: number) => (
                  <img
                    key={i}
                    src={resolvePhotoUrl(p)}
                    alt=""
                    className="w-full h-36 object-cover rounded-2xl border border-black/5"
                  />
                ))}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-xl bg-[#EB764E]/15 text-[#EB764E] font-bold">
                  {inspectListing.category}
                </span>
                <span className="px-3 py-1 rounded-xl bg-black/5 font-bold">
                  {inspectListing.city}
                </span>
                <span className="px-3 py-1 rounded-xl bg-black/5 font-bold">
                  État : {inspectListing.condition}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-black/[0.03]">
                <p className="font-bold opacity-60 mb-1">Description (FR)</p>
                <p className="leading-relaxed">
                  {inspectListing.description || 'Aucune description.'}
                </p>
                {inspectListing.descriptionAr && (
                  <div className="mt-3 pt-3 border-t border-black/5" dir="rtl">
                    <p className="font-bold opacity-60 mb-1">الوصف (AR)</p>
                    <p className="leading-relaxed">{inspectListing.descriptionAr}</p>
                  </div>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-black/[0.03]">
                <p className="font-bold opacity-60 mb-1">Propriétaire</p>
                <p className="font-bold">{inspectListing.ownerName}</p>
                <p className="opacity-70">
                  {inspectListing.ownerPhone} {inspectListing.ownerEmail ? `· ${inspectListing.ownerEmail}` : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-black/10">
              {inspectListing.status !== 'active' && (
                <button
                  onClick={() => handleApproveListing(inspectListing.id)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  {isAr ? 'موافقة ونشر' : 'Approuver & Publier'}
                </button>
              )}
              <button
                onClick={() => {
                  setRejectModalListing(inspectListing);
                  setRejectReason('');
                }}
                className="py-2.5 px-4 rounded-xl bg-amber-500/15 text-amber-700 text-xs font-bold"
              >
                {isAr ? 'رفض مع سبب' : 'Refuser avec motif'}
              </button>
              <button
                onClick={() => handleDeleteListing(inspectListing)}
                className="py-2.5 px-4 rounded-xl bg-red-600 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {isAr ? 'حذف' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: REJECT REASON ==================== */}
      {rejectModalListing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleConfirmReject} className={`w-full max-w-md rounded-3xl p-6 border ${cardBg}`}>
            <h3 className="font-extrabold text-base mb-1">
              {isAr ? 'رفض الإعلان' : "Refuser l'annonce"}
            </h3>
            <p className="text-xs opacity-65 mb-4">{rejectModalListing.title}</p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              placeholder={
                isAr
                  ? 'اكتب سبب الرفض (صور غير واضحة، محتوى مخالف...)'
                  : 'Motif du refus (photos floues, objet interdit, doublon...)'
              }
              className={`w-full p-3 rounded-2xl border text-xs outline-none ${
                dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
              }`}
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => setRejectModalListing(null)}
                className="px-4 py-2 rounded-xl bg-black/5 text-xs font-bold"
              >
                {isAr ? 'إلغاء' : 'Annuler'}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
              >
                {isAr ? 'تأكيد الرفض' : 'Confirmer le refus'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODAL: CREATE / EDIT USER ==================== */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveUser}
            className={`w-full max-w-lg rounded-3xl p-6 border space-y-4 ${cardBg}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base">
                {editingUser
                  ? isAr ? 'تعديل المستخدم' : "Modifier l'utilisateur"
                  : isAr ? 'إضافة مستخدم جديد' : 'Ajouter un nouvel utilisateur'}
              </h3>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="p-2 rounded-xl bg-black/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold opacity-70 block mb-1">
                  {isAr ? 'الاسم الكامل *' : 'Nom complet *'}
                </label>
                <input
                  required
                  value={userForm.displayName}
                  onChange={(e) => setUserForm({ ...userForm, displayName: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none ${
                    dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
                  }`}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold opacity-70 block mb-1">
                  {isAr ? 'رقم واتساب *' : 'WhatsApp (+212) *'}
                </label>
                <input
                  required
                  placeholder="0612345678"
                  value={userForm.whatsappNumber}
                  onChange={(e) => setUserForm({ ...userForm, whatsappNumber: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none ${
                    dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
                  }`}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold opacity-70 block mb-1">
                  {isAr ? 'البريد الإلكتروني' : 'Adresse e-mail'}
                </label>
                <input
                  type="email"
                  placeholder="membre@trocly.ma"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none ${
                    dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
                  }`}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold opacity-70 block mb-1">
                  {editingUser
                    ? isAr ? 'كلمة مرور جديدة (اختياري)' : 'Nouveau mot de passe (optionnel)'
                    : isAr ? 'كلمة المرور (6 أحرف+)' : 'Mot de passe (6 car. min)'}
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none ${
                    dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
                  }`}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold opacity-70 block mb-1">
                  {isAr ? 'المدينة' : 'Ville'}
                </label>
                <select
                  value={userForm.cityId}
                  onChange={(e) => setUserForm({ ...userForm, cityId: Number(e.target.value) })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none ${
                    dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
                  }`}
                >
                  {MOROCCAN_CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isAr ? c.ar : c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold opacity-70 block mb-1">
                  {isAr ? 'الدور' : 'Rôle'}
                </label>
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none ${
                    dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
                  }`}
                >
                  <option value="user">{isAr ? 'عضو عادي' : 'Membre standard'}</option>
                  <option value="admin">{isAr ? 'مدير (Admin)' : 'Administrateur'}</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-5 pt-1">
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={userForm.whatsappVerified}
                  onChange={(e) => setUserForm({ ...userForm, whatsappVerified: e.target.checked })}
                  className="accent-[#EB764E]"
                />
                {isAr ? 'واتساب موثق (بدون OTP)' : 'WhatsApp vérifié (connexion directe)'}
              </label>
              {editingUser && (
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={userForm.isActive}
                    onChange={(e) => setUserForm({ ...userForm, isActive: e.target.checked })}
                    className="accent-[#EB764E]"
                  />
                  {isAr ? 'الحساب نشط' : 'Compte actif'}
                </label>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-black/10">
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-black/5 text-xs font-bold"
              >
                {isAr ? 'إلغاء' : 'Annuler'}
              </button>
              <button
                type="submit"
                disabled={userSaving}
                className="px-5 py-2.5 rounded-xl bg-[#EB764E] hover:bg-[#d9653e] text-white text-xs font-bold disabled:opacity-60"
              >
                {userSaving
                  ? '...'
                  : editingUser
                    ? isAr ? 'حفظ التغييرات' : 'Enregistrer'
                    : isAr ? 'إنشاء المستخدم' : 'Créer le compte'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
