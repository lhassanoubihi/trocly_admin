import { Download } from 'lucide-react';
import { exportCsv } from '../utils/csv';

interface ExchangeRow {
  id: string;
  initiator?: { displayName?: string };
  responder?: { displayName?: string };
  proposedLocation?: string;
  scheduledAt?: string;
  status?: string;
}

interface ExchangesTabProps {
  exchanges: ExchangeRow[];
  cardBg: string;
  isAr: boolean;
}

export const ExchangesTab = ({ exchanges, cardBg, isAr }: ExchangesTabProps) => (
  <div className="space-y-4">
    <div className="flex justify-end">
      <button
        onClick={() =>
          exportCsv(
            'trocly_echanges.csv',
            ['ID', 'Initiateur', 'Destinataire', 'Lieu', 'Date', 'Statut'],
            exchanges.map((meeting) => [
              meeting.id,
              meeting.initiator?.displayName || '',
              meeting.responder?.displayName || '',
              meeting.proposedLocation || '',
              meeting.scheduledAt || '',
              meeting.status || '',
            ]),
          )
        }
        className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${cardBg}`}
      >
        <Download className="w-3.5 h-3.5" />
        {isAr ? 'تصدير CSV' : 'Exporter CSV'}
      </button>
    </div>
    <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-start text-xs">
          <thead className="border-b border-current/10 bg-current/[0.03] text-[11px] uppercase opacity-65">
            <tr>
              <th className="p-4 text-start">{isAr ? 'الأطراف' : 'Participants'}</th>
              <th className="p-4 text-start">{isAr ? 'المكان' : 'Lieu'}</th>
              <th className="p-4 text-start">{isAr ? 'التاريخ' : 'Date'}</th>
              <th className="p-4 text-start">{isAr ? 'الحالة' : 'Statut'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-current/10">
            {exchanges.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-10 text-center opacity-60">
                  {isAr ? 'لا توجد مواعيد حالياً' : 'Aucun rendez-vous enregistré'}
                </td>
              </tr>
            ) : (
              exchanges.map((meeting) => (
                <tr key={meeting.id}>
                  <td className="p-4 font-bold">
                    {meeting.initiator?.displayName || '?'} ⇄ {meeting.responder?.displayName || '?'}
                  </td>
                  <td className="p-4">{meeting.proposedLocation || '—'}</td>
                  <td className="p-4">
                    {meeting.scheduledAt ? new Date(meeting.scheduledAt).toLocaleString() : '—'}
                  </td>
                  <td className="p-4 font-bold uppercase text-[11px]">{meeting.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);
