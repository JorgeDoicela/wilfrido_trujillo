import React from 'react';
import { LogOut, X } from 'lucide-react';
import { useAuth } from '@/shared/hooks/useAuth';

export interface M365ProfileFlyoutProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout?: () => void;
}

const ROLE_LABELS: Record<string, string> = {
  INGENIERO: 'Coordinador',
  SUPERADMIN: 'Administrador',
  ESTUDIANTE: 'Estudiante',
};

export const M365ProfileFlyout: React.FC<M365ProfileFlyoutProps> = ({
  isOpen,
  onClose,
  onLogout,
}) => {
  const { user, logout } = useAuth();

  if (!isOpen || !user) return null;

  const roleLabel = ROLE_LABELS[user.roleKey] || user.roleKey;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-transparent"
        onClick={onClose}
      />

      <div className="absolute right-3 top-13 z-50 w-76 glass-dropdown p-4 animate-fadeIn select-none shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <span className="text-xs font-semibold text-white">Cuenta</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de cuenta"
            className="text-ink-muted hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-start gap-3 py-3.5 border-b border-white/10">
          <div className="relative flex-shrink-0">
            <div className="w-11 h-11 rounded-full bg-white/15 border border-white/25 text-white text-sm font-bold flex items-center justify-center backdrop-blur-md">
              {user.fullName ? user.fullName[0].toUpperCase() : 'U'}
            </div>
            <span className="w-3 h-3 bg-emerald-400 border-2 border-surface-noir rounded-full absolute bottom-0 right-0" />
          </div>

          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-white truncate">
              {user.fullName}
            </span>
            <span className="text-xs text-ink-muted truncate">
              {user.email}
            </span>
            <div className="mt-1 flex items-center gap-2 text-[11px] text-ink-muted">
              <span className="font-medium text-white/90">{roleLabel}</span>
              {user.identification && (
                <>
                  <span>·</span>
                  <span className="font-mono">{user.identification}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="pt-2.5">
          <button
            type="button"
            onClick={() => {
              logout();
              onClose();
              onLogout?.();
            }}
            className="w-full py-2 px-2.5 rounded-lg text-xs text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 border border-transparent hover:border-rose-500/20 flex items-center gap-2 transition-all cursor-pointer text-left font-medium"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </div>
    </>
  );
};
