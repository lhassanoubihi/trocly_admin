import React from 'react';
import { Check, Trash2, X } from 'lucide-react';
import { CAT_AR, CITY_AR, MOROCCAN_CITIES, type UserFormState } from '../types/admin';

interface AdminModalsProps {
  isAr: boolean;
  dark: boolean;
  cardBg: string;
  inspectListing: any | null;
  setInspectListing: (listing: any | null) => void;
  rejectModalListing: any | null;
  setRejectModalListing: (listing: any | null) => void;
  rejectReason: string;
  setRejectReason: (reason: string) => void;
  userModalOpen: boolean;
  setUserModalOpen: (open: boolean) => void;
  editingUser: any | null;
  userForm: UserFormState;
  setUserForm: (form: UserFormState) => void;
  userSaving: boolean;
  statusBadge: (status: string) => React.ReactNode;
  resolvePhotoUrl: (url?: string) => string;
  handleApproveListing: (id: string) => void;
  handleDeleteListing: (listing: any) => void;
  handleConfirmReject: (e: React.FormEvent) => void;
  handleSaveUser: (e: React.FormEvent) => void;
}

/**
 * Renders the three administrative dialogs (Listing Inspection, Rejection Reason, and User Create/Edit)
 * with consistent ARIA semantics, backdrop dismissal, and dark-mode contrast.
 */
export const AdminModals: React.FC<AdminModalsProps> = ({
  isAr,
  dark,
  cardBg,
  inspectListing,
  setInspectListing,
  rejectModalListing,
  setRejectModalListing,
  rejectReason,
  setRejectReason,
  userModalOpen,
  setUserModalOpen,
  editingUser,
  userForm,
  setUserForm,
  userSaving,
  statusBadge,
  resolvePhotoUrl,
  handleApproveListing,
  handleDeleteListing,
  handleConfirmReject,
  handleSaveUser,
}) => {
  const inputClass = `w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none ${
    dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
  }`;

  return (
    <>
      {/* ==================== MODAL: INSPECT LISTING ==================== */}
      {inspectListing && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectListing(null);
          }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className={`w-full max-w-2xl rounded-3xl p-6 border max-h-[90vh] overflow-y-auto ${cardBg}`}>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  {statusBadge(inspectListing.status)}
                  <span className="text-xs opacity-60">
                    {new Date(inspectListing.createdAt).toLocaleString()}
                  </span>
                </div>
                <h2 className="text-xl font-extrabold">{inspectListing.title}</h2>
                {inspectListing.titleAr && (
                  <p className="text-sm text-[#EB764E] font-bold mt-0.5" dir="rtl">
                    {inspectListing.titleAr}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setInspectListing(null)}
                aria-label={isAr ? 'إغلاق' : 'Fermer'}
                className="p-2 rounded-xl bg-current/[0.06] hover:bg-current/[0.12]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {inspectListing.photos?.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-4">
                {inspectListing.photos.map((p: string, i: number) => (
                  <img
                    key={i}
                    src={resolvePhotoUrl(p)}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-full h-36 object-cover rounded-2xl border border-current/10"
                  />
                ))}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-xl bg-[#EB764E]/15 text-[#EB764E] font-bold">
                  {isAr ? CAT_AR[inspectListing.category] || inspectListing.category : inspectListing.category}
                </span>
                <span className="px-3 py-1 rounded-xl bg-current/[0.06] font-bold">
                  {isAr ? CITY_AR[inspectListing.city] || inspectListing.city : inspectListing.city}
                </span>
                <span className="px-3 py-1 rounded-xl bg-current/[0.06] font-bold">
                  {isAr ? 'الحالة :' : 'État :'} {inspectListing.condition}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-current/[0.04]">
                <p className="font-bold opacity-60 mb-1">Description (FR)</p>
                <p className="leading-relaxed">
                  {inspectListing.description || (isAr ? 'بدون وصف.' : 'Aucune description.')}
                </p>
                {inspectListing.descriptionAr && (
                  <div className="mt-3 pt-3 border-t border-current/10" dir="rtl">
                    <p className="font-bold opacity-60 mb-1">الوصف (AR)</p>
                    <p className="leading-relaxed">{inspectListing.descriptionAr}</p>
                  </div>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-current/[0.04]">
                <p className="font-bold opacity-60 mb-1">
                  {isAr ? 'المالك' : 'Propriétaire'}
                </p>
                <p className="font-bold">{inspectListing.ownerName}</p>
                <p className="opacity-70">
                  {inspectListing.ownerPhone} {inspectListing.ownerEmail ? `· ${inspectListing.ownerEmail}` : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-current/10">
              {inspectListing.status !== 'active' && inspectListing.status !== 'exchanged' && (
                <button
                  onClick={() => handleApproveListing(inspectListing.id)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  {isAr ? 'موافقة ونشر' : 'Approuver & Publier'}
                </button>
              )}
              <button
                onClick={() => {
                  setRejectModalListing(inspectListing);
                  setRejectReason('');
                }}
                className="py-2.5 px-4 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400 text-xs font-bold"
              >
                {isAr ? 'رفض مع سبب' : 'Refuser avec motif'}
              </button>
              <button
                onClick={() => handleDeleteListing(inspectListing)}
                className="py-2.5 px-4 rounded-xl bg-red-600 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {isAr ? 'حذف' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: REJECT REASON ==================== */}
      {rejectModalListing && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRejectModalListing(null);
          }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form onSubmit={handleConfirmReject} className={`w-full max-w-md rounded-3xl p-6 border ${cardBg}`}>
            <h3 className="font-extrabold text-base mb-1">
              {isAr ? 'رفض الإعلان' : "Refuser l'annonce"}
            </h3>
            <p className="text-xs opacity-65 mb-4">{rejectModalListing.title}</p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              required
              placeholder={
                isAr
                  ? 'اكتب سبب الرفض (صور غير واضحة، محتوى مخالف...)'
                  : 'Motif du refus (photos floues, objet interdit, doublon...)'
              }
              className={`w-full p-3 rounded-2xl border text-xs outline-none ${
                dark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0] border-black/10'
              }`}
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => setRejectModalListing(null)}
                className="px-4 py-2 rounded-xl bg-current/[0.06] text-xs font-bold"
              >
                {isAr ? 'إلغاء' : 'Annuler'}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
              >
                {isAr ? 'تأكيد الرفض' : 'Confirmer le refus'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODAL: CREATE / EDIT USER ==================== */}
      {userModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setUserModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveUser}
            className={`w-full max-w-lg rounded-3xl p-6 border space-y-4 ${cardBg}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base">
                {editingUser
                  ? isAr ? 'تعديل المستخدم' : "Modifier l'utilisateur"
                  : isAr ? 'إضافة مستخدم جديد' : 'Ajouter un nouvel utilisateur'}
              </h3>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                aria-label={isAr ? 'إغلاق' : 'Fermer'}
                className="p-2 rounded-xl bg-current/[0.06] hover:bg-current/[0.12]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold opacity-70 block mb-1">
                  {isAr ? 'الاسم الكامل *' : 'Nom complet *'}
                </label>
                <input
                  required
                  value={userForm.displayName}
                  onChange={(e) => setUserForm({ ...userForm, displayName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold opacity-70 block mb-1">
                  {isAr ? 'رقم واتساب *' : 'WhatsApp (+212) *'}
                </label>
                <input
                  required
                  placeholder="0612345678"
                  value={userForm.whatsappNumber}
                  onChange={(e) => setUserForm({ ...userForm, whatsappNumber: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold opacity-70 block mb-1">
                  {isAr ? 'البريد الإلكتروني' : 'Adresse e-mail'}
                </label>
                <input
                  type="email"
                  placeholder="membre@trocly.ma"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold opacity-70 block mb-1">
                  {editingUser
                    ? isAr ? 'كلمة مرور جديدة (اختياري)' : 'Nouveau mot de passe (optionnel)'
                    : isAr ? 'كلمة المرور (6 أحرف+)' : 'Mot de passe (6 car. min)'}
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-[11px] font-bold opacity-70 block mb-1">
                  {isAr ? 'المدينة' : 'Ville'}
                </label>
                <select
                  value={userForm.cityId}
                  onChange={(e) => setUserForm({ ...userForm, cityId: Number(e.target.value) })}
                  className={inputClass}
                >
                  {MOROCCAN_CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isAr ? c.ar : c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold opacity-70 block mb-1">
                  {isAr ? 'الدور' : 'Rôle'}
                </label>
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  className={inputClass}
                >
                  <option value="user">{isAr ? 'عضو عادي' : 'Membre standard'}</option>
                  <option value="admin">{isAr ? 'مدير (Admin)' : 'Administrateur'}</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-5 pt-1">
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={userForm.whatsappVerified}
                  onChange={(e) => setUserForm({ ...userForm, whatsappVerified: e.target.checked })}
                  className="accent-[#EB764E]"
                />
                {isAr ? 'واتساب موثق (بدون OTP)' : 'WhatsApp vérifié (connexion directe)'}
              </label>
              {editingUser && (
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={userForm.isActive}
                    onChange={(e) => setUserForm({ ...userForm, isActive: e.target.checked })}
                    className="accent-[#EB764E]"
                  />
                  {isAr ? 'الحساب نشط' : 'Compte actif'}
                </label>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-current/10">
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-current/[0.06] text-xs font-bold"
              >
                {isAr ? 'إلغاء' : 'Annuler'}
              </button>
              <button
                type="submit"
                disabled={userSaving}
                className="px-5 py-2.5 rounded-xl bg-[#EB764E] hover:bg-[#d9653e] text-white text-xs font-bold disabled:opacity-60"
              >
                {userSaving
                  ? '...'
                  : editingUser
                    ? isAr ? 'حفظ التغييرات' : 'Enregistrer'
                    : isAr ? 'إنشاء المستخدم' : 'Créer le compte'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};
