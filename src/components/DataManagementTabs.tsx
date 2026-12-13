import type { ReactNode } from 'react';
import {
  Archive,
  Ban,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  Languages,
  Package,
  RotateCcw,
  Search,
  Shield,
  Star,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { exportCsv } from '../utils/csv';

type DataManagementTabKey = 'pending' | 'listings' | 'users' | 'reports';

interface DataManagementTabsProps {
  activeTab: DataManagementTabKey;
  isAr: boolean;
  loading?: boolean;
  cardBg: string;
  pendingListings: any[];
  categoryArabic: Record<string, string>;
  cityArabic: Record<string, string>;
  resolvePhotoUrl: (url?: string) => string;
  statusBadge: (status: any) => ReactNode;
  handleApproveListing: (id: any) => void;
  setRejectModalListing: (listing: any) => void;
  setRejectReason: (value: string) => void;
  setInspectListing: (listing: any) => void;
  handleDeleteListing: (listing: any) => void;
  listingSearch: string;
  setListingSearch: (value: string) => void;
  listingStatusFilter: string;
  setListingStatusFilter: (value: string) => void;
  handleTranslateAll: () => void;
  translatingAll: boolean;
  filteredListings: any[];
  handleListingStatus: (id: any, status: string) => void;
  userSearch: string;
  setUserSearch: (value: string) => void;
  filteredUsers: any[];
  openCreateUserModal: () => void;
  openEditUserModal: (user: any) => void;
  handleToggleSuspendUser: (user: any) => void;
  handleDeleteUser: (user: any) => void;
  reportFilter: 'all' | 'pending' | 'resolved';
  setReportFilter: (value: 'all' | 'pending' | 'resolved') => void;
  filteredReports: any[];
  handleResolveReport: (id: any, archive: boolean) => void;
}

export const DataManagementTabs = (props: DataManagementTabsProps) => {
  const {
    activeTab,
    isAr,
    loading = false,
    cardBg,
    pendingListings,
    categoryArabic: CAT_AR,
    cityArabic: CITY_AR,
    resolvePhotoUrl,
    statusBadge,
    handleApproveListing,
    setRejectModalListing,
    setRejectReason,
    setInspectListing,
    handleDeleteListing,
    listingSearch,
    setListingSearch,
    listingStatusFilter,
    setListingStatusFilter,
    handleTranslateAll,
    translatingAll,
    filteredListings,
    handleListingStatus,
    userSearch,
    setUserSearch,
    filteredUsers,
    openCreateUserModal,
    openEditUserModal,
    handleToggleSuspendUser,
    handleDeleteUser,
    reportFilter,
    setReportFilter,
    filteredReports,
    handleResolveReport,
  } = props;
  return (
    <>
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

            {loading && pendingListings.length === 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {[0, 1].map((idx) => (
                  <div key={idx} className={`rounded-3xl p-5 border animate-pulse h-44 ${cardBg}`} />
                ))}
              </div>
            ) : pendingListings.length === 0 ? (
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
                      <div className="w-28 h-28 rounded-2xl overflow-hidden bg-current/[0.06] shrink-0">
                        {item.photos?.[0] ? (
                          <img
                            src={resolvePhotoUrl(item.photos[0])}
                            alt={item.title}
                            referrerPolicy="no-referrer"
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
                          <span className="px-2 py-0.5 rounded-lg bg-current/[0.06]">
                            {isAr ? CITY_AR[item.city] || item.city : item.city}
                          </span>
                          <span className="px-2 py-0.5 rounded-lg bg-current/[0.06]">
                            {item.ownerName} ({item.ownerPhone})
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-current/10">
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
                        className="py-2.5 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-400 text-xs font-bold flex items-center gap-1.5"
                      >
                        <X className="w-4 h-4" />
                        {isAr ? 'رفض' : 'Refuser'}
                      </button>
                      <button
                        onClick={() => setInspectListing(item)}
                        className="p-2.5 rounded-xl bg-current/[0.06] hover:bg-current/[0.12]"
                        title={isAr ? 'فحص كامل' : 'Examiner en détail'}
                        aria-label={isAr ? 'فحص الإعلان' : 'Examiner en détail'}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteListing(item)}
                        className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500"
                        title={isAr ? 'حذف نهائي' : 'Supprimer définitivement'}
                        aria-label={isAr ? 'حذف نهائي' : 'Supprimer définitivement'}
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
                <table className="w-full text-start text-xs">
                  <thead className="border-b border-current/10 bg-current/[0.03] text-[11px] uppercase opacity-65">
                    <tr>
                      <th className="p-4 text-start">{isAr ? 'الإعلان' : 'Annonce'}</th>
                      <th className="p-4 text-start">{isAr ? 'الفئة / المدينة' : 'Catégorie / Ville'}</th>
                      <th className="p-4 text-start">{isAr ? 'المالك' : 'Propriétaire'}</th>
                      <th className="p-4 text-start">{isAr ? 'الحالة' : 'Statut'}</th>
                      <th className="p-4 text-end">{isAr ? 'إجراءات' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-current/10">
                    {loading && filteredListings.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center opacity-60 animate-pulse">
                          {isAr ? 'جارٍ تحميل الإعلانات...' : 'Chargement des annonces…'}
                        </td>
                      </tr>
                    ) : filteredListings.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-10 text-center opacity-60">
                          {isAr
                            ? 'لا توجد إعلانات مطابقة لبحثك.'
                            : 'Aucune annonce ne correspond à vos filtres.'}
                        </td>
                      </tr>
                    ) : filteredListings.map((l) => (
                      <tr key={l.id} className="hover:bg-current/[0.03]">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-xl overflow-hidden bg-current/[0.06] shrink-0">
                              {l.photos?.[0] ? (
                                <img
                                  src={resolvePhotoUrl(l.photos[0])}
                                  alt={l.title}
                                  referrerPolicy="no-referrer"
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
                              className="p-2 rounded-xl bg-current/[0.06] hover:bg-current/[0.12]"
                              title={isAr ? 'فحص' : 'Inspecter'}
                              aria-label={isAr ? 'فحص الإعلان' : "Inspecter l'annonce"}
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {l.status !== 'active' && l.status !== 'exchanged' && (
                              <button
                                onClick={() => handleApproveListing(l.id)}
                                className="p-2 rounded-xl bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25"
                                title={isAr ? 'نشر' : 'Approuver / Publier'}
                                aria-label={isAr ? 'نشر الإعلان' : 'Approuver et publier'}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {l.status === 'active' && (
                              <button
                                onClick={() => handleListingStatus(l.id, 'archived')}
                                className="p-2 rounded-xl bg-amber-500/15 text-amber-600 hover:bg-amber-500/25"
                                title={isAr ? 'أرشفة' : 'Archiver'}
                                aria-label={isAr ? 'أرشفة الإعلان' : "Archiver l'annonce"}
                              >
                                <Archive className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteListing(l)}
                              className="p-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20"
                              title={isAr ? 'حذف' : 'Supprimer'}
                              aria-label={isAr ? 'حذف الإعلان' : "Supprimer l'annonce"}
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
                        u.isActive !== false ? 'Actif' : 'Suspendu',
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
                <table className="w-full text-start text-xs">
                  <thead className="border-b border-current/10 bg-current/[0.03] text-[11px] uppercase opacity-65">
                    <tr>
                      <th className="p-4 text-start">{isAr ? 'المستخدم' : 'Membre'}</th>
                      <th className="p-4 text-start">{isAr ? 'البريد والواتساب' : 'E-mail & WhatsApp'}</th>
                      <th className="p-4 text-start">{isAr ? 'المدينة' : 'Ville'}</th>
                      <th className="p-4 text-start">{isAr ? 'الدور والحالة' : 'Rôle & Statut'}</th>
                      <th className="p-4 text-start">{isAr ? 'النشاط' : 'Activité'}</th>
                      <th className="p-4 text-end">{isAr ? 'إجراءات' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-current/10">
                    {loading && filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center opacity-60 animate-pulse">
                          {isAr ? 'جارٍ تحميل المستخدمين...' : 'Chargement des membres…'}
                        </td>
                      </tr>
                    ) : filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-10 text-center opacity-60">
                          {isAr
                            ? 'لا يوجد مستخدمون مطابقون لبحثك.'
                            : 'Aucun membre ne correspond à votre recherche.'}
                        </td>
                      </tr>
                    ) : filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-current/[0.03]">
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
                              <span className="px-2 py-0.5 rounded-full bg-current/[0.06] font-semibold text-[11px]">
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
                          {Number(u.reportsCount || 0) > 0 && (
                            <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-red-500/15 text-red-600 font-bold text-[10px]">
                              {u.reportsCount}{' '}
                              {isAr ? 'بلاغ(ات)' : u.reportsCount > 1 ? 'signalements' : 'signalement'}
                              {Number(u.pendingReportsCount || 0) > 0
                                ? isAr
                                  ? ` (${u.pendingReportsCount} نشط)`
                                  : ` (${u.pendingReportsCount} actif${u.pendingReportsCount > 1 ? 's' : ''})`
                                : ''}
                            </span>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => openEditUserModal(u)}
                              className="p-2 rounded-xl bg-current/[0.06] hover:bg-current/[0.12]"
                              title={isAr ? 'تعديل' : 'Modifier'}
                              aria-label={isAr ? 'تعديل المستخدم' : "Modifier l'utilisateur"}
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
                              aria-label={
                                u.isActive !== false
                                  ? isAr ? 'تعليق الحساب' : 'Suspendre le compte'
                                  : isAr ? 'إعادة تفعيل' : 'Réactiver le compte'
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
                              aria-label={isAr ? 'حذف المستخدم' : "Supprimer l'utilisateur"}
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
            <div className="flex flex-wrap items-center justify-between gap-2">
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
              <button
                onClick={() =>
                  exportCsv(
                    'trocly_signalements.csv',
                    ['ID', 'Type', 'Statut', 'Auteur', 'Annonce', 'Description', 'Date'],
                    filteredReports.map((r) => [
                      r.id,
                      r.reportType || r.type || 'other',
                      r.status,
                      r.reporter?.displayName || '',
                      r.reportedListing?.title || '',
                      r.description || '',
                      r.createdAt || '',
                    ]),
                  )
                }
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${cardBg}`}
              >
                <Download className="w-3.5 h-3.5" />
                CSV
              </button>
            </div>

            {filteredReports.length === 0 ? (
              <div className={`rounded-3xl p-12 border text-center text-sm opacity-65 ${cardBg}`}>
                {isAr ? 'لا توجد بلاغات في هذه الفئة.' : 'Aucun signalement dans cette catégorie.'}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredReports.map((r) => {
                  const rawType = (r.reportType || r.type || 'other') as string;
                  const typeLabels: Record<string, { fr: string; ar: string }> = {
                    abusive_content: { fr: 'Contenu abusif', ar: 'محتوى مسيء' },
                    fraud: { fr: 'Fraude / Arnaque', ar: 'احتيال' },
                    inappropriate_images: { fr: 'Images inappropriées', ar: 'صور غير لائقة' },
                    spam: { fr: 'Spam / Fausse annonce', ar: 'إعلان مزعج' },
                    other: { fr: 'Autre motif', ar: 'سبب آخر' },
                  };
                  const typeLabel = typeLabels[rawType]
                    ? isAr
                      ? typeLabels[rawType].ar
                      : typeLabels[rawType].fr
                    : rawType;
                  const listing = r.reportedListing;
                  const thumb = listing?.photos?.[0]
                    ? resolvePhotoUrl(listing.photos[0])
                    : '';

                  return (
                    <div
                      key={r.id}
                      className={`rounded-3xl p-5 border flex flex-wrap items-start justify-between gap-4 ${cardBg}`}
                    >
                      <div className="space-y-2 max-w-2xl flex-1 min-w-[260px]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-500 text-xs font-bold">
                            {typeLabel}
                          </span>
                          {r.status === 'resolved' ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 text-xs font-bold">
                              {isAr ? 'تمت المعالجة' : 'Résolu'}
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 text-xs font-bold">
                              {isAr ? 'قيد الانتظار' : 'En attente'}
                            </span>
                          )}
                          <span className="text-xs opacity-60">
                            {isAr ? 'المبلِّغ:' : 'Signalé par'}{' '}
                            {r.reporter?.displayName || 'Membre'} ·{' '}
                            {new Date(r.createdAt).toLocaleString()}
                          </span>
                        </div>

                        {listing && (
                          <div className="flex items-center gap-3 p-3 rounded-2xl bg-black/[0.03] border border-black/5">
                            {thumb ? (
                              <img
                                src={thumb}
                                alt={listing.title}
                                className="w-14 h-14 rounded-xl object-cover shrink-0 border border-black/10"
                              />
                            ) : (
                              <div className="w-14 h-14 rounded-xl bg-black/5 flex items-center justify-center shrink-0">
                                <Package className="w-5 h-5 opacity-40" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-bold truncate">
                                  {listing.title}
                                </p>
                                {listing.status && statusBadge(listing.status)}
                              </div>
                              <p className="text-xs opacity-70 truncate">
                                {listing.user?.displayName
                                  ? `${isAr ? 'المالك:' : 'Auteur :'} ${listing.user.displayName}`
                                  : ''}
                                {listing.city?.name
                                  ? ` · ${isAr ? CITY_AR[listing.city.name] || listing.city.name : listing.city.name}`
                                  : ''}
                                {listing.category
                                  ? ` · ${isAr ? CAT_AR[listing.category] || listing.category : listing.category}`
                                  : ''}
                              </p>
                              {listing.description && (
                                <p className="text-xs opacity-65 line-clamp-2">
                                  {listing.description}
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {r.description && (
                          <p className="text-xs opacity-80">
                            <span className="font-semibold">
                              {isAr ? 'تفاصيل البلاغ:' : 'Motif détaillé :'}{' '}
                            </span>
                            {r.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {listing && (
                          <>
                            <button
                              onClick={() => setInspectListing(listing)}
                              className="px-3 py-2 rounded-xl bg-black/5 hover:bg-black/10 text-xs font-bold inline-flex items-center gap-1.5"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              {isAr ? 'معاينة الإعلان' : "Voir l'annonce"}
                            </button>
                            <button
                              onClick={() => handleDeleteListing(listing)}
                              className="px-3 py-2 rounded-xl bg-red-600/15 text-red-600 hover:bg-red-600 hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              {isAr ? 'حذف الإعلان' : "Supprimer l'annonce"}
                            </button>
                          </>
                        )}
                        {r.status !== 'resolved' && (
                          <>
                            <button
                              onClick={() => handleResolveReport(r.id, false)}
                              className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                            >
                              {isAr ? 'إغلاق البلاغ' : 'Classer résolu'}
                            </button>
                            {listing && (
                              <button
                                onClick={() => handleResolveReport(r.id, true)}
                                className="px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
                              >
                                {isAr ? 'حل + أرشفة الإعلان' : 'Résoudre + Archiver'}
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
    </>
  );
};
