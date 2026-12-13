import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface AnalyticsTabProps {
  listings?: Array<{ city?: string | { name?: string }; status?: string; createdAt?: string }>;
  users?: Array<{ city?: string | { name?: string }; createdAt?: string }>;
  cycles?: Array<{ status?: string }>;
  exchanges?: Array<{
    status?: string;
    scannedAt?: string;
    updatedAt?: string;
    createdAt?: string;
  }>;
  dark: boolean;
  isAr: boolean;
}

const COLORS = ['#EB764E', '#2E7D32', '#1976D2', '#F59E0B', '#8B5CF6', '#EC4899'];

function buildLast14DaysTrend(
  users: Array<{ createdAt?: string }>,
  listings: Array<{ createdAt?: string }>,
  exchanges: Array<{
    status?: string;
    scannedAt?: string;
    updatedAt?: string;
    createdAt?: string;
  }>,
) {
  const days: Array<{
    key: string;
    label: string;
    users: number;
    listings: number;
    validatedSwaps: number;
  }> = [];
  const toLocalDateKey = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  const toSlotKey = (raw?: string) => {
    if (!raw) return '';
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return String(raw).slice(0, 10);
    return toLocalDateKey(parsed);
  };

  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = toLocalDateKey(d);
    const label = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    days.push({ key, label, users: 0, listings: 0, validatedSwaps: 0 });
  }
  const byKey = new Map(days.map((d) => [d.key, d]));
  for (const u of users) {
    const slot = byKey.get(toSlotKey(u?.createdAt));
    if (slot) slot.users += 1;
  }
  for (const l of listings) {
    const slot = byKey.get(toSlotKey(l?.createdAt));
    if (slot) slot.listings += 1;
  }
  for (const exchange of exchanges) {
    if (!['validated', 'completed'].includes(String(exchange?.status || '').toLowerCase())) {
      continue;
    }
    const timestamp = exchange.scannedAt || exchange.updatedAt || exchange.createdAt;
    const slot = byKey.get(toSlotKey(timestamp));
    if (slot) slot.validatedSwaps += 1;
  }
  return days;
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({
  listings = [],
  users = [],
  cycles = [],
  exchanges = [],
  dark,
  isAr,
}) => {
  const safeListings = Array.isArray(listings) ? listings : [];
  const safeUsers = Array.isArray(users) ? users : [];
  const safeCycles = Array.isArray(cycles) ? cycles : [];
  const safeExchanges = Array.isArray(exchanges) ? exchanges : [];

  const trend14 = React.useMemo(
    () => buildLast14DaysTrend(safeUsers, safeListings, safeExchanges),
    [safeUsers, safeListings, safeExchanges],
  );

  const cityCounts = Object.entries(
    safeListings.reduce<Record<string, number>>((acc, item) => {
      const rawCity = item?.city;
      const city =
        typeof rawCity === 'string'
          ? rawCity
          : rawCity && typeof rawCity === 'object' && 'name' in rawCity
            ? String(rawCity.name || 'Autre')
            : 'Autre';
      acc[city] = (acc[city] || 0) + 1;
      return acc;
    }, {})
  )
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const cycleStatusCounts = Object.entries(
    safeCycles.reduce<Record<string, number>>((acc, c) => {
      const st = String(c?.status || 'pending');
      acc[st] = (acc[st] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const cardCls = dark
    ? 'bg-[#1D1916] border-white/10 text-[#FAF5F0]'
    : 'bg-white border-black/5 text-[#181512]';
  const tooltipStyle = dark
    ? { backgroundColor: '#1D1916', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, color: '#FAF5F0' }
    : { backgroundColor: '#FFFFFF', border: '1px solid rgba(0,0,0,0.08)', borderRadius: 12, color: '#181512' };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`p-4 rounded-2xl border ${cardCls}`}>
          <div className="text-xs opacity-60">
            {isAr ? 'إجمالي الإعلانات' : 'Total annonces'}
          </div>
          <div className="text-2xl font-bold mt-1">{safeListings.length}</div>
        </div>
        <div className={`p-4 rounded-2xl border ${cardCls}`}>
          <div className="text-xs opacity-60">
            {isAr ? 'إجمالي الأعضاء' : 'Total membres'}
          </div>
          <div className="text-2xl font-bold mt-1">{safeUsers.length}</div>
        </div>
        <div className={`p-4 rounded-2xl border ${cardCls}`}>
          <div className="text-xs opacity-60">
            {isAr ? 'الدورات الثلاثية' : 'Cycles 3-voies'}
          </div>
          <div className="text-2xl font-bold mt-1">{safeCycles.length}</div>
        </div>
      </div>

      <div className={`p-5 rounded-2xl border ${cardCls}`}>
        <h3 className="font-semibold mb-4">
          {isAr
            ? 'النشاط خلال آخر 14 يوماً (التسجيلات والإعلانات والمبادلات)'
            : 'Tendance sur 14 jours (Inscriptions, annonces & échanges validés)'}
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend14}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="listings"
                name={isAr ? 'إعلانات' : 'Annonces'}
                stroke="#EB764E"
                fill="#EB764E"
                fillOpacity={0.22}
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="users"
                name={isAr ? 'أعضاء' : 'Inscriptions'}
                stroke="#2E7D32"
                fill="#2E7D32"
                fillOpacity={0.18}
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="validatedSwaps"
                name={isAr ? 'مبادلات مؤكدة' : 'Échanges validés'}
                stroke="#1976D2"
                fill="#1976D2"
                fillOpacity={0.14}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`p-5 rounded-2xl border ${cardCls}`}>
          <h3 className="font-semibold mb-4">
            {isAr ? 'الإعلانات حسب المدينة' : 'Annonces par ville'}
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityCounts.length ? cityCounts : [{ city: '—', count: 0 }]}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="city" tick={{ fontSize: 11, fill: dark ? '#C8BEB4' : '#57534E' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: dark ? '#C8BEB4' : '#57534E' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#EB764E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`p-5 rounded-3xl border ${cardCls}`}>
          <h3 className="font-semibold mb-4">
            {isAr ? 'حالة الدورات الثلاثية' : 'Statut des cycles 3-voies'}
          </h3>
          <div className="h-64 flex items-center justify-center">
            {cycleStatusCounts.length === 0 ? (
              <p className="text-xs opacity-60 text-center">
                {isAr
                  ? 'لا توجد دورات ثلاثية مسجلة حالياً.'
                  : 'Aucun cycle 3-voies enregistré pour le moment.'}
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={cycleStatusCounts}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {cycleStatusCounts.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
