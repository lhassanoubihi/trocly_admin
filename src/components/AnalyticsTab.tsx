import React from 'react';
import {
  ResponsiveContainer,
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
  dark: boolean;
  isAr: boolean;
}

const COLORS = ['#EB764E', '#2E7D32', '#1976D2', '#F59E0B', '#8B5CF6', '#EC4899'];

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({
  listings = [],
  users = [],
  cycles = [],
  dark,
  isAr,
}) => {
  const safeListings = Array.isArray(listings) ? listings : [];
  const safeUsers = Array.isArray(users) ? users : [];
  const safeCycles = Array.isArray(cycles) ? cycles : [];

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
    ? 'bg-zinc-900 border-zinc-800 text-zinc-100'
    : 'bg-white border-stone-200 text-stone-900';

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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`p-5 rounded-2xl border ${cardCls}`}>
          <h3 className="font-semibold mb-4">
            {isAr ? 'الإعلانات حسب المدينة' : 'Annonces par ville'}
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityCounts}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="city" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#EB764E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`p-5 rounded-2xl border ${cardCls}`}>
          <h3 className="font-semibold mb-4">
            {isAr ? 'حالة الدورات الثلاثية' : 'Statut des cycles 3-voies'}
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={cycleStatusCounts.length ? cycleStatusCounts : [{ name: 'N/A', value: 1 }]}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {(cycleStatusCounts.length ? cycleStatusCounts : [{ name: 'N/A', value: 1 }]).map(
                    (_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    )
                  )}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
