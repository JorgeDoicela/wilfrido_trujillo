import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutGrid,
  FileText,
  Users,
  Award,
  Calendar,
  Search,
  PanelLeftClose,
  PanelLeft,
  Briefcase,
  ChevronRight,
  Plus,
  RefreshCw,
  Layers,
  X,
} from 'lucide-react';
import { useAuth } from '@/shared/hooks/useAuth';
import { Can } from '@/shared/components/Can';
import { M365ProfileFlyout } from './M365ProfileFlyout';
import { M365WaffleMenu } from './M365WaffleMenu';
import { AmbientBackground } from './AmbientBackground';
import { BrandLogo } from './BrandLogo';
import { GlassScrollbar } from './ui/GlassScrollbar';
import type { Workspace } from '@/shared/types/workspace.types';

export interface FluentShellProps {
  children: React.ReactNode;
  workspaces: Workspace[];
  certificatesCount: number;
  selectedWorkspace: Workspace | null;
  onSelectWorkspace: (ws: Workspace) => void;
  activeNavTab: string;
  onSelectNavTab: (tab: string) => void;
  onSync?: () => Promise<void>;
  onOpenCreateWorkspaceModal?: () => void;
  onLogout?: () => void;
}

const ROLE_LABELS: Record<string, string> = {
  INGENIERO: 'Coordinador',
  SUPERADMIN: 'Administrador',
  ESTUDIANTE: 'Estudiante',
};

export const FluentShell: React.FC<FluentShellProps> = ({
  children,
  workspaces,
  certificatesCount,
  selectedWorkspace,
  onSelectWorkspace,
  activeNavTab,
  onSelectNavTab,
  onSync,
  onOpenCreateWorkspaceModal,
  onLogout,
}) => {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isWaffleOpen, setIsWaffleOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const practicasSpaces = useMemo(
    () => workspaces.filter((ws) => ws.type === 'PRACTICAS'),
    [workspaces],
  );
  const vinculacionSpaces = useMemo(
    () => workspaces.filter((ws) => ws.type === 'VINCULACION'),
    [workspaces],
  );
  const eventoSpaces = useMemo(
    () => workspaces.filter((ws) => ws.type === 'EVENTO'),
    [workspaces],
  );

  const navItems = [
    { id: 'practicas', label: 'Prácticas', fullName: 'Prácticas Preprofesionales', icon: FileText, count: practicasSpaces.length },
    { id: 'vinculacion', label: 'Vinculación', fullName: 'Vinculación con la Sociedad', icon: Users, count: vinculacionSpaces.length },
    { id: 'eventos', label: 'Eventos', fullName: 'Conferencias y Eventos', icon: Calendar, count: eventoSpaces.length },
    { id: 'certificados', label: 'Certificados', fullName: 'Certificados y Registro QR', icon: Award, count: certificatesCount },
    { id: 'espacios', label: 'Espacios', fullName: 'Catálogo de Espacios', icon: Layers, count: workspaces.length },
  ];

  const currentNav = navItems.find((item) => item.id === activeNavTab) || navItems[0];

  // Atajo global Ctrl+K / Cmd+K para enfocar buscador
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchInputRef.current) {
        setSearchQuery('');
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return workspaces.filter(
      (ws) =>
        ws.title.toLowerCase().includes(q) ||
        ws.accessCode.toLowerCase().includes(q) ||
        (ws.description && ws.description.toLowerCase().includes(q)),
    );
  }, [searchQuery, workspaces]);

  const handleRefresh = async () => {
    if (isRefreshing || !onSync) return;
    try {
      setIsRefreshing(true);
      await onSync();
    } finally {
      setIsRefreshing(false);
    }
  };

  const contextualSpaces =
    activeNavTab === 'practicas'
      ? practicasSpaces
      : activeNavTab === 'vinculacion'
      ? vinculacionSpaces
      : activeNavTab === 'eventos'
      ? eventoSpaces
      : [];

  const getHeaderMeta = () => {
    switch (activeNavTab) {
      case 'certificados':
        return {
          category: 'Acreditación y Validación Digital',
          title: 'Certificados Oficiales con Código QR',
          subtitle: 'Consulta, descarga y emisión de certificados institucionales',
        };
      case 'eventos':
        return {
          category: 'Conferencias y Seminarios',
          title:
            selectedWorkspace?.type === 'EVENTO'
              ? selectedWorkspace.title
              : 'Conferencias y Eventos',
          subtitle: 'Materiales de apoyo, encuestas de satisfacción y acceso QR',
        };
      case 'vinculacion':
        return {
          category: 'Servicio Comunitario',
          title:
            selectedWorkspace?.type === 'VINCULACION'
              ? selectedWorkspace.title
              : 'Proyectos de Vinculación con la Sociedad',
          subtitle: 'Seguimiento documental y control de horas comunitarias',
        };
      case 'espacios':
        return {
          category: 'Administración Académica',
          title: 'Catálogo General de Espacios',
          subtitle: 'Espacios de prácticas, vinculación y conferencias registrados',
        };
      case 'practicas':
      default:
        return {
          category: 'Expediente Académico',
          title:
            selectedWorkspace?.type === 'PRACTICAS'
              ? selectedWorkspace.title
              : 'Prácticas Preprofesionales',
          subtitle: 'Seguimiento de inducción, evaluación, formatos y bitácoras RRA',
        };
    }
  };

  const meta = getHeaderMeta();

  return (
    <div className="min-h-screen flex flex-col bg-surface-noir text-ink-primary font-sans antialiased relative selection:bg-brand/40 selection:text-white">
      <AmbientBackground />
      <GlassScrollbar topOffsetPx={56} />

      {/* 1. SUITE BAR */}
      <header className="h-[52px] glass-suite-bar text-ink-primary px-4 flex items-center justify-between sticky top-0 z-40 select-none">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsWaffleOpen(!isWaffleOpen);
              setIsProfileOpen(false);
            }}
            title="Aplicaciones"
            className="w-9 h-9 rounded-lg text-white hover:bg-white/15 flex items-center justify-center transition-colors cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>

          <div
            onClick={() => {
              window.location.hash = '';
            }}
            title="Ir al inicio"
            className="flex items-center gap-2.5 pl-1 cursor-pointer hover:opacity-90 transition-opacity"
          >
            <BrandLogo size={26} />
            <span className="text-[15px] font-medium tracking-[-0.02em] text-ink-primary">
              Wilfrido Trujillo
            </span>
          </div>
        </div>

        {/* Buscador Global Conectado (Ctrl+K) */}
        <div className="flex-1 max-w-md mx-4 relative hidden md:flex items-center">
          <Search className="w-3.5 h-3.5 absolute left-3.5 text-ink-muted pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Buscar espacios por nombre o código (Ctrl+K)..."
            value={searchQuery}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setTimeout(() => setIsSearchFocused(false), 150)}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-8.5 pl-9 pr-14 text-xs bg-white/[0.06] hover:bg-white/[0.1] focus:bg-white/[0.12] text-ink-primary placeholder:text-ink-muted rounded-full border border-white/15 focus:border-brand focus:outline-none transition-all backdrop-blur-xl"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2.5 p-1 text-ink-muted hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="absolute right-2.5 text-[10px] bg-white/10 text-ink-primary/80 border border-white/15 px-2 py-0.5 rounded-full pointer-events-none hidden lg:inline font-mono">
              Ctrl+K
            </kbd>
          )}

          {isSearchFocused && searchQuery.trim().length > 0 && (
            <div className="absolute top-10 inset-x-0 glass-dropdown p-2 z-50 shadow-2xl max-h-72 overflow-y-auto">
              {searchResults.length === 0 ? (
                <div className="px-3 py-2.5 text-xs text-ink-muted">
                  Sin espacios coincidentes para &quot;{searchQuery.trim()}&quot;.
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  {searchResults.map((ws) => (
                    <button
                      key={ws.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onSelectWorkspace(ws);
                        if (ws.type === 'PRACTICAS') onSelectNavTab('practicas');
                        else if (ws.type === 'VINCULACION') onSelectNavTab('vinculacion');
                        else if (ws.type === 'EVENTO') onSelectNavTab('eventos');
                        setSearchQuery('');
                        setIsSearchFocused(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/10 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{ws.title}</div>
                        <div className="text-[11px] text-ink-muted font-mono">{ws.accessCode}</div>
                      </div>
                      <span className="text-[10px] text-ink-muted uppercase shrink-0">{ws.type}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Perfil de Usuario */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setIsProfileOpen(!isProfileOpen);
              setIsWaffleOpen(false);
            }}
            title={`Cuenta: ${user?.fullName || 'Usuario'}`}
            className="flex items-center gap-2 p-1 rounded-lg hover:bg-white/15 transition-colors cursor-pointer text-left"
          >
            <div className="relative flex-shrink-0">
              <div className="w-7 h-7 rounded-full bg-white/20 border border-white/30 text-white text-xs font-bold flex items-center justify-center backdrop-blur-md shadow-sm">
                {user?.fullName ? user.fullName[0].toUpperCase() : 'U'}
              </div>
              <span className="w-2.5 h-2.5 bg-emerald-400 border-2 border-surface-noir rounded-full absolute -bottom-0.5 -right-0.5" />
            </div>

            <div className="hidden lg:flex flex-col leading-none">
              <span className="text-xs font-semibold text-ink-primary truncate max-w-[140px]">
                {user?.fullName}
              </span>
              <span className="text-[10px] text-ink-muted">
                {user?.roleKey ? ROLE_LABELS[user.roleKey] || user.roleKey : ''}
              </span>
            </div>
          </button>
        </div>

        <M365WaffleMenu
          isOpen={isWaffleOpen}
          onClose={() => setIsWaffleOpen(false)}
          onSelectNavTab={onSelectNavTab}
        />

        <M365ProfileFlyout
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          onLogout={onLogout}
        />
      </header>

      {/* 2. BODY: SIDEBAR + CONTENT */}
      <div className="flex-1 flex w-full">
        <aside
          className={`glass-sidebar border-r border-white/10 flex flex-col justify-between py-2.5 flex-shrink-0 z-20 select-none transition-all duration-200 ${
            isSidebarOpen ? 'w-64 px-3' : 'w-14 items-center px-1'
          }`}
        >
          {isSidebarOpen ? (
            <div className="flex flex-col gap-3 flex-1 min-h-0">
              <div className="flex flex-col gap-1">
                <div className="px-2 pt-0.5 pb-1 text-[11px] font-semibold text-ink-muted uppercase tracking-wider">
                  Módulos
                </div>
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNavTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectNavTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-brand/20 text-ink-primary font-semibold border border-brand/50 shadow-[0_4px_18px_rgba(0,0,0,0.4)] backdrop-blur-xl'
                          : 'text-ink-muted hover:bg-white/[0.06] hover:text-ink-primary border border-transparent hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-ink-muted'}`} />
                        <span className="truncate">{item.fullName}</span>
                      </div>
                      <span className={`text-[10px] font-mono ${isActive ? 'text-white' : 'text-ink-muted'}`}>
                        {item.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {contextualSpaces.length > 0 && (
                <>
                  <div className="h-px bg-white/10" />
                  <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider px-2">
                        Espacios activos
                      </span>
                      <div className="flex flex-col gap-1.5 pr-0.5">
                        {contextualSpaces.map((ws) => {
                          const isSelected = selectedWorkspace?.id === ws.id;
                          return (
                            <button
                              key={ws.id}
                              type="button"
                              onClick={() => onSelectWorkspace(ws)}
                              className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-white/15 border-white/30 text-white font-semibold shadow-sm backdrop-blur-md'
                                  : 'bg-white/[0.04] border-white/10 text-ink-primary hover:bg-white/[0.08] hover:border-white/20'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 font-medium truncate">
                                <Briefcase className="w-3.5 h-3.5 text-white flex-shrink-0" />
                                <span className="truncate text-white">{ws.title}</span>
                              </div>
                              <div className="text-[10px] text-ink-muted font-mono mt-0.5 pl-5">
                                {ws.accessCode}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="mt-auto pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(false)}
                  title="Contraer barra lateral"
                  className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-ink-muted hover:text-white hover:bg-white/[0.08] rounded-lg transition-colors cursor-pointer"
                >
                  <span>Contraer barra</span>
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col justify-between items-center h-full w-full py-1">
              <div className="flex flex-col items-center gap-1.5 w-full">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNavTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectNavTab(item.id)}
                      title={item.fullName}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center relative transition-all group cursor-pointer ${
                        isActive
                          ? 'bg-brand/25 text-ink-primary border border-brand/55 shadow-[0_4px_16px_rgba(0,0,0,0.4)] backdrop-blur-xl'
                          : 'text-ink-muted hover:text-ink-primary hover:bg-white/[0.06]'
                      }`}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-2 bottom-2 w-[3px] bg-brand rounded-r-md" />
                      )}
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-ink-muted group-hover:text-white'}`} />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                title="Expandir barra lateral"
                className="w-10 h-10 rounded-lg text-ink-muted hover:text-white hover:bg-white/[0.08] flex items-center justify-center transition-colors cursor-pointer"
              >
                <PanelLeft className="w-4 h-4" />
              </button>
            </div>
          )}
        </aside>

        {/* 3. WORKSPACE AREA */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="glass-command-bar select-none">
            <div className="flex items-center gap-2">
              {onOpenCreateWorkspaceModal && (
                <Can do="workspace:create">
                  <button
                    type="button"
                    onClick={onOpenCreateWorkspaceModal}
                    className="glass-command-btn glass-command-btn--primary"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nuevo</span>
                  </button>
                </Can>
              )}

              {onSync && (
                <button
                  type="button"
                  onClick={() => void handleRefresh()}
                  disabled={isRefreshing}
                  className="glass-command-btn"
                  title="Sincronizar datos con el servidor"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-white' : ''}`} />
                  <span>{isRefreshing ? 'Sincronizando...' : 'Sincronizar'}</span>
                </button>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-1.5 text-xs text-ink-muted">
              <span>Gestión Académica</span>
              <ChevronRight className="w-3 h-3 text-ink-muted" />
              <span className="font-semibold text-white">{currentNav.fullName}</span>
            </div>
          </div>

          <main className="flex-1 p-5 md:p-6 overflow-y-auto flex flex-col gap-6 relative z-10">
            <div className="glass-card p-6 md:p-7 shadow-2xl">
              <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider block mb-1">
                {meta.category}
              </span>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                {meta.title}
              </h1>
              {meta.subtitle && (
                <p className="text-xs text-ink-muted mt-1">{meta.subtitle}</p>
              )}
            </div>

            <div className="flex flex-col gap-5">
              {children}
            </div>

            <footer className="mt-auto pt-6 text-xs text-ink-muted border-t border-white/10">
              <span>© {new Date().getFullYear()} Wilfrido Trujillo</span>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
};
