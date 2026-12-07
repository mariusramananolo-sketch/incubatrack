import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore } from '../../hooks/useAppStore';
import { useTheme } from '../../hooks/useTheme';
import { formatCompactMGA, formatMGA } from '../../utils/formatters';

export const ResultsPage: React.FC = () => {
  const { data } = useAppStore();
  const { resolvedTheme } = useTheme();
  const [programFilter, setProgramFilter] = useState('Tous');

  const isDark = resolvedTheme === 'dark';
  const axisColor = isDark ? '#A5B4C5' : '#4B5563';
  const gridColor = isDark ? '#363C44' : '#E2E5E9';
  const tooltipBg = isDark ? '#292D33' : '#FFFFFF';
  const tooltipBorder = isDark ? '#363C44' : '#E2E5E9';

  const visiblePrograms = useMemo(
    () =>
      data.programs.filter(
        (p) => programFilter === 'Tous' || p.id === programFilter
      ),
    [data.programs, programFilter]
  );

  const summaryByProgram = useMemo(() => {
    return visiblePrograms.map((prog) => {
      const ents = data.entrepreneurs.filter((e) => e.programId === prog.id);
      const journeys = data.journeys.filter((j) => j.programId === prog.id);
      const completedJourneys = journeys.filter((j) => j.status === 'Terminé').length;
      const companiesCreated = ents.filter((e) => e.companyCreated).length;
      const jobsGenerated = ents.reduce((acc, e) => acc + e.jobsCreated, 0);
      const fundedCount = ents.filter((e) => e.fundingObtained).length;
      const totalFunding = ents.reduce((acc, e) => acc + e.fundingAmountMGA, 0);
      const totalRevenue = ents.reduce((acc, e) => acc + e.annualRevenueMGA, 0);
      const activePost = ents.filter((e) => e.activePostIncubation).length;

      return {
        program: prog,
        admitted: ents.length,
        completedJourneys,
        companiesCreated,
        jobsGenerated,
        fundedCount,
        totalFunding,
        totalRevenue,
        activePost,
      };
    });
  }, [visiblePrograms, data.entrepreneurs, data.journeys]);

  const totals = useMemo(() => {
    return summaryByProgram.reduce(
      (acc, r) => ({
        admitted: acc.admitted + r.admitted,
        completedJourneys: acc.completedJourneys + r.completedJourneys,
        companiesCreated: acc.companiesCreated + r.companiesCreated,
        jobsGenerated: acc.jobsGenerated + r.jobsGenerated,
        fundedCount: acc.fundedCount + r.fundedCount,
        totalFunding: acc.totalFunding + r.totalFunding,
        totalRevenue: acc.totalRevenue + r.totalRevenue,
        activePost: acc.activePost + r.activePost,
      }),
      {
        admitted: 0,
        completedJourneys: 0,
        companiesCreated: 0,
        jobsGenerated: 0,
        fundedCount: 0,
        totalFunding: 0,
        totalRevenue: 0,
        activePost: 0,
      }
    );
  }, [summaryByProgram]);

  const chartData = summaryByProgram.map((r) => ({
    code: r.program.code,
    admis: r.admitted,
    entreprises: r.companiesCreated,
    emplois: r.jobsGenerated,
    finances: r.fundedCount,
  }));

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight">
            Résultats et synthèses par programme
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
            Indicateurs consolidés directement à partir des dossiers entrepreneurs, parcours et objectifs saisis.
          </p>
        </div>

        <select
          aria-label="Filtrer par programme"
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          className="text-xs sm:text-sm bg-[#FFFFFF] dark:bg-[#292D33] border border-[#E2E5E9] dark:border-[#363C44] rounded-md px-3 py-1.5 self-start sm:self-auto shadow-xs"
        >
          <option value="Tous">Tous les programmes</option>
          {data.programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Synthèse consolidée */}
      <section className="panel-surface grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E5E9] dark:divide-[#363C44] overflow-hidden">
        <div className="p-3.5 sm:p-4">
          <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Entrepreneurs admis</div>
          <div className="mt-1.5 text-2xl font-bold font-display tabular-nums">
            {totals.admitted}
          </div>
        </div>
        <div className="p-3.5 sm:p-4">
          <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Parcours terminés</div>
          <div className="mt-1.5 text-2xl font-bold font-display tabular-nums">
            {totals.completedJourneys}
          </div>
        </div>
        <div className="p-3.5 sm:p-4">
          <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Entreprises créées</div>
          <div className="mt-1.5 text-2xl font-bold font-display tabular-nums">
            {totals.companiesCreated}
          </div>
        </div>
        <div className="p-3.5 sm:p-4">
          <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Emplois générés</div>
          <div className="mt-1.5 text-2xl font-bold font-display tabular-nums text-[#56866F] dark:text-[#78AD92]">
            {totals.jobsGenerated}
          </div>
        </div>
        <div className="p-3.5 sm:p-4">
          <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Financements obtenus</div>
          <div className="mt-1.5 text-xl font-bold font-display tabular-nums">
            {totals.fundedCount}{' '}
            <span className="text-xs font-normal text-[#4B5563] dark:text-[#A5B4C5]">
              ({formatCompactMGA(totals.totalFunding)})
            </span>
          </div>
        </div>
        <div className="p-3.5 sm:p-4">
          <div className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">Actifs post-incubation</div>
          <div className="mt-1.5 text-2xl font-bold font-display tabular-nums">
            {totals.activePost}
          </div>
        </div>
      </section>

      {/* Graphique comparatif */}
      <section className="panel-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[#E2E5E9]/70 dark:border-[#363C44]/70">
          <div>
            <h2 className="text-sm sm:text-base font-semibold font-display">
              Comparatif des résultats par cohorte
            </h2>
            <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5]">
              Entrepreneurs admis, entreprises formalisées et emplois déclarés
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#4B5563] dark:text-[#A5B4C5]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#426B78] inline-block rounded-xs" /> Admis
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#B78A68] inline-block rounded-xs" /> Formalisées
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#56866F] inline-block rounded-xs" /> Emplois
            </span>
          </div>
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 4, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="code" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  fontSize: '12px',
                  borderRadius: '6px',
                }}
              />
              <Bar dataKey="admis" name="Admis" fill="#426B78" radius={[2, 2, 0, 0]} />
              <Bar dataKey="entreprises" name="Entreprises créées" fill="#B78A68" radius={[2, 2, 0, 0]} />
              <Bar dataKey="emplois" name="Emplois générés" fill="#56866F" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Tableau détaillé */}
      <section className="panel-surface overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E5E9] dark:border-[#363C44] bg-[#F7F8FA] dark:bg-[#22252A] text-[11.5px] text-[#4B5563] dark:text-[#A5B4C5]">
              <th className="px-4 py-2.5 font-semibold">Programme</th>
              <th className="px-4 py-2.5 font-semibold text-right">Admis</th>
              <th className="px-4 py-2.5 font-semibold text-right">Terminés</th>
              <th className="px-4 py-2.5 font-semibold text-right">Entreprises créées</th>
              <th className="px-4 py-2.5 font-semibold text-right">Emplois</th>
              <th className="px-4 py-2.5 font-semibold text-right">Financés</th>
              <th className="px-4 py-2.5 font-semibold text-right">CA cumulé déclaré</th>
              <th className="px-4 py-2.5 font-semibold text-right">Actifs post-inc.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5E9] dark:divide-[#363C44] text-sm">
            {summaryByProgram.map((r) => (
              <tr key={r.program.id} className="hover:bg-[#F0F1F3]/50 dark:hover:bg-[#17191D]/35 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-medium">{r.program.name}</div>
                  <div className="text-xs font-mono text-[#4B5563] dark:text-[#A5B4C5]">
                    {r.program.code}
                  </div>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{r.admitted}</td>
                <td className="px-4 py-3 text-right tabular-nums">{r.completedJourneys}</td>
                <td className="px-4 py-3 text-right tabular-nums">{r.companiesCreated}</td>
                <td className="px-4 py-3 text-right tabular-nums">{r.jobsGenerated}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {r.fundedCount} ({formatCompactMGA(r.totalFunding)})
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {formatMGA(r.totalRevenue)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{r.activePost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};
