import type { ComponentType } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ClipboardCheck,
  MapPin,
  Package,
  ShieldAlert,
  TrendingUp,
  Users,
} from 'lucide-react';

interface OverviewTabProps {
  dashboard: any;
  pendingListings: any[];
  users: any[];
  categories: Array<{ category: string; count: number }>;
  meetingPieData: Array<{ name: string; value: number }>;
  topUsers: any[];
  dark: boolean;
  isAr: boolean;
  cardBg: string;
  onNavigate: (tab: string) => void;
}

const CHART_COLORS = ['#EB764E', '#3B82F6', '#F59E0B', '#10B981', '#6366F1', '#EC4899', '#14B8A6'];

const CAT_AR: Record<string, string> = {
  Vêtements: 'ملابس',
  Électronique: 'إلكترونيات',
  Maison: 'منزل',
  Sport: 'رياضة',
  Livres: 'كتب',
  Bricolage: 'أدوات',
  Autre: 'أخرى',
};

const CITY_AR: Record<string, string> = {
  Meknès: 'مكناس',
  Fès: 'فاس',
  Rabat: 'الرباط',
  Casablanca: 'الدار البيضاء',
  Marrakech: 'مراكش',
  Tanger: 'طنجة',
  Agadir: 'أكادير',
  Oujda: 'وجدة',
  Kénitra: 'القنيطرة',
  Tétouan: 'تطوان',
};

export const OverviewTab = ({
  dashboard,
  pendingListings,
  users,
  categories,
  meetingPieData,
  topUsers,
  dark,
  isAr,
  cardBg,
  onNavigate,
}: OverviewTabProps) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
      <KpiCard
        cardBg={cardBg}
        title={isAr ? 'بانتظار الموافقة' : 'À valider'}
        value={dashboard?.listings?.pendingReview ?? pendingListings.length}
        sub={isAr ? 'إعلانات قبل النشر' : 'Avant publication'}
        icon={ClipboardCheck}
        highlight={pendingListings.length > 0}
        onClick={() => onNavigate('pending')}
      />
      <KpiCard
        cardBg={cardBg}
        title={isAr ? 'الإعلانات النشطة' : 'Annonces actives'}
        value={dashboard?.listings?.active ?? 0}
        sub={`${dashboard?.listings?.total ?? 0} ${isAr ? 'إجمالي' : 'au total'} · ${dashboard?.listings?.exchanged ?? 0} ${isAr ? 'مُتبادَلة' : 'échangées'}`}
        icon={Package}
        onClick={() => onNavigate('listings')}
      />
      <KpiCard
        cardBg={cardBg}
        title={isAr ? 'الأعضاء المسجلون' : 'Membres inscrits'}
        value={dashboard?.users?.total ?? users.length}
        sub={`${dashboard?.users?.verifiedWhatsapp ?? 0} ${isAr ? 'واتساب موثق' : 'WhatsApp vérifiés'}`}
        icon={Users}
        onClick={() => onNavigate('users')}
      />
      <KpiCard
        cardBg={cardBg}
        title={isAr ? 'مبادلات QR مؤكدة' : 'Échanges QR validés'}
        value={dashboard?.meetings?.validated ?? 0}
        sub={`${dashboard?.offers?.total ?? 0} ${isAr ? 'عرض تبادل' : 'offres de troc'}`}
        icon={TrendingUp}
        onClick={() => onNavigate('exchanges')}
      />
      <KpiCard
        cardBg={cardBg}
        title={isAr ? 'بلاغات معلقة' : 'Signalements'}
        value={dashboard?.reports?.pending ?? 0}
        sub={`${dashboard?.reports?.resolved ?? 0} ${isAr ? 'تمت معالجتها' : 'résolus'}`}
        icon={ShieldAlert}
        onClick={() => onNavigate('reports')}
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
              data={categories.map((category) => ({
                ...category,
                label: isAr ? CAT_AR[category.category] || category.category : category.category,
              }))}
            >
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: dark ? '#C8BEB4' : '#57534E' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: dark ? '#C8BEB4' : '#57534E' }} />
              <Tooltip
                contentStyle={
                  dark
                    ? { backgroundColor: '#1D1916', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, color: '#FAF5F0' }
                    : { backgroundColor: '#FFFFFF', border: '1px solid rgba(0,0,0,0.08)', borderRadius: 12, color: '#181512' }
                }
              />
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
                <Tooltip
                  contentStyle={
                    dark
                      ? { backgroundColor: '#1D1916', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, color: '#FAF5F0' }
                      : { backgroundColor: '#FFFFFF', border: '1px solid rgba(0,0,0,0.08)', borderRadius: 12, color: '#181512' }
                  }
                />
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
        {topUsers.slice(0, 8).map((user) => (
          <div
            key={user.id}
            className={`p-4 rounded-2xl border flex items-center gap-3 ${
              dark ? 'border-white/10 bg-white/5' : 'border-black/5 bg-[#FAF5F0]/70'
            }`}
          >
            <div className="w-10 h-10 rounded-full bg-[#EB764E] text-white font-bold flex items-center justify-center shrink-0">
              {(user.displayName || 'M')[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">{user.displayName}</p>
              <p className="text-[11px] opacity-65 flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {isAr ? CITY_AR[user.city] || user.city : user.city} · {user.listingsCount}{' '}
                {isAr ? 'إعلان' : 'annonces'}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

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
  icon: ComponentType<{ className?: string }>;
  highlight?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`text-start rounded-3xl p-5 border transition hover:shadow-md ${cardBg} ${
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
