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
  return (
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
        detail={
          isAr ? 'ترجمة العناوين والأوصاف' : 'Titres, descriptions et souhaits'
        }
        ok
      />
      <HealthCard
        cardBg={cardBg}
        icon={ClipboardCheck}
        title={isAr ? 'المراجعة قبل النشر' : 'Modération pré-publication'}
        status="Activée"
        detail={`${pendingListingsCount} en attente`}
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
        title={
          isAr ? 'محرك الرغبات والتوصيات' : 'DB Wishlists & Recs Engine'
        }
        status={`${health?.wishlistsCount ?? 0} wishlists`}
        detail="PostgreSQL wishlists + Double Coincidence"
        ok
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
