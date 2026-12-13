import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  LayoutDashboard,
  ShieldAlert,
  Package,
  Users,
  QrCode,
  Activity,
  LogOut,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Sun,
  Moon,
  Globe,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  ClipboardCheck,
  X,
  Shield,
  Menu,
} from 'lucide-react';
import {
  adminApi,
  getApiBase,
  getToken,
  isLocalAdminHost,
  setApiBase,
  setToken,
  setUnauthorizedHandler,
} from './api';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginView } from './components/LoginView';
import { AdminModals } from './components/AdminModals';
import {
  CAT_AR,
  CITY_AR,
  MOROCCAN_CITIES,
  VALID_TABS,
  type AdminProfile,
  type TabKey,
  type UserFormState,
} from './types/admin';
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
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);
  useEffect(() => {
    localStorage.setItem('trocly_admin_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);
  const [activeTab, setActiveTab] = useState<TabKey>(() => {
    const hash = window.location.hash.replace(/^#/, '') as TabKey;
    return VALID_TABS.includes(hash) ? hash : 'overview';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const targetHash = `#${activeTab}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [activeTab]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#/, '') as TabKey;
      if (VALID_TABS.includes(hash)) setActiveTab(hash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Login state (zero hardcoded production credentials or personal phone numbers)
  const [loginMode, setLoginMode] = useState<'admin' | 'otp'>('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [currentAdmin, setCurrentAdmin] = useState<AdminProfile | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const canSwitchApi = isLocalAdminHost();

  // Data state
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const queryClient = useQueryClient();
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (rejectModalListing) setRejectModalListing(null);
      else if (inspectListing) setInspectListing(null);
      else if (userModalOpen) setUserModalOpen(false);
      else if (mobileMenuOpen) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rejectModalListing, inspectListing, userModalOpen, mobileMenuOpen]);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [userForm, setUserForm] = useState<UserFormState>({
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
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ msg, type });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3800);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const clearAllSensitiveState = () => {
    setDashboard(null);
    setCategories([]);
    setTopUsers([]);
    setReports([]);
    setListings([]);
    setPendingListings([]);
    setUsers([]);
    setExchanges([]);
    setAiCycles(null);
    setAuditLogs([]);
    setHealth(null);
    setInspectListing(null);
    setRejectModalListing(null);
    setRejectReason('');
    setUserModalOpen(false);
    setEditingUser(null);
    setCurrentAdmin(null);
  };

  useEffect(() => {
    setUnauthorizedHandler((_status, msg) => {
      clearAllSensitiveState();
      setTokenState('');
      setAuthError(
        msg ||
          (isAr
            ? 'انتهت الجلسة أو ليس لديك صلاحية المدير.'
            : 'Session expirée ou accès administrateur refusé.'),
      );
    });
    return () => setUnauthorizedHandler(null);
  }, [isAr]);

  const resolvePhotoUrl = (url?: string) => {
    if (!url) return '';
    const clean = url.trim();
    if (clean.startsWith('/uploads/')) return `${getApiBase()}${clean}`;
    try {
      const parsed = new URL(clean);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString();
      }
    } catch {
      // Fall through to empty string for unsafe protocols (javascript:, data:, etc.)
    }
    return '';
  };

  const adminDataQuery = useQuery({
    queryKey: ['admin-data', token],
    enabled: Boolean(token),
    queryFn: async () => {
      const entries = [
        ['dashboard', adminApi.getDashboard()],
        ['categories', adminApi.getPopularCategories()],
        ['topUsers', adminApi.getTopUsers()],
        ['reports', adminApi.getReports()],
        ['listings', adminApi.getListings()],
        ['pending', adminApi.getPendingListings()],
        ['users', adminApi.getUsers()],
        ['exchanges', adminApi.getExchanges()],
        ['health', adminApi.getSystemHealth()],
        ['aiCycles', adminApi.getAiAndCycles()],
        ['auditLogs', adminApi.getAuditLogs()],
      ] as const;

      const settled = await Promise.allSettled(entries.map(([, p]) => p));
      const failures: string[] = [];
      const result: Record<string, any> = {};
      settled.forEach((s, idx) => {
        const key = entries[idx][0];
        if (s.status === 'fulfilled') {
          result[key] = s.value;
        } else {
          failures.push(`${key}: ${s.reason?.message || 'Erreur'}`);
          result[key] = null;
        }
      });

      if (failures.length === entries.length) {
        throw new Error(failures[0] || 'Serveur API inaccessible.');
      }

      return { ...result, partialFailures: failures } as Record<string, any> & {
        partialFailures: string[];
      };
    },
  });

  useEffect(() => {
    setLoading(adminDataQuery.isFetching);
    if (adminDataQuery.error) {
      setLoadError((adminDataQuery.error as Error).message || 'Erreur de chargement');
      return;
    }
    const data = adminDataQuery.data;
    if (!data) return;
    setDashboard(data.dashboard ?? null);
    setCategories(data.categories || []);
    setTopUsers(data.topUsers || []);
    setReports(data.reports || []);
    setListings(data.listings || []);
    setPendingListings(data.pending || []);
    setUsers(data.users || []);
    setExchanges(data.exchanges || []);
    setHealth(data.health ?? null);
    setAiCycles(data.aiCycles ?? null);
    setAuditLogs(data.auditLogs || []);
    setLoadError(
      data.partialFailures?.length
        ? isAr
          ? `فشل تحميل بعض البيانات (${data.partialFailures.length}).`
          : `Certaines données n'ont pas pu être chargées (${data.partialFailures.length}).`
        : '',
    );
  }, [adminDataQuery.data, adminDataQuery.error, adminDataQuery.isFetching, isAr]);

  const loadAll = async () => {
    if (!getToken()) return;
    await queryClient.invalidateQueries({ queryKey: ['admin-data'] });
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      if (canSwitchApi) setApiBase(apiUrl);
      const res = await adminApi.login(email, password);
      setToken(res.accessToken);
      setCurrentAdmin(res.admin || { email });
      setTokenState(res.accessToken);
      setPassword('');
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
      if (canSwitchApi) setApiBase(apiUrl);
      if (!otpSent) {
        await adminApi.sendOtp(phone);
        setOtpSent(true);
        showToast(isAr ? 'تم إرسال الرمز عبر واتساب' : 'Code OTP envoyé sur WhatsApp');
      } else {
        const res = await adminApi.verifyOtp(phone, otpCode);
        const role = res.user?.role;
        if (role && role !== 'admin' && role !== 'super_admin') {
          throw new Error(
            isAr
              ? 'هذا الحساب ليس لديه صلاحيات المدير.'
              : 'Ce compte ne dispose pas des droits administrateur.',
          );
        }
        setToken(res.accessToken);
        // Verify admin authorization against protected endpoint before mounting admin shell
        try {
          await adminApi.getDashboard();
        } catch {
          setToken('');
          throw new Error(
            isAr
              ? 'تم رفض الوصول: الحساب ليس مديراً.'
              : 'Accès refusé : ce compte n\'est pas administrateur.',
          );
        }
        setCurrentAdmin({
          email: res.user?.email || phone,
          name: res.user?.displayName || 'Admin',
          role: role || 'admin',
        });
        setOtpCode('');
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
    clearAllSensitiveState();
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
    const cleanReason = rejectReason.trim();
    if (cleanReason.length < 3) {
      showToast(
        isAr
          ? 'يرجى كتابة سبب واضح للرفض (3 أحرف على الأقل).'
          : 'Veuillez saisir un motif de refus (3 caractères min.).',
        'err',
      );
      return;
    }
    try {
      await adminApi.rejectListing(rejectModalListing.id, cleanReason);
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
    const trimmedPass = userForm.password.trim();
    if (trimmedPass.length > 0 && trimmedPass.length < 6) {
      showToast(
        isAr
          ? 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.'
          : 'Le mot de passe doit contenir au moins 6 caractères.',
        'err',
      );
      return;
    }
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
        if (trimmedPass.length >= 6) {
          payload.password = trimmedPass;
        }
        await adminApi.updateUser(editingUser.id, payload);
        showToast(isAr ? 'تم تحديث المستخدم بنجاح' : 'Utilisateur mis à jour avec succès.');
      } else {
        await adminApi.createUser({
          displayName: userForm.displayName,
          email: userForm.email,
          password: trimmedPass || undefined,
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
    if (
      currentAdmin?.email &&
      u.email &&
      currentAdmin.email.toLowerCase() === String(u.email).toLowerCase()
    ) {
      showToast(
        isAr
          ? 'لا يمكنك تعليق حساب المدير الحالي.'
          : 'Vous ne pouvez pas suspendre votre propre compte administrateur.',
        'err',
      );
      return;
    }
    const willSuspend = u.isActive !== false;
    if (willSuspend) {
      const ok = window.confirm(
        isAr
          ? `هل تريد تعليق حساب « ${u.displayName} » وإلغاء جلساته النشطة؟`
          : `Suspendre le compte de « ${u.displayName} » et révoquer ses sessions actives ?`,
      );
      if (!ok) return;
    }
    try {
      await adminApi.updateUser(u.id, { isActive: !willSuspend });
      showToast(
        !willSuspend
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
    if (
      currentAdmin?.email &&
      u.email &&
      currentAdmin.email.toLowerCase() === String(u.email).toLowerCase()
    ) {
      showToast(
        isAr
          ? 'لا يمكنك حذف حساب المدير الحالي.'
          : 'Vous ne pouvez pas supprimer votre propre compte administrateur.',
        'err',
      );
      return;
    }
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
      <LoginView
        isAr={isAr}
        dark={dark}
        setDark={setDark}
        setLang={setLang}
        canSwitchApi={canSwitchApi}
        apiUrl={apiUrl}
        setApiUrlState={setApiUrlState}
        loginMode={loginMode}
        setLoginMode={setLoginMode}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        phone={phone}
        setPhone={setPhone}
        otpSent={otpSent}
        otpCode={otpCode}
        setOtpCode={setOtpCode}
        authLoading={authLoading}
        authError={authError}
        onAdminLogin={handleAdminLogin}
        onOtpSubmit={handleOtpSubmit}
      />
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
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 end-5 z-50 px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold text-white flex items-center gap-2 ${
            toast.type === 'err' ? 'bg-red-600' : 'bg-[#181512]'
          }`}
        >
          {toast.type === 'err' ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4 text-[#EB764E]" />}
          {toast.msg}
        </div>
      )}

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-[1px] lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 start-0 z-40 w-64 shrink-0 bg-[#181512] text-[#FAF5F0] flex flex-col justify-between p-5 border-e border-white/5 transform transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen
            ? 'translate-x-0'
            : isAr
              ? 'translate-x-full'
              : '-translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between px-2 mb-8">
            <span className="text-2xl font-extrabold tracking-tight">
              trocly<span className="text-[#EB764E]">.</span>
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EB764E]/20 text-[#EB764E]">
                ADMIN
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={isAr ? 'إغلاق القائمة' : 'Fermer le menu'}
                className="lg:hidden p-1.5 rounded-lg text-white/70 hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <nav className="space-y-1.5" aria-label={isAr ? 'القائمة الرئيسية' : 'Navigation principale'}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => {
                    setActiveTab(item.key);
                    setMobileMenuOpen(false);
                  }}
                  aria-current={active ? 'page' : undefined}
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
          {currentAdmin && (currentAdmin.name || currentAdmin.email) && (
            <div className="px-3 py-2 rounded-2xl bg-white/5 text-[11px]">
              <p className="font-bold text-white/90 truncate">
                {currentAdmin.name || 'Administrateur'}
              </p>
              {currentAdmin.email && (
                <p className="text-white/55 truncate">{currentAdmin.email}</p>
              )}
            </div>
          )}
          <div className="px-3 py-2 rounded-2xl bg-white/5 text-[11px] text-white/60 truncate flex items-center gap-1.5">
            <span
              className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                health ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
              title={health ? 'API en ligne' : 'API indisponible'}
            />
            <span className="truncate">{getApiBase().replace(/^https?:\/\//, '')}</span>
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
      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 overflow-y-auto">
        <ErrorBoundary isAr={isAr} onReset={() => loadAll()}>
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={isAr ? 'فتح القائمة' : 'Ouvrir le menu'}
              className={`lg:hidden p-2.5 rounded-2xl border ${cardBg}`}
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                {navItems.find((n) => n.key === activeTab)?.label}
              </h1>
              <p className="text-xs opacity-65 mt-0.5">
                {isAr
                  ? 'الإشراف المباشر على منصة تروكلي المغرب (مقايضة 100% مجانية)'
                  : 'Supervision en temps réel · Trocly Maroc (100 % troc, modération active)'}
              </p>
            </div>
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
              title={isAr ? 'الوضع الليلي / النهاري' : 'Mode sombre / clair'}
              aria-label={isAr ? 'تبديل الوضع الليلي' : 'Basculer le mode sombre'}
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

        {/* Visible Error Banner when API load fails */}
        {loadError && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-2xl bg-red-500/15 border border-red-500/30 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
              <p className="text-sm font-semibold text-red-500">{loadError}</p>
            </div>
            <button
              onClick={loadAll}
              className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold text-xs hover:bg-red-500 transition"
            >
              {isAr ? 'إعادة المحاولة' : 'Réessayer'}
            </button>
          </div>
        )}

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
            <Suspense fallback={<div className="p-8 text-center text-sm opacity-60">{isAr ? 'جارٍ التحميل...' : 'Chargement…'}</div>}>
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
            <Suspense fallback={<div className="p-8 text-center text-sm opacity-60">{isAr ? 'جارٍ التحميل...' : 'Chargement…'}</div>}>
              <DataManagementTabs
                activeTab={activeTab as 'pending' | 'listings' | 'users' | 'reports'}
                isAr={isAr}
                loading={loading}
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

      <AdminModals
        isAr={isAr}
        dark={dark}
        cardBg={cardBg}
        inspectListing={inspectListing}
        setInspectListing={setInspectListing}
        rejectModalListing={rejectModalListing}
        setRejectModalListing={setRejectModalListing}
        rejectReason={rejectReason}
        setRejectReason={setRejectReason}
        userModalOpen={userModalOpen}
        setUserModalOpen={setUserModalOpen}
        editingUser={editingUser}
        userForm={userForm}
        setUserForm={setUserForm}
        userSaving={userSaving}
        statusBadge={statusBadge}
        resolvePhotoUrl={resolvePhotoUrl}
        handleApproveListing={handleApproveListing}
        handleDeleteListing={handleDeleteListing}
        handleConfirmReject={handleConfirmReject}
        handleSaveUser={handleSaveUser}
      />
    </div>
  );
}
