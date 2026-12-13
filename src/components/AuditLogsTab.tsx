import React from 'react';
import { Download, Shield } from 'lucide-react';
import { exportCsv } from '../utils/csv';

interface AuditLogsTabProps {
  auditLogs: any[];
  isAr: boolean;
  cardBg: string;
}

export const AuditLogsTab: React.FC<AuditLogsTabProps> = ({
  auditLogs,
  isAr,
  cardBg,
}) => {
  const handleExport = () => {
    exportCsv(
      'trocly_audit_logs.csv',
      ['Date', 'Administrateur', 'Action', 'Type', 'Cible ID', 'Détails'],
      auditLogs.map((l) => [
        l.createdAt || '',
        l.actor || '',
        l.action || '',
        l.targetType || '',
        l.targetId || '',
        l.details || '',
      ]),
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Shield className="w-4 h-4 text-[#EB764E]" />
          <span>
            {isAr
              ? `سجل عمليات الإدارة (${auditLogs.length})`
              : `Journal d'audit des actions Admin (${auditLogs.length})`}
          </span>
        </div>
        <button
          onClick={handleExport}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${cardBg}`}
        >
          <Download className="w-3.5 h-3.5" />
          CSV
        </button>
      </div>

      <div className={`rounded-3xl border overflow-hidden ${cardBg}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="border-b border-current/10 bg-current/[0.03] text-[11px] uppercase opacity-65">
              <tr>
                <th className="p-4 text-start">{isAr ? 'التاريخ' : 'Date'}</th>
                <th className="p-4 text-start">{isAr ? 'المدير' : 'Acteur'}</th>
                <th className="p-4 text-start">{isAr ? 'العملية' : 'Action'}</th>
                <th className="p-4 text-start">{isAr ? 'التفاصيل' : 'Détails'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-10 text-center opacity-60">
                    {isAr
                      ? 'لا توجد عمليات مسجلة بعد.'
                      : "Aucune action d'administration enregistrée pour le moment."}
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="p-4 whitespace-nowrap opacity-70">
                      {log.createdAt
                        ? new Date(log.createdAt).toLocaleString()
                        : '—'}
                    </td>
                    <td className="p-4 font-semibold">{log.actor || 'admin'}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full bg-[#EB764E]/15 text-[#EB764E] font-bold text-[11px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-4 opacity-80">{log.details || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
