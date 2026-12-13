import React from 'react';
import { Download, ShieldAlert, Sparkles } from 'lucide-react';
import { exportCsv } from '../utils/csv';

interface AiCyclesTabProps {
  aiCycles: any;
  health: any;
  isAr: boolean;
  cardBg: string;
}

export const AiCyclesTab: React.FC<AiCyclesTabProps> = ({
  aiCycles,
  health,
  isAr,
  cardBg,
}) => {
  const activeCycles = aiCycles?.activeCycles || [];
  const detectedCycles = aiCycles?.detectedCycles || [];
  const recentBlocks = aiCycles?.moderation?.recentBlocks || [];
  const rejectedListings = aiCycles?.rejectedListings || [];

  const handleExportCyclesCsv = () => {
    exportCsv(
      'trocly_cycles_3.csv',
      ['Type', 'Statut', 'Score (%)', 'Participants / Flux', 'Point de RDV'],
      [
        ...activeCycles.map((c: any) => [
          'Actif',
          c.status,
          c.matchScore,
          `${c.userA} (${c.listingA}) -> ${c.userC} (${c.listingC}) -> ${c.userB} (${c.listingB})`,
          c.meetingPoint || '',
        ]),
        ...detectedCycles.map((d: any) => [
          'Détecté',
          d.status || 'detected',
          d.matchScore,
          d.explanationFr || '',
          d.suggestedMeetingPoint?.name || '',
        ]),
      ],
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`rounded-3xl p-5 border ${cardBg}`}>
          <div className="text-xs font-semibold opacity-65">
            {isAr ? 'محرك الرقابة الذكية' : 'Fournisseur Modération IA'}
          </div>
          <div className="text-lg font-extrabold mt-2 text-[#EB764E]">
            {aiCycles?.moderation?.activeProvider ||
              health?.llmModeration?.activeProvider ||
              'Gemini Flash Lite'}
          </div>
          <p className="text-xs opacity-60 mt-1">
            {aiCycles?.moderation?.totalChecked ?? 0}{' '}
            {isAr ? 'تم فحصها' : 'analysées'} ·{' '}
            {aiCycles?.moderation?.blockedCount ?? 0}{' '}
            {isAr ? 'محظورة' : 'bloquées en direct'}
          </p>
        </div>
        <div className={`rounded-3xl p-5 border ${cardBg}`}>
          <div className="text-xs font-semibold opacity-65">
            {isAr
              ? 'الدورات الثلاثية المكتشفة'
              : 'Cycles à 3 détectés (A⇄B⇄C)'}
          </div>
          <div className="text-3xl font-extrabold mt-2">
            {detectedCycles.length}
          </div>
          <p className="text-xs opacity-60 mt-1">
            {isAr
              ? 'خوارزمية الرسوم البيانية الموجهة'
              : 'Détection par graphe orienté'}
          </p>
        </div>
        <div className={`rounded-3xl p-5 border ${cardBg}`}>
          <div className="text-xs font-semibold opacity-65">
            {isAr
              ? 'المقايضات الثلاثية الجارية'
              : 'Échanges à 3 enregistrés'}
          </div>
          <div className="text-3xl font-extrabold mt-2">
            {activeCycles.length}
          </div>
          <p className="text-xs opacity-60 mt-1">
            {isAr
              ? 'موافقة ثلاثية + دردشة جماعية + QR'
              : 'Validation tripartite + chat groupe + QR'}
          </p>
        </div>
      </div>

      {/* Live AI Blocked Attempts */}
      <div className={`rounded-3xl p-6 border ${cardBg}`}>
        <h3 className="font-bold text-base mb-4 flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-red-500" />
          {isAr
            ? 'سجل الحظر التلقائي بالذكاء الاصطناعي'
            : 'Journal récent des blocages IA (Texte & Vision)'}
        </h3>
        {!recentBlocks.length && !rejectedListings.length ? (
          <p className="text-xs opacity-60">
            {isAr
              ? 'لا توجد محاولات محظورة مسجلة في هذه الجلسة.'
              : 'Aucune tentative illicite interceptée durant cette session.'}
          </p>
        ) : (
          <div className="space-y-2.5">
            {recentBlocks.map((b: any, idx: number) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 flex flex-wrap justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold uppercase text-red-600 mr-2">
                    [{b.category}]
                  </span>
                  <span className="font-semibold">{b.excerpt}</span>
                  <p className="opacity-75 mt-0.5">{b.reason}</p>
                </div>
                <span className="opacity-60 font-mono">{b.provider}</span>
              </div>
            ))}
            {rejectedListings.map((r: any) => (
              <div
                key={r.id}
                className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-wrap justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold text-amber-700 mr-2">
                    {r.title}
                  </span>
                  <span className="opacity-70">
                    ({r.category} · {r.city} · {r.userName})
                  </span>
                  {r.rejectionReason && (
                    <p className="opacity-80 mt-0.5">{r.rejectionReason}</p>
                  )}
                </div>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 font-bold">
                  Refusée
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3-Way Barter Cycles Table */}
      <div className={`rounded-3xl p-6 border ${cardBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#EB764E]" />
            {isAr
              ? 'مقايضات ثلاثية (A → B → C → A)'
              : "Cycles d'échange à 3 (A → B → C → A)"}
          </h3>
          {(activeCycles.length > 0 || detectedCycles.length > 0) && (
            <button
              onClick={handleExportCyclesCsv}
              className="px-3.5 py-2 rounded-xl border border-current/15 text-xs font-bold flex items-center gap-1.5 hover:bg-black/5"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
          )}
        </div>

        {!detectedCycles.length && !activeCycles.length ? (
          <p className="text-xs opacity-60">
            {isAr
              ? 'لا توجد دورات مكتشفة حالياً.'
              : 'Aucun cycle triangulaire actif ou détecté.'}
          </p>
        ) : (
          <div className="space-y-2.5 text-xs">
            {activeCycles.map((c: any) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl border border-black/10 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm">
                    {c.userA} ({c.listingA}) → {c.userB} ({c.listingB}) →{' '}
                    {c.userC} ({c.listingC}) → {c.userA}
                  </div>
                  <div className="opacity-65 mt-0.5">
                    {isAr ? 'نقطة اللقاء المقترحة' : 'RDV suggéré'} : {c.meetingPoint} ·{' '}
                    {isAr ? 'موافقة' : 'Accord'} {c.acceptedCount}/3
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#EB764E]/15 text-[#EB764E] font-bold uppercase">
                  {c.status} · {c.matchScore}%
                </span>
              </div>
            ))}
            {detectedCycles.slice(0, 8).map((d: any) => (
              <div
                key={d.cycleKey}
                className="p-4 rounded-2xl bg-current/[0.03] border border-current/10 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="font-semibold">
                    {isAr ? d.explanationAr || d.explanationFr : d.explanationFr}
                  </div>
                  <div className="opacity-65 mt-0.5">
                    {isAr ? 'نقطة متساوية المسافة' : 'Point équidistant'} :{' '}
                    {d.suggestedMeetingPoint?.name}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 font-bold">
                  {d.matchScore}% {isAr ? 'تطابق' : 'match'}
                </span>
              </div>
            ))}
            {detectedCycles.length > 8 && (
              <p className="text-xs opacity-60 pt-1">
                {isAr
                  ? `عرض 8 من أصل ${detectedCycles.length} دورة مكتشفة (صدّر CSV للكل).`
                  : `Affichage de 8 sur ${detectedCycles.length} cycles détectés (exportez en CSV pour la liste complète).`}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
