import React, { useEffect, useMemo, useState } from 'react';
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
  Server,
  MessageSquare,
  Bell,
  Cloud,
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
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  adminApi,
  getApiBase,
  getToken,
  LIVE_API_URL,
  LOCAL_API_URL,
  setApiBase,
  setToken,
} from './api';

type TabKey =
  | 'overview'
  | 'pending'
  | 'listings'
  | 'users'
  | 'reports'
  | 'exchanges'
  | 'ai_cycles'
  | 'health';

const CHART_COLORS = ['#EB764E', '#181512', '#F59E0B', '#10B981', '#6366F1', '#EC4899', '#14B8A6'];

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
  const [dark, setDark] = useState(false);
  const [lang, setLang] = useState<'fr' | 'ar'>('fr');
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  // Login state
  const [loginMode, setLoginMode] = useState<'admin' | 'otp'>('admin');
  const [email, setEmail] = useState('admin@trocly.ma');
  const [password, setPassword] = useState('TroclyAdmin2026!');
  const [phone, setPhone] = useState('0675629431');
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
      const [dash, cats, top, reps, lsts, pend, usrs, exs, hlth, aiCyc] = await Promise.all([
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

  // ==================== CSV EXPORTS ====================

  const exportCsv = (filename: string, headers: string[], rows: any[][]) => {
    const csv = [
      headers.join(','),
      ...rows.map((r) =>
        r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','),
      ),
    ].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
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
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
              <KpiCard
                cardBg={cardBg}
                title={isAr ? 'بانتظار الموافقة' : 'À valider'}
                value={dashboard?.listings?.pendingReview ?? pendingListings.length}
                sub={isAr ? 'إعلانات قبل النشر' : 'Avant publication'}
                icon={ClipboardCheck}
                highlight={pendingListings.length > 0}
                onClick={() => setActiveTab('pending')}
              />
              <KpiCard
                cardBg={cardBg}
                title={isAr ? 'الإعلانات النشطة' : 'Annonces actives'}
                value={dashboard?.listings?.active ?? 0}
                sub={`${dashboard?.listings?.total ?? 0} ${isAr ? 'إجمالي' : 'au total'} · ${dashboard?.listings?.exchanged ?? 0} ${isAr ? 'مُتبادَلة' : 'échangées'}`}
                icon={Package}
                onClick={() => setActiveTab('listings')}
              />
              <KpiCard
                cardBg={cardBg}
                title={isAr ? 'الأعضاء المسجلون' : 'Membres inscrits'}
                value={dashboard?.users?.total ?? users.length}
                sub={`${dashboard?.users?.verifiedWhatsapp ?? 0} ${isAr ? 'واتساب موثق' : 'WhatsApp vérifiés'}`}
                icon={Users}
                onClick={() => setActiveTab('users')}
              />
              <KpiCard
                cardBg={cardBg}
                title={isAr ? 'مبادلات QR مؤكدة' : 'Échanges QR validés'}
                value={dashboard?.meetings?.validated ?? 0}
                sub={`${dashboard?.offers?.total ?? 0} ${isAr ? 'عرض تبادل' : 'offres de troc'}`}
                icon={TrendingUp}
                onClick={() => setActiveTab('exchanges')}
              />
              <KpiCard
                cardBg={cardBg}
                title={isAr ? 'بلاغات معلقة' : 'Signalements'}
                value={dashboard?.reports?.pending ?? 0}
                sub={`${dashboard?.reports?.resolved ?? 0} ${isAr ? 'تمت معالجتها' : 'résolus'}`}
                icon={ShieldAlert}
                onClick={() => setActiveTab('reports')}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className={`lg:col-span-2 rounded-3xl p-6 border ${cardBg}`}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold text-sm">
                    {isAr ? 'توزيع الإعلانات حسب الفئة' : 'Répartition des annonces par catégorie'}
                  </h2>
                  <span className="text-xs opacity-60">
                    {categories.length} {isAr ? 'فئات' : 'catégories'}
                  </span>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={categories.map((c) => ({
                        ...c,
                        label: isAr ? CAT_AR[c.category] || c.category : c.category,
                      }))}
                    >
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#EB764E" radius={[10, 10, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className={`rounded-3xl p-6 border ${cardBg}`}>
                <h2 className="font-bold text-sm mb-4">
                  {isAr ? 'حالة مواعيد التبادل QR' : 'Statut des rendez-vous QR'}
                </h2>
                {meetingPieData.length === 0 ? (
                  <div className="h-64 flex items-center justify-center text-xs opacity-60">
                    {isAr ? 'لا توجد مواعيد مسجلة حالياً' : 'Aucun rendez-vous enregistré'}
                  </div>
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={meetingPieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          label
                        >
                          {meetingPieData.map((_, idx) => (
                            <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            <div className={`rounded-3xl p-6 border ${cardBg}`}>
              <h2 className="font-bold text-sm mb-4">
                {isAr ? 'أكثر الأعضاء نشاطاً' : 'Top Membres les plus actifs'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {topUsers.slice(0, 8).map((u) => (
                  <div
                    key={u.id}
                    className={`p-4 rounded-2xl border flex items-center gap-3 ${
                      dark ? 'border-white/10 bg-white/5' : 'border-black/5 bg-[#FAF5F0]/70'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-[#EB764E] text-white font-bold flex items-center justify-center shrink-0">
                      {(u.displayName || 'M')[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{u.displayName}</p>
                      <p className="text-[11px] opacity-65 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {isAr ? CITY_AR[u.city] || u.city : u.city} · {u.listingsCount}{' '}
                        {isAr ? 'إعلان' : 'annonces'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB: PRE-PUBLICATION REVIEW ==================== */}
        {activeTab === 'pending' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm opacity-75">
                {isAr
                  ? 'كل إعلان جديد يُنشر من التطبيق يظهر هنا أولاً لفحصه قبل ظهوره للجميع.'
                  : 'Chaque nouvelle annonce créée depuis l\'application arrive ici pour validation avant publication publique.'}
              </p>
              <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-500/15 text-amber-600">
                {pendingListings.length} {isAr ? 'قيد الانتظار' : 'en attente'}
              </span>
            </div>

            {pendingListings.length === 0 ? (
              <div className={`rounded-3xl p-14 border text-center ${cardBg}`}>
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                <h3 className="font-bold text-base">
                  {isAr ? 'كل الإعلانات تمت مراجعتها!' : 'Aucune annonce en attente !'}
                </h3>
                <p className="text-xs opacity-65 mt-1">
                  {isAr
                    ? 'ستظهر الإعلانات الجديدة هنا تلقائياً فور نشرها من طرف الأعضاء.'
                    : 'Les prochaines publications des membres apparaîtront ici automatiquement.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {pendingListings.map((item) => (
                  <div key={item.id} className={`rounded-3xl p-5 border flex flex-col justify-between gap-4 ${cardBg}`}>
                    <div className="flex gap-4">
                      <div className="w-28 h-28 rounded-2xl overflow-hidden bg-black/5 shrink-0">
                        {item.photos?.[0] ? (
                          <img
                            src={resolvePhotoUrl(item.photos[0])}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center opacity-40">
                            <Package className="w-8 h-8" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-extrabold text-base leading-snug">
                              {isAr && item.titleAr ? item.titleAr : item.title}
                            </h3>
                            {item.titleAr && item.titleAr !== item.title && (
                              <p className="text-xs opacity-60 mt-0.5">
                                {isAr ? item.title : item.titleAr}
                              </p>
                            )}
                          </div>
                          {statusBadge(item.status)}
                        </div>
                        <p className="text-xs opacity-75 mt-2 line-clamp-2">
                          {isAr && item.descriptionAr
                            ? item.descriptionAr
                            : item.description || (isAr ? 'بدون وصف' : 'Aucune description')}
                        </p>
                        <div className="flex flex-wrap gap-1.5 mt-2.5 text-[11px] font-semibold">
                          <span className="px-2 py-0.5 rounded-lg bg-[#EB764E]/15 text-[#EB764E]">
                            {isAr ? CAT_AR[item.category] || item.category : item.category}
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-black/5">
                            {isAr ? CITY_AR[item.city] || item.city : item.city}
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-black/5">
                            {item.ownerName} ({item.ownerPhone})
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-black/5">
                      <button
                        onClick={() => handleApproveListing(item.id)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        {isAr ? 'موافقة ونشر' : 'Approuver & Publier'}
                      </button>
                      <button
                        onClick={() => {
                          setRejectModalListing(item);
                          setRejectReason('');
                        }}
                        className="py-2.5 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 text-xs font-bold flex items-center gap-1.5"
                      >
                        <X className="w-4 h-4" />
                        {isAr ? 'رفض' : 'Refuser'}
                      </button>
                      <button
                        onClick={() => setInspectListing(item)}
                        className="p-2.5 rounded-xl bg-black/5 hover:bg-black/10"
                        title={isAr ? 'فحص كامل' : 'Examiner en détail'}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteListing(item)}
                        className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500"
                        title={isAr ? 'حذف نهائي' : 'Supprimer définitivement'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB: ALL LISTINGS ==================== */}
        {activeTab === 'listings' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <div className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl border min-w-[240px] ${cardBg}`}>
                  <Search className="w-4 h-4 opacity-50" />
                  <input
                    value={listingSearch}
                    onChange={(e) => setListingSearch(e.target.value)}
                    placeholder={isAr ? 'بحث في الإعلانات...' : 'Rechercher une annonce...'}
                    className="bg-transparent text-xs outline-none w-full"
                  />
                </div>
                {['all', 'pending_review', 'active', 'rejected', 'exchanged', 'archived'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setListingStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                      listingStatusFilter === st
                        ? 'bg-[#EB764E] text-white border-[#EB764E]'
                        : `${cardBg} opacity-75`
                    }`}
                  >
                    {st === 'all'
                      ? isAr ? 'الكل' : 'Toutes'
                      : st === 'pending_review'
                        ? isAr ? 'قيد المراجعة' : 'En attente'
                        : st === 'active'
                          ? isAr ? 'منشورة' : 'Actives'
                          : st === 'rejected'
                            ? isAr ? 'مرفوضة' : 'Refusées'
                            : st === 'exchanged'
                              ? isAr ? 'مُتبادَلة' : 'Échangées'
                              : isAr ? 'مؤرشفة' : 'Archivées'}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleTranslateAll}
                  disabled={translatingAll}
                  className="px-3.5 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-60"
                >
                  <Languages className="w-3.5 h-3.5" />
                  {translatingAll
                    ? isAr ? 'جارٍ الترجمة...' : 'Traduction...'
                    : isAr ? 'ترجمة كل الإعلانات للعربية' : 'Traduire tout en Arabe'}
                </button>
                <button
                  onClick={() =>
                    exportCsv(
                      'trocly_annonces.csv',
                      ['ID', 'Titre FR', 'Titre AR', 'Catégorie', 'Ville', 'Statut', 'Membre'],
                      filteredListings.map((l) => [
                        l.id,
                        l.title,
                        l.titleAr || '',
                        l.category,
                        l.city,
                        l.status,
                        l.ownerName,
                      ]),
                    )
                  }
                  className={`px-3.5 py-2 rounded-2xl border text-xs font-bold flex items-center gap-1.5 ${cardBg}`}
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV
                </button>
              </div>
            </div>

            <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-black/5 bg-black/[0.02] text-[11px] uppercase opacity-65">
                    <tr>
                      <th className="p-4">{isAr ? 'الإعلان' : 'Annonce'}</th>
                      <th className="p-4">{isAr ? 'الفئة / المدينة' : 'Catégorie / Ville'}</th>
                      <th className="p-4">{isAr ? 'المالك' : 'Propriétaire'}</th>
                      <th className="p-4">{isAr ? 'الحالة' : 'Statut'}</th>
                      <th className="p-4 text-right">{isAr ? 'إجراءات' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {filteredListings.map((l) => (
                      <tr key={l.id} className="hover:bg-black/[0.02]">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-xl overflow-hidden bg-black/5 shrink-0">
                              {l.photos?.[0] ? (
                                <img
                                  src={resolvePhotoUrl(l.photos[0])}
                                  alt={l.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center opacity-40">
                                  <Package className="w-4 h-4" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 max-w-[260px]">
                              <p className="font-bold truncate">
                                {isAr && l.titleAr ? l.titleAr : l.title}
                              </p>
                              {l.titleAr && l.titleAr !== l.title && (
                                <p className="text-[11px] opacity-55 truncate">
                                  {isAr ? l.title : l.titleAr}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="font-semibold">
                            {isAr ? CAT_AR[l.category] || l.category : l.category}
                          </span>
                          <p className="text-[11px] opacity-60">
                            {isAr ? CITY_AR[l.city] || l.city : l.city}
                          </p>
                        </td>
                        <td className="p-4">
                          <p className="font-semibold">{l.ownerName}</p>
                          <p className="text-[11px] opacity-60">{l.ownerPhone}</p>
                        </td>
                        <td className="p-4">{statusBadge(l.status)}</td>
                        <td className="p-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setInspectListing(l)}
                              className="p-2 rounded-xl bg-black/5 hover:bg-black/10"
                              title={isAr ? 'فحص' : 'Inspecter'}
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {l.status !== 'active' && (
                              <button
                                onClick={() => handleApproveListing(l.id)}
                                className="p-2 rounded-xl bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25"
                                title={isAr ? 'نشر' : 'Approuver / Publier'}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {l.status === 'active' && (
                              <button
                                onClick={() => handleListingStatus(l.id, 'archived')}
                                className="p-2 rounded-xl bg-amber-500/15 text-amber-600 hover:bg-amber-500/25"
                                title={isAr ? 'أرشفة' : 'Archiver'}
                              >
                                <Archive className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteListing(l)}
                              className="p-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20"
                              title={isAr ? 'حذف' : 'Supprimer'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB: USERS CRUD ==================== */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl border min-w-[260px] ${cardBg}`}>
                <Search className="w-4 h-4 opacity-50" />
                <input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder={
                    isAr ? 'بحث بالاسم، البريد أو الهاتف...' : 'Rechercher par nom, e-mail, téléphone...'
                  }
                  className="bg-transparent text-xs outline-none w-full"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    exportCsv(
                      'trocly_membres.csv',
                      ['Nom', 'Email', 'WhatsApp', 'Ville', 'Rôle', 'Statut', 'Annonces', 'Échanges'],
                      filteredUsers.map((u) => [
                        u.displayName,
                        u.email || '',
                        u.whatsappNumber,
                        u.city,
                        u.role,
                        u.isActive ? 'Actif' : 'Suspendu',
                        u.listingsCount,
                        u.exchangesCount,
                      ]),
                    )
                  }
                  className={`px-3.5 py-2 rounded-2xl border text-xs font-bold flex items-center gap-1.5 ${cardBg}`}
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV
                </button>
                <button
                  onClick={openCreateUserModal}
                  className="px-4 py-2 rounded-2xl bg-[#EB764E] hover:bg-[#d9653e] text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#EB764E]/20"
                >
                  <UserPlus className="w-4 h-4" />
                  {isAr ? 'إضافة مستخدم' : 'Ajouter un utilisateur'}
                </button>
              </div>
            </div>

            <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-black/5 bg-black/[0.02] text-[11px] uppercase opacity-65">
                    <tr>
                      <th className="p-4">{isAr ? 'المستخدم' : 'Membre'}</th>
                      <th className="p-4">{isAr ? 'البريد والواتساب' : 'E-mail & WhatsApp'}</th>
                      <th className="p-4">{isAr ? 'المدينة' : 'Ville'}</th>
                      <th className="p-4">{isAr ? 'الدور والحالة' : 'Rôle & Statut'}</th>
                      <th className="p-4">{isAr ? 'النشاط' : 'Activité'}</th>
                      <th className="p-4 text-right">{isAr ? 'إجراءات' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-black/[0.02]">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-full font-bold text-white flex items-center justify-center ${
                                u.role === 'admin' ? 'bg-indigo-600' : 'bg-[#EB764E]'
                              }`}
                            >
                              {(u.displayName || 'U')[0].toUpperCase()}
                            </div>
                            <div>
                              <p className="font-bold">{u.displayName}</p>
                              {u.averageRating && (
                                <p className="text-[11px] text-amber-500 flex items-center gap-0.5">
                                  <Star className="w-3 h-3 fill-amber-500" />
                                  {u.averageRating} ({u.reviewsCount})
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <p className="font-medium">{u.email || <span className="opacity-45">—</span>}</p>
                          <p className="text-[11px] opacity-65 flex items-center gap-1">
                            {u.whatsappNumber}
                            {u.whatsappVerified ? (
                              <span className="text-emerald-600 font-bold">✓</span>
                            ) : (
                              <span className="text-amber-500 font-bold">
                                ({isAr ? 'غير موثق' : 'non vérifié'})
                              </span>
                            )}
                          </p>
                        </td>
                        <td className="p-4">{isAr ? CITY_AR[u.city] || u.city : u.city}</td>
                        <td className="p-4">
                          <div className="flex flex-wrap gap-1.5">
                            {u.role === 'admin' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 font-bold text-[11px]">
                                <Shield className="w-3 h-3" />
                                Admin
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-black/5 font-semibold text-[11px]">
                                {isAr ? 'عضو' : 'Membre'}
                              </span>
                            )}
                            {u.isActive !== false ? (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 font-bold text-[11px]">
                                {isAr ? 'نشط' : 'Actif'}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-500 font-bold text-[11px]">
                                {isAr ? 'معلق' : 'Suspendu'}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <p className="font-semibold">
                            {u.listingsCount} {isAr ? 'إعلانات' : 'annonces'}
                          </p>
                          <p className="text-[11px] opacity-60">
                            {u.exchangesCount} {isAr ? 'مبادلات' : 'échanges'}
                          </p>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => openEditUserModal(u)}
                              className="p-2 rounded-xl bg-black/5 hover:bg-black/10"
                              title={isAr ? 'تعديل' : 'Modifier'}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleToggleSuspendUser(u)}
                              className={`p-2 rounded-xl ${
                                u.isActive !== false
                                  ? 'bg-amber-500/15 text-amber-600 hover:bg-amber-500/25'
                                  : 'bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25'
                              }`}
                              title={
                                u.isActive !== false
                                  ? isAr ? 'تعليق الحساب' : 'Suspendre'
                                  : isAr ? 'إعادة تفعيل' : 'Réactiver'
                              }
                            >
                              {u.isActive !== false ? (
                                <Ban className="w-3.5 h-3.5" />
                              ) : (
                                <RotateCcw className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u)}
                              className="p-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20"
                              title={isAr ? 'حذف المستخدم' : 'Supprimer'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB: REPORTS ==================== */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              {(['all', 'pending', 'resolved'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setReportFilter(f)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border ${
                    reportFilter === f
                      ? 'bg-[#EB764E] text-white border-[#EB764E]'
                      : cardBg
                  }`}
                >
                  {f === 'all'
                    ? isAr ? 'الكل' : 'Tous'
                    : f === 'pending'
                      ? isAr ? 'معلق' : 'En attente'
                      : isAr ? 'معالج' : 'Résolus'}
                </button>
              ))}
            </div>

            {filteredReports.length === 0 ? (
              <div className={`rounded-3xl p-12 border text-center text-sm opacity-65 ${cardBg}`}>
                {isAr ? 'لا توجد بلاغات في هذه الفئة.' : 'Aucun signalement dans cette catégorie.'}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredReports.map((r) => (
                  <div
                    key={r.id}
                    className={`rounded-3xl p-5 border flex flex-wrap items-center justify-between gap-4 ${cardBg}`}
                  >
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-500 text-xs font-bold">
                          {r.type}
                        </span>
                        <span className="text-xs opacity-60">
                          {r.reporter?.displayName || 'Membre'} ·{' '}
                          {new Date(r.createdAt).toLocaleString()}
                        </span>
                      </div>
                      {r.reportedListing && (
                        <p className="text-sm font-bold">
                          {isAr ? 'الإعلان:' : 'Annonce :'} {r.reportedListing.title}
                        </p>
                      )}
                      {r.description && <p className="text-xs opacity-75">{r.description}</p>}
                    </div>
                    {r.status !== 'resolved' ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleResolveReport(r.id, false)}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                        >
                          {isAr ? 'إغلاق البلاغ' : 'Classer résolu'}
                        </button>
                        {r.reportedListing && (
                          <button
                            onClick={() => handleResolveReport(r.id, true)}
                            className="px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
                          >
                            {isAr ? 'حل + أرشفة الإعلان' : 'Résoudre + Archiver'}
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 text-xs font-bold">
                        {isAr ? 'تمت المعالجة' : 'Résolu'}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB: EXCHANGES / MEETINGS ==================== */}
        {activeTab === 'exchanges' && (
          <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-black/5 bg-black/[0.02] text-[11px] uppercase opacity-65">
                  <tr>
                    <th className="p-4">{isAr ? 'الأطراف' : 'Participants'}</th>
                    <th className="p-4">{isAr ? 'المكان' : 'Lieu'}</th>
                    <th className="p-4">{isAr ? 'التاريخ' : 'Date'}</th>
                    <th className="p-4">{isAr ? 'الحالة' : 'Statut'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {exchanges.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-10 text-center opacity-60">
                        {isAr ? 'لا توجد مواعيد حالياً' : 'Aucun rendez-vous enregistré'}
                      </td>
                    </tr>
                  ) : (
                    exchanges.map((m) => (
                      <tr key={m.id}>
                        <td className="p-4 font-bold">
                          {m.initiator?.displayName || '?'} ⇄ {m.responder?.displayName || '?'}
                        </td>
                        <td className="p-4">{m.proposedLocation || '—'}</td>
                        <td className="p-4">
                          {m.scheduledAt ? new Date(m.scheduledAt).toLocaleString() : '—'}
                        </td>
                        <td className="p-4 font-bold uppercase text-[11px]">{m.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB: AI MODERATION & 3-WAY CYCLES ==================== */}
        {activeTab === 'ai_cycles' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className={`rounded-3xl p-5 border ${cardBg}`}>
                <div className="text-xs font-semibold opacity-65">
                  {isAr ? 'محرك الرقابة الذكية' : 'Fournisseur Modération IA'}
                </div>
                <div className="text-lg font-extrabold mt-2 text-[#EB764E]">
                  {aiCycles?.moderation?.activeProvider || health?.llmModeration?.activeProvider || 'Gemini Flash Lite'}
                </div>
                <p className="text-xs opacity-60 mt-1">
                  {aiCycles?.moderation?.totalChecked ?? 0} {isAr ? 'تم فحصها' : 'analysées'} ·{' '}
                  {aiCycles?.moderation?.blockedCount ?? 0} {isAr ? 'محظورة' : 'bloquées en direct'}
                </p>
              </div>
              <div className={`rounded-3xl p-5 border ${cardBg}`}>
                <div className="text-xs font-semibold opacity-65">
                  {isAr ? 'الدورات الثلاثية المكتشفة' : 'Cycles à 3 détectés (A⇄B⇄C)'}
                </div>
                <div className="text-3xl font-extrabold mt-2">
                  {aiCycles?.detectedCycles?.length ?? 0}
                </div>
                <p className="text-xs opacity-60 mt-1">
                  {isAr ? 'خوارزمية الرسوم البيانية الموجهة' : 'Détection par graphe orienté'}
                </p>
              </div>
              <div className={`rounded-3xl p-5 border ${cardBg}`}>
                <div className="text-xs font-semibold opacity-65">
                  {isAr ? 'المقايضات الثلاثية الجارية' : 'Échanges à 3 enregistrés'}
                </div>
                <div className="text-3xl font-extrabold mt-2">
                  {aiCycles?.activeCycles?.length ?? 0}
                </div>
                <p className="text-xs opacity-60 mt-1">
                  {isAr ? 'موافقة ثلاثية + دردشة جماعية' : 'Validation tripartite + chat groupe'}
                </p>
              </div>
            </div>

            {/* Live AI Blocked Attempts */}
            <div className={`rounded-3xl p-6 border ${cardBg}`}>
              <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-500" />
                {isAr ? 'سجل الحظر التلقائي بالذكاء الاصطناعي' : 'Journal récent des blocages IA (Texte & Vision)'}
              </h3>
              {!aiCycles?.moderation?.recentBlocks?.length && !aiCycles?.rejectedListings?.length ? (
                <p className="text-xs opacity-60">
                  {isAr ? 'لا توجد محاولات محظورة مسجلة في هذه الجلسة.' : 'Aucune tentative illicite interceptée durant cette session.'}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {(aiCycles?.moderation?.recentBlocks || []).map((b: any, idx: number) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 flex flex-wrap justify-between gap-2 text-xs">
                      <div>
                        <span className="font-bold uppercase text-red-600 mr-2">[{b.category}]</span>
                        <span className="font-semibold">{b.excerpt}</span>
                        <p className="opacity-75 mt-0.5">{b.reason}</p>
                      </div>
                      <span className="opacity-60 font-mono">{b.provider}</span>
                    </div>
                  ))}
                  {(aiCycles?.rejectedListings || []).map((r: any) => (
                    <div key={r.id} className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-wrap justify-between gap-2 text-xs">
                      <div>
                        <span className="font-bold text-amber-700 mr-2">{r.title}</span>
                        <span className="opacity-70">({r.category} · {r.city} · {r.userName})</span>
                        {r.rejectionReason && <p className="opacity-80 mt-0.5">{r.rejectionReason}</p>}
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 font-bold">Refusée</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3-Way Barter Cycles Table */}
            <div className={`rounded-3xl p-6 border ${cardBg}`}>
              <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#EB764E]" />
                {isAr ? 'مقايضات ثلاثية (A → B → C → A)' : 'Cycles d\'échange à 3 (A → B → C → A)'}
              </h3>
              {!aiCycles?.detectedCycles?.length && !aiCycles?.activeCycles?.length ? (
                <p className="text-xs opacity-60">
                  {isAr ? 'لا توجد دورات مكتشفة حالياً.' : 'Aucun cycle triangulaire actif ou détecté.'}
                </p>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {(aiCycles?.activeCycles || []).map((c: any) => (
                    <div key={c.id} className="p-4 rounded-2xl border border-black/10 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-sm">
                          {c.userA} ({c.listingA}) → {c.userC} ({c.listingC}) → {c.userB} ({c.listingB})
                        </div>
                        <div className="opacity-65 mt-0.5">
                          RDV suggéré : {c.meetingPoint} · Accord {c.acceptedCount}/3
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#EB764E]/15 text-[#EB764E] font-bold uppercase">
                        {c.status} · {c.matchScore}%
                      </span>
                    </div>
                  ))}
                  {(aiCycles?.detectedCycles || []).slice(0, 8).map((d: any) => (
                    <div key={d.cycleKey} className="p-4 rounded-2xl bg-black/[0.02] border border-black/5 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="font-semibold">{d.explanationFr}</div>
                        <div className="opacity-65 mt-0.5">
                          Point équidistant : {d.suggestedMeetingPoint?.name}
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 font-bold">
                        {d.matchScore}% match
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB: SYSTEM HEALTH ==================== */}
        {activeTab === 'health' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <HealthCard
              cardBg={cardBg}
              icon={Server}
              title={isAr ? 'قاعدة البيانات' : 'Base de données'}
              status={health?.database || 'PostgreSQL'}
              detail={`${health?.dbLatencyMs ?? '—'} ms · Node ${health?.nodeVersion || ''}`}
              ok={Boolean(health)}
            />
            <HealthCard
              cardBg={cardBg}
              icon={MessageSquare}
              title="WhatsApp Cloud API"
              status={health?.whatsappConfigured ? 'Actif (OTP 1 fois)' : 'Mode Dev'}
              detail="Meta Graph API v25.0"
              ok={Boolean(health?.whatsappConfigured)}
            />
            <HealthCard
              cardBg={cardBg}
              icon={Bell}
              title="Firebase Push (FCM)"
              status={health?.fcmConfigured ? 'Configuré' : 'Base in-app active'}
              detail="Notifications temps réel"
              ok={Boolean(health?.fcmConfigured)}
            />
            <HealthCard
              cardBg={cardBg}
              icon={Cloud}
              title="Cloudinary Médias"
              status={health?.cloudinaryConfigured ? 'Connecté' : 'Stockage local'}
              detail="Compression & CDN images"
              ok={Boolean(health?.cloudinaryConfigured)}
            />
            <HealthCard
              cardBg={cardBg}
              icon={Sparkles}
              title={isAr ? 'الترجمة التلقائية للعربية' : 'Traduction Arabe Auto'}
              status="Active (FR ⇄ AR)"
              detail={isAr ? 'ترجمة العناوين والأوصاف' : 'Titres, descriptions et souhaits'}
              ok
            />
            <HealthCard
              cardBg={cardBg}
              icon={ClipboardCheck}
              title={isAr ? 'المراجعة قبل النشر' : 'Modération pré-publication'}
              status="Activée"
              detail={`${pendingListings.length} en attente`}
              ok
            />
            <HealthCard
              cardBg={cardBg}
              icon={Shield}
              title={isAr ? 'التدقيق الذكي LLM' : 'LLM Content Moderation'}
              status={health?.llmModeration?.activeProvider || 'Active'}
              detail={`${health?.llmModeration?.totalChecked ?? 0} analysées · ${health?.llmModeration?.blockedCount ?? 0} bloquées`}
              ok
            />
            <HealthCard
              cardBg={cardBg}
              icon={MessageSquare}
              title={isAr ? 'دردشة خارجية فورية' : 'External Real-Time Chat'}
              status={health?.externalChat?.provider || 'firebase-cloud-firestore'}
              detail="Zero Primary-DB Message Storage"
              ok={health?.externalChat?.primaryDbStorage === false}
            />
            <HealthCard
              cardBg={cardBg}
              icon={MapPin}
              title={isAr ? 'نقطة اللقاء المثلى' : 'Optimal Safe Meeting Point'}
              status="Geodesic + OSM Safe Zones"
              detail="Spherical Midpoint & Equidistance"
              ok
            />
            <HealthCard
              cardBg={cardBg}
              icon={Star}
              title={isAr ? 'محرك الرغبات والتوصيات' : 'DB Wishlists & Recs Engine'}
              status={`${health?.wishlistsCount ?? 0} wishlists`}
              detail="PostgreSQL wishlists + Double Coincidence"
              ok
            />
          </div>
        )}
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

function KpiCard({
  cardBg,
  title,
  value,
  sub,
  icon: Icon,
  highlight,
  onClick,
}: {
  cardBg: string;
  title: string;
  value: number | string;
  sub: string;
  icon: any;
  highlight?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-left rounded-3xl p-5 border transition hover:shadow-md ${cardBg} ${
        highlight ? 'ring-2 ring-amber-500/60' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold opacity-65">{title}</span>
        <div
          className={`w-9 h-9 rounded-2xl flex items-center justify-center ${
            highlight ? 'bg-amber-500 text-[#181512]' : 'bg-[#EB764E]/12 text-[#EB764E]'
          }`}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="text-3xl font-extrabold tracking-tight">{value}</div>
      <p className="text-[11px] opacity-60 mt-1">{sub}</p>
    </button>
  );
}

function HealthCard({
  cardBg,
  icon: Icon,
  title,
  status,
  detail,
  ok,
}: {
  cardBg: string;
  icon: any;
  title: string;
  status: string;
  detail: string;
  ok: boolean;
}) {
  return (
    <div className={`rounded-3xl p-5 border ${cardBg}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-2xl bg-[#EB764E]/12 text-[#EB764E] flex items-center justify-center">
          <Icon className="w-5 h-5" />
        </div>
        <span
          className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
            ok ? 'bg-emerald-500/15 text-emerald-600' : 'bg-amber-500/15 text-amber-600'
          }`}
        >
          {status}
        </span>
      </div>
      <h3 className="font-bold text-sm">{title}</h3>
      <p className="text-xs opacity-65 mt-1">{detail}</p>
    </div>
  );
}
