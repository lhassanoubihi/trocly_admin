import React from 'react';
import {
  Bell,
  ClipboardCheck,
  Cloud,
  MapPin,
  MessageSquare,
  Server,
  Shield,
  Sparkles,
  Star,
} from 'lucide-react';

interface SystemHealthTabProps {
  health: any;
  pendingListingsCount: number;
  isAr: boolean;
  cardBg: string;
}

export const SystemHealthTab: React.FC<SystemHealthTabProps> = ({
  health,
  pendingListingsCount,
  isAr,
  cardBg,
}) => {
  const isApiOnline = Boolean(health && health.database);
  const offlineLabel = isAr ? 'غير متصل' : 'Hors ligne';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <HealthCard
        cardBg={cardBg}
        icon={Server}
        title={isAr ? 'قاعدة البيانات' : 'Base de données'}
        status={isApiOnline ? health.database : offlineLabel}
        detail={
          isApiOnline
            ? `${health?.dbLatencyMs ?? '—'} ms`
            : isAr
              ? 'تعذر الاتصال بالخادم'
              : 'Serveur API inaccessible'
        }
        ok={isApiOnline}
      />
      <HealthCard
        cardBg={cardBg}
        icon={MessageSquare}
        title="WhatsApp Cloud API"
        status={
          !isApiOnline
            ? offlineLabel
            : health?.whatsappConfigured
              ? isAr
                ? 'نشط (OTP مرة واحدة)'
                : 'Actif (OTP 1 fois)'
              : isAr
                ? 'وضع التطوير'
                : 'Mode Dev'
        }
        detail="Meta Graph API v25.0"
        ok={Boolean(isApiOnline && health?.whatsappConfigured)}
      />
      <HealthCard
        cardBg={cardBg}
        icon={Bell}
        title="Firebase Push (FCM)"
        status={
          !isApiOnline
            ? offlineLabel
            : health?.fcmConfigured
              ? isAr
                ? 'مُهيأ'
                : 'Configuré'
              : isAr
                ? 'إشعارات داخلية فقط'
                : 'Base in-app active'
        }
        detail={isAr ? 'إشعارات فورية' : 'Notifications temps réel'}
        ok={Boolean(isApiOnline && health?.fcmConfigured)}
      />
      <HealthCard
        cardBg={cardBg}
        icon={Cloud}
        title={isAr ? 'وسائط Cloudinary' : 'Cloudinary Médias'}
        status={
          !isApiOnline
            ? offlineLabel
            : health?.cloudinaryConfigured
              ? isAr
                ? 'متصل'
                : 'Connecté'
              : isAr
                ? 'تخزين محلي'
                : 'Stockage local'
        }
        detail={isAr ? 'ضغط الصور و CDN' : 'Compression & CDN images'}
        ok={Boolean(isApiOnline && health?.cloudinaryConfigured)}
      />
      <HealthCard
        cardBg={cardBg}
        icon={Sparkles}
        title={isAr ? 'الترجمة التلقائية للعربية' : 'Traduction Arabe Auto'}
        status={isApiOnline ? (isAr ? 'نشطة (FR ⇄ AR)' : 'Active (FR ⇄ AR)') : offlineLabel}
        detail={
          isAr ? 'ترجمة العناوين والأوصاف' : 'Titres, descriptions et souhaits'
        }
        ok={isApiOnline}
      />
      <HealthCard
        cardBg={cardBg}
        icon={ClipboardCheck}
        title={isAr ? 'المراجعة قبل النشر' : 'Modération pré-publication'}
        status={isApiOnline ? (isAr ? 'مفعّلة' : 'Activée') : offlineLabel}
        detail={
          isAr
            ? `${pendingListingsCount} قيد الانتظار`
            : `${pendingListingsCount} en attente`
        }
        ok={isApiOnline}
      />
      <HealthCard
        cardBg={cardBg}
        icon={Shield}
        title={isAr ? 'التدقيق الذكي LLM' : 'LLM Content Moderation'}
        status={
          isApiOnline
            ? health?.llmModeration?.activeProvider || (isAr ? 'نشط' : 'Active')
            : offlineLabel
        }
        detail={
          isAr
            ? `${health?.llmModeration?.totalChecked ?? 0} تم فحصها · ${health?.llmModeration?.blockedCount ?? 0} محظورة`
            : `${health?.llmModeration?.totalChecked ?? 0} analysées · ${health?.llmModeration?.blockedCount ?? 0} bloquées`
        }
        ok={isApiOnline}
      />
      <HealthCard
        cardBg={cardBg}
        icon={MessageSquare}
        title={isAr ? 'الدردشة الفورية' : 'Messagerie Temps Réel'}
        status={isApiOnline ? 'PostgreSQL + Socket.IO' : offlineLabel}
        detail={
          isAr
            ? 'تخزين دائم للرسائل وإيصالات القراءة'
            : 'Persistance PostgreSQL + Temps réel'
        }
        ok={isApiOnline}
      />
      <HealthCard
        cardBg={cardBg}
        icon={MapPin}
        title={isAr ? 'نقطة اللقاء المثلى' : 'Optimal Safe Meeting Point'}
        status={isApiOnline ? 'Geodesic + OSM' : offlineLabel}
        detail={
          isAr
            ? 'نقطة منتصف متساوية المسافة ومناطق آمنة'
            : 'Spherical Midpoint & Equidistance'
        }
        ok={isApiOnline}
      />
      <HealthCard
        cardBg={cardBg}
        icon={Star}
        title={
          isAr ? 'محرك الرغبات والتوصيات' : 'DB Wishlists & Recs Engine'
        }
        status={
          isApiOnline
            ? isAr
              ? `${health?.wishlistsCount ?? 0} رغبة`
              : `${health?.wishlistsCount ?? 0} wishlists`
            : offlineLabel
        }
        detail="PostgreSQL wishlists + Double Coincidence"
        ok={isApiOnline}
      />
    </div>
  );
};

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
            ok
              ? 'bg-emerald-500/15 text-emerald-600'
              : 'bg-amber-500/15 text-amber-600'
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
