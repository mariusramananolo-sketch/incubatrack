import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  Menu,
  Monitor,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';
import { useTheme } from '../../hooks/useTheme';
import { ThemeMode } from '../../types';
import { computeObjectiveStatus, daysBetween, REFERENCE_TODAY } from '../../utils/formatters';
import { Avatar } from '../feedback/Avatar';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

const ROUTE_LABELS: Record<string, string> = {
  '': "Vue d'ensemble",
  programmes: "Programmes d'incubation",
  candidatures: 'Candidatures',
  evaluations: 'Évaluations',
  admissions: 'Admissions',
  entrepreneurs: 'Entrepreneurs',
  parcours: 'Parcours',
  coaching: 'Coaching',
  'rendez-vous': 'Rendez-vous',
  objectifs: 'Objectifs & progression',
  resultats: 'Résultats',
  rapports: 'Rapports',
  documents: 'Documents',
  equipe: 'Équipe',
  parametres: 'Paramètres',
};

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu }) => {
  const { data, periodFilter, setPeriodFilter } = useAppStore();
  const { themeMode, setThemeMode } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Fil d'Ariane dynamique
  const breadcrumbs = useMemo(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    if (segments.length === 0) {
      return [{ label: "Vue d'ensemble", to: '/' }];
    }
    const items: { label: string; to: string }[] = [{ label: 'Accueil', to: '/' }];
    let acc = '';
    segments.forEach((seg, idx) => {
      acc += `/${seg}`;
      let label = ROUTE_LABELS[seg];
      if (!label && idx > 0) {
        const parent = segments[idx - 1];
        if (parent === 'programmes') {
          label = data.programs.find((p) => p.id === seg)?.name ?? 'Détail programme';
        } else if (parent === 'candidatures') {
          label = data.applications.find((a) => a.id === seg)?.reference ?? 'Dossier candidature';
        } else if (parent === 'entrepreneurs') {
          label = data.entrepreneurs.find((e) => e.id === seg)?.fullName ?? 'Fiche entrepreneur';
        } else if (parent === 'parcours') {
          const j = data.journeys.find((jr) => jr.id === seg);
          const ent = j ? data.entrepreneurs.find((e) => e.id === j.entrepreneurId) : undefined;
          label = ent ? `Parcours · ${ent.fullName}` : 'Détail parcours';
        }
      }
      items.push({ label: label ?? seg, to: acc });
    });
    return items;
  }, [location.pathname, data.programs, data.applications, data.entrepreneurs, data.journeys]);

  // Recherche globale (candidatures, entrepreneurs, programmes, séances)
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const results: { type: string; title: string; subtitle: string; path: string }[] = [];

    data.entrepreneurs.forEach((e) => {
      if (
        e.fullName.toLowerCase().includes(q) ||
        e.companyName.toLowerCase().includes(q) ||
        e.sector.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'Entrepreneur',
          title: e.fullName,
          subtitle: `${e.companyName} · ${e.city}`,
          path: `/entrepreneurs/${e.id}`,
        });
      }
    });

    data.applications.forEach((a) => {
      if (
        a.candidateName.toLowerCase().includes(q) ||
        a.projectName.toLowerCase().includes(q) ||
        a.reference.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'Candidature',
          title: `${a.reference} · ${a.projectName}`,
          subtitle: `${a.candidateName} · ${a.status}`,
          path: `/candidatures/${a.id}`,
        });
      }
    });

    data.programs.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)) {
        results.push({
          type: 'Programme',
          title: p.name,
          subtitle: `${p.code} · ${p.status}`,
          path: `/programmes/${p.id}`,
        });
      }
    });

    data.sessions.forEach((s) => {
      if (s.subject.toLowerCase().includes(q) || s.type.toLowerCase().includes(q)) {
        const ent = data.entrepreneurs.find((e) => e.id === s.entrepreneurId);
        results.push({
          type: 'Séance coaching',
          title: s.subject,
          subtitle: `${ent?.fullName ?? 'Entrepreneur'} · ${s.date}`,
          path: '/coaching',
        });
      }
    });

    return results.slice(0, 8);
  }, [query, data]);

  // Alertes prioritaires calculées
  const notifications = useMemo(() => {
    const items: { id: string; title: string; detail: string; path: string }[] = [];

    // Objectifs en retard
    data.objectives.forEach((obj) => {
      if (computeObjectiveStatus(obj) === 'En retard') {
        const ent = data.entrepreneurs.find((e) => e.id === obj.entrepreneurId);
        items.push({
          id: `n-obj-${obj.id}`,
          title: `Objectif en retard : ${obj.title}`,
          detail: `${ent?.fullName ?? 'Entrepreneur'} · Échéance ${obj.deadline}`,
          path: `/objectifs`,
        });
      }
    });

    // Candidatures à examiner
    const pendingApps = data.applications.filter(
      (a) => a.status === 'À examiner' || a.status === 'Soumise'
    );
    if (pendingApps.length > 0) {
      items.push({
        id: 'n-apps',
        title: `${pendingApps.length} candidature(s) en attente d’instruction`,
        detail: 'Affecter un évaluateur ou planifier un examen.',
        path: '/candidatures/evaluations',
      });
    }

    // Entrepreneurs sans rendez-vous récent (> 30 jours)
    data.entrepreneurs
      .filter((e) => e.status === 'Actif')
      .forEach((e) => {
        const sessions = data.sessions
          .filter((s) => s.entrepreneurId === e.id && s.status !== 'Annulée')
          .sort((a, b) => b.date.localeCompare(a.date));
        const latest = sessions[0];
        if (!latest || daysBetween(latest.date, REFERENCE_TODAY) > 30) {
          items.push({
            id: `n-rdv-${e.id}`,
            title: `Sans rendez-vous récent : ${e.fullName}`,
            detail: `${e.companyName} · Dernier point > 30 jours`,
            path: `/entrepreneurs/${e.id}`,
          });
        }
      });

    return items.slice(0, 7);
  }, [data]);

  const claire = data.team.find((m) => m.id === 'member-1');

  const themeOptions: { mode: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { mode: 'light', label: 'Clair', icon: Sun },
    { mode: 'dark', label: 'Sombre', icon: Moon },
    { mode: 'system', label: 'Système', icon: Monitor },
  ];

  return (
    <header className="sticky top-0 z-30 h-14 px-3 sm:px-4 bg-[#FFFFFF] dark:bg-[#292D33] border-b border-[#E2E5E9] dark:border-[#363C44] flex items-center justify-between gap-3">
      {/* Gauche : Menu mobile + Fil d'Ariane */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Ouvrir la navigation"
          className="lg:hidden p-1.5 rounded-md border border-[#E2E5E9] dark:border-[#363C44] text-[#4B5563] dark:text-[#A5B4C5] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D] transition-colors"
        >
          <Menu className="w-4 h-4" />
        </button>

        <nav aria-label="Fil d'Ariane" className="hidden sm:flex items-center gap-1.5 text-[13px] min-w-0">
          {breadcrumbs.map((crumb, i) => {
            const isLast = i === breadcrumbs.length - 1;
            return (
              <React.Fragment key={crumb.to}>
                {i > 0 && (
                  <ChevronRight className="w-3.5 h-3.5 text-[#4B5563]/60 dark:text-[#A5B4C5]/60 shrink-0" />
                )}
                {isLast ? (
                  <span className="font-semibold text-[#181C22] dark:text-[#F1F4F8] truncate max-w-[260px]">
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    to={crumb.to}
                    className="text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#426B78] dark:hover:text-[#6F929C] transition-colors whitespace-nowrap"
                  >
                    {crumb.label}
                  </Link>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* Droite : Recherche globale + Période + Thème + Notifications + Profil */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Recherche globale */}
        <div ref={searchRef} className="relative">
          <div className="flex items-center bg-[#F0F1F3]/85 dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-2.5 py-1.5 w-40 sm:w-64 focus-within:bg-[#FFFFFF] dark:focus-within:bg-[#22252A] focus-within:border-[#426B78] dark:focus-within:border-[#6F929C] transition-colors">
            <Search className="w-3.5 h-3.5 text-[#4B5563] dark:text-[#A5B4C5] shrink-0 mr-2" />
            <input
              type="text"
              value={query}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Rechercher dossier, projet..."
              className="w-full bg-transparent text-xs sm:text-sm text-[#181C22] dark:text-[#F1F4F8] placeholder:text-[#4B5563]/75 dark:placeholder:text-[#A5B4C5]/75 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Effacer la recherche"
                className="text-[#4B5563] dark:text-[#A5B4C5] ml-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {searchOpen && query.trim().length >= 2 && (
            <div className="absolute right-0 mt-1.5 w-80 sm:w-96 rounded bg-[#FFFFFF] dark:bg-[#292D33] border border-[#E2E5E9] dark:border-[#363C44] shadow-lg overflow-hidden z-40">
              {searchResults.length === 0 ? (
                <div className="p-4 text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                  Aucun résultat pour « {query} ».
                </div>
              ) : (
                <ul className="divide-y divide-[#E2E5E9] dark:divide-[#363C44] max-h-80 overflow-y-auto">
                  {searchResults.map((r, idx) => (
                    <li key={`${r.path}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          setQuery('');
                          navigate(r.path);
                        }}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-[#F0F1F3] dark:hover:bg-[#17191D] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#181C22] dark:text-[#F1F4F8] truncate">
                            {r.title}
                          </span>
                          <span className="text-[11px] text-[#426B78] dark:text-[#6F929C] shrink-0">
                            {r.type}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#4B5563] dark:text-[#A5B4C5] truncate mt-0.5">
                          {r.subtitle}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Sélecteur de période */}
        <select
          aria-label="Période d'analyse"
          value={periodFilter}
          onChange={(e) =>
            setPeriodFilter(e.target.value as 'T4 2026' | 'Année 2026' | 'Tous')
          }
          className="hidden md:block text-xs font-medium bg-[#F0F1F3] dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded px-2.5 py-1.5 text-[#181C22] dark:text-[#F1F4F8] focus:outline-none focus:border-[#426B78]"
        >
          <option value="T4 2026">T4 2026</option>
          <option value="Année 2026">Année 2026</option>
          <option value="Tous">Toutes périodes</option>
        </select>

        {/* Sélecteur de thème */}
        <div
          className="hidden sm:flex items-center bg-[#F0F1F3] dark:bg-[#17191D] border border-[#E2E5E9] dark:border-[#363C44] rounded p-0.5"
          role="group"
          aria-label="Choix du thème"
        >
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = themeMode === opt.mode;
            return (
              <button
                key={opt.mode}
                type="button"
                onClick={() => setThemeMode(opt.mode)}
                title={`Thème ${opt.label}`}
                aria-label={`Thème ${opt.label}`}
                className={`p-1.5 rounded text-xs transition-colors ${
                  active
                    ? 'bg-[#FFFFFF] dark:bg-[#292D33] text-[#426B78] dark:text-[#6F929C] shadow-xs'
                    : 'text-[#4B5563] dark:text-[#A5B4C5] hover:text-[#181C22] dark:hover:text-[#F1F4F8]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Notifications prioritaires"
            className="relative p-2 rounded border border-[#E2E5E9] dark:border-[#363C44] text-[#4B5563] dark:text-[#A5B4C5] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D] transition-colors"
          >
            <Bell className="w-4 h-4" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded bg-[#B78A68] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {notifications.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-1.5 w-80 sm:w-96 rounded bg-[#FFFFFF] dark:bg-[#292D33] border border-[#E2E5E9] dark:border-[#363C44] shadow-lg overflow-hidden z-40">
              <div className="px-4 py-2.5 border-b border-[#E2E5E9] dark:border-[#363C44] flex items-center justify-between">
                <span className="text-xs font-semibold">Alertes & suivi prioritaire</span>
                <span className="text-[11px] text-[#4B5563] dark:text-[#A5B4C5] tabular-nums">
                  {notifications.length} point(s)
                </span>
              </div>
              {notifications.length === 0 ? (
                <div className="p-4 text-xs text-[#4B5563] dark:text-[#A5B4C5]">
                  Aucune alerte prioritaire en cours.
                </div>
              ) : (
                <ul className="divide-y divide-[#E2E5E9] dark:divide-[#363C44] max-h-80 overflow-y-auto">
                  {notifications.map((n) => (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate(n.path);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-[#F0F1F3] dark:hover:bg-[#17191D] transition-colors"
                      >
                        <div className="text-xs font-medium text-[#181C22] dark:text-[#F1F4F8]">
                          {n.title}
                        </div>
                        <div className="text-[11px] text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
                          {n.detail}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Avatar utilisateur */}
        <Link
          to="/parametres"
          title="Paramètres & profil de Claire Razafindrakoto"
          className="flex items-center gap-2 pl-1"
        >
          <Avatar
            name={claire?.fullName ?? 'Claire RAZAFINDRAKOTO'}
            src={claire?.avatarUrl}
            size="sm"
          />
        </Link>
      </div>
    </header>
  );
};
