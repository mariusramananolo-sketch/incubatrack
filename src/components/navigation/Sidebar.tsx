import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Award,
  BarChart3,
  Briefcase,
  CalendarClock,
  CheckSquare,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  FolderArchive,
  GitBranch,
  Inbox,
  LayoutDashboard,
  MessageSquareText,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Target,
  Users,
  X,
} from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { Avatar } from '../feedback/Avatar';

interface NavGroup {
  label: string;
  items: {
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    end?: boolean;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Pilotage',
    items: [
      { to: '/', label: "Vue d'ensemble", icon: LayoutDashboard, end: true },
      { to: '/programmes', label: "Programmes d'incubation", icon: Briefcase },
    ],
  },
  {
    label: 'Candidatures',
    items: [
      { to: '/candidatures', label: 'Toutes les candidatures', icon: Inbox, end: true },
      { to: '/candidatures/evaluations', label: 'Évaluations', icon: ClipboardCheck },
      { to: '/candidatures/admissions', label: 'Admissions', icon: CheckSquare },
    ],
  },
  {
    label: 'Accompagnement',
    items: [
      { to: '/entrepreneurs', label: 'Entrepreneurs', icon: Users },
      { to: '/parcours', label: 'Parcours', icon: GitBranch },
      { to: '/coaching', label: 'Coaching', icon: MessageSquareText },
      { to: '/rendez-vous', label: 'Rendez-vous', icon: CalendarClock },
    ],
  },
  {
    label: 'Performance',
    items: [
      { to: '/objectifs', label: 'Objectifs & progression', icon: Target },
      { to: '/evaluations', label: 'Évaluations', icon: Award },
      { to: '/resultats', label: 'Résultats', icon: BarChart3 },
      { to: '/rapports', label: 'Rapports', icon: FileSpreadsheet },
    ],
  },
  {
    label: 'Administration',
    items: [
      { to: '/documents', label: 'Documents', icon: FolderArchive },
      { to: '/equipe', label: 'Équipe', icon: FileText },
      { to: '/parametres', label: 'Paramètres', icon: Settings },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { data } = useAppStore();
  const claire = data.team.find((m) => m.id === 'member-1');

  const navContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full bg-[#FFFFFF] dark:bg-[#292D33] border-r border-[#E2E5E9] dark:border-[#363C44] text-[#181C22] dark:text-[#F1F4F8] select-none">
      {/* En-tête Logo */}
      <div className="flex items-center justify-between gap-2 px-3.5 h-14 border-b border-[#E2E5E9] dark:border-[#363C44] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded bg-[#426B78] flex items-center justify-center shrink-0 shadow-xs">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            >
              <path d="M4 18V9l5-4 5 4v9" />
              <path d="M14 13h6v5" />
              <circle cx="17" cy="9" r="2" stroke="#B78A68" />
            </svg>
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <div className="font-display font-bold text-[15px] tracking-tight leading-tight truncate">
                IncubaTrack
              </div>
              <div className="text-[10.5px] text-[#4B5563] dark:text-[#A5B4C5] truncate">
                Entrepreneur Journey Management
              </div>
            </div>
          )}
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Fermer le menu"
            className="p-1.5 rounded text-[#4B5563] dark:text-[#A5B4C5] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D]"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Déplier le menu' : 'Réduire le menu'}
            title={collapsed ? 'Déplier le menu' : 'Réduire le menu'}
            className="p-1.5 rounded text-[#4B5563] dark:text-[#A5B4C5] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D] transition-colors shrink-0"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Navigation par pôles */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-3.5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <div className="px-2.5 mb-1 text-[11px] font-semibold tracking-wide text-[#6B7280] dark:text-[#8E9DAE]">
                {group.label}
              </div>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={isMobile ? onCloseMobile : undefined}
                      title={collapsed && !isMobile ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-2.5 py-1.5 rounded text-[13px] transition-colors ${
                          isActive
                            ? 'bg-[#426B78] text-white font-medium shadow-xs'
                            : 'text-[#4B5563] dark:text-[#A5B4C5] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D] hover:text-[#181C22] dark:hover:text-[#F1F4F8]'
                        } ${collapsed && !isMobile ? 'justify-center' : ''}`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {(!collapsed || isMobile) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Profil utilisateur & mention prototype */}
      <div className="border-t border-[#E2E5E9] dark:border-[#363C44] p-2.5 space-y-2 shrink-0 bg-[#F7F8FA]/60 dark:bg-[#23262B]/60">
        <div
          className={`flex items-center gap-2.5 ${
            collapsed && !isMobile ? 'justify-center' : ''
          }`}
        >
          <Avatar
            name={claire?.fullName ?? 'Claire RAZAFINDRAKOTO'}
            src={claire?.avatarUrl}
            size="sm"
          />
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate text-[#181C22] dark:text-[#F1F4F8]">
                Claire RAZAFINDRAKOTO
              </div>
              <div className="text-[11px] text-[#4B5563] dark:text-[#A5B4C5] truncate">
                Responsable de l’incubation
              </div>
            </div>
          )}
        </div>
        {(!collapsed || isMobile) && (
          <div className="text-[10px] leading-snug text-[#4B5563]/85 dark:text-[#A5B4C5]/80 pt-1.5 border-t border-[#E2E5E9]/70 dark:border-[#363C44]/70">
            Démonstration interactive — Données fictives — Environnement de présentation
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[64px]' : 'w-[242px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{navContent(false)}</div>
      </aside>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[260px] max-w-[85vw] h-full">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
