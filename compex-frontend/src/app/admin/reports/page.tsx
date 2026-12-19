"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, ClipboardList, FileText, MailWarning, RefreshCw, Target, TrendingUp, type LucideIcon } from "lucide-react";
import { getAdminReportOverview, type AdminReportOverview } from "@/lib/api/admin";

const PERIODS = [{ days: 7, label: "7d" }, { days: 30, label: "30d" }, { days: 90, label: "90d" }, { days: 365, label: "12m" }];

function MiniBar({ value, max, color = "#1769E0" }: { value: number; max: number; color?: string }) {
  return <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E7EC]"><div className="h-full rounded-full" style={{ width: `${max ? Math.max(4, (value / max) * 100) : 0}%`, backgroundColor: color }} /></div>;
}

function SparkLine({ data, color = "#1769E0" }: { data: number[]; color?: string }) {
  if (data.length < 2) return <div className="h-12 rounded bg-[#F8FAFC]" />;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data.map((value, index) => `${(index / (data.length - 1)) * 200},${48 - ((value - min) / range) * 44}`).join(" ");
  return <svg viewBox="0 0 200 48" className="h-12 w-full" preserveAspectRatio="none" aria-hidden="true"><polyline points={points} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}

function formatLabel(value: string): string {
  return value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function AdminReportsPage() {
  const [days, setDays] = useState(30);
  const [report, setReport] = useState<AdminReportOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    getAdminReportOverview(days).then(setReport).catch(() => setError("Live metrics could not be loaded. Please refresh or sign in again.")).finally(() => setLoading(false));
  }, [days]);

  useEffect(() => {
    const timer = window.setTimeout(load, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const maxFunnel = Math.max(1, ...(report?.funnel.map((row) => row.count) ?? [1]));
  const maxSource = Math.max(1, ...(report?.sources.map((row) => row.count) ?? [1]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-xs uppercase tracking-[0.18em] text-[#1769E0]">Live operations data</p><h1 className="font-headline-lg text-[#111c2d]">Reports &amp; Analytics</h1><p className="font-body-md text-[#44474d]">Track enquiry volume, RFQ conversion and follow-up reliability from the real database.</p></div><div className="flex items-center gap-3"><div className="flex gap-1 rounded-lg bg-[#f0f3ff] p-1">{PERIODS.map((period) => <button key={period.days} type="button" onClick={() => setDays(period.days)} className={`rounded px-3 py-1.5 font-label-sm text-xs transition-colors ${days === period.days ? "bg-white text-[#0B1F3A] shadow-sm" : "text-[#44474d] hover:text-[#0B1F3A]"}`}>{period.label}</button>)}</div><button type="button" onClick={load} className="rounded border border-[#E4E7EC] bg-white p-2 text-[#44474d] hover:border-[#1769E0] hover:text-[#1769E0]" aria-label="Refresh report"><RefreshCw size={16} className={loading ? "animate-spin" : ""} /></button></div></div>
      {error && <div className="flex items-center gap-2 rounded-lg border border-[#F04438]/30 bg-[#F04438]/5 px-4 py-3 font-body-sm text-[#B42318]" role="alert"><AlertTriangle size={16} /> {error}</div>}
      {loading && !report ? <div className="h-28 animate-pulse rounded-xl bg-[#F0F3FF]" aria-busy="true" aria-label="Loading report" /> : report ? <>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-6"><Kpi label="Enquiries" value={report.kpis.leads} icon={ClipboardList} /><Kpi label="RFQs" value={report.kpis.rfqs} icon={FileText} /><Kpi label="Quotations" value={report.kpis.quotations} icon={TrendingUp} /><Kpi label="Won leads" value={report.kpis.wonLeads} icon={Target} /><Kpi label="Lead → RFQ" value={`${report.kpis.leadToRfqRate}%`} icon={TrendingUp} /><Kpi label="Email failures" value={report.kpis.notificationFailures} icon={MailWarning} danger={report.kpis.notificationFailures > 0} /></div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2"><section className="rounded-xl border border-[#E4E7EC] bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><h2 className="font-label-md font-semibold text-[#0B1F3A]">Daily demand</h2><span className="font-body-sm text-[#667085]">Enquiries + RFQs</span></div><SparkLine data={report.daily.map((row) => row.leads + row.rfqs)} /><div className="mt-3 flex justify-between font-body-sm text-xs text-[#667085]"><span>{report.daily[0]?.date}</span><span>{report.daily.at(-1)?.date}</span></div><div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-lg bg-[#F7FAFF] p-3"><p className="font-body-sm text-[#667085]">Peak day</p><p className="mt-1 font-label-md text-[#0B1F3A]">{Math.max(...report.daily.map((row) => row.leads + row.rfqs), 0)} requests</p></div><div className="rounded-lg bg-[#F7FAFF] p-3"><p className="font-body-sm text-[#667085]">Window</p><p className="mt-1 font-label-md text-[#0B1F3A]">{report.window.days} days</p></div></div></section><section className="rounded-xl border border-[#E4E7EC] bg-white p-5 shadow-sm"><h2 className="mb-4 font-label-md font-semibold text-[#0B1F3A]">Lead funnel</h2><div className="space-y-4">{report.funnel.length === 0 ? <p className="font-body-sm text-[#667085]">No enquiries in this period.</p> : report.funnel.map((row) => <div key={row.status}><div className="mb-1 flex justify-between font-body-sm text-sm"><span className="text-[#0B1F3A]">{formatLabel(row.status)}</span><span className="font-label-sm text-[#667085]">{row.count}</span></div><MiniBar value={row.count} max={maxFunnel} /></div>)}</div></section></div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2"><section className="rounded-xl border border-[#E4E7EC] bg-white p-5 shadow-sm"><h2 className="mb-4 font-label-md font-semibold text-[#0B1F3A]">Enquiry sources</h2><div className="space-y-4">{report.sources.length === 0 ? <p className="font-body-sm text-[#667085]">No source data in this period.</p> : report.sources.slice().sort((a, b) => b.count - a.count).map((row) => <div key={row.source}><div className="mb-1 flex justify-between font-body-sm text-sm"><span className="text-[#0B1F3A]">{formatLabel(row.source)}</span><span className="font-label-sm text-[#667085]">{row.count}</span></div><MiniBar value={row.count} max={maxSource} color="#7B61FF" /></div>)}</div></section><section className="rounded-xl border border-[#E4E7EC] bg-white p-5 shadow-sm"><h2 className="mb-4 font-label-md font-semibold text-[#0B1F3A]">Quotation status</h2><div className="space-y-4">{report.quotationStatuses.length === 0 ? <p className="font-body-sm text-[#667085]">No quotations in this period.</p> : report.quotationStatuses.map((row) => <div key={row.status}><div className="mb-1 flex justify-between font-body-sm text-sm"><span className="text-[#0B1F3A]">{formatLabel(row.status)}</span><span className="font-label-sm text-[#667085]">{row.count}</span></div><MiniBar value={row.count} max={Math.max(1, ...report.quotationStatuses.map((item) => item.count))} color="#12B76A" /></div>)}</div></section></div>
        <p className="font-body-sm text-[#667085]">Metrics are aggregate-only and restricted to authenticated staff/admin accounts. Last window: {new Date(report.window.from).toLocaleDateString()} – {new Date(report.window.to).toLocaleDateString()}.</p>
      </> : null}
    </div>
  );
}

function Kpi({ label, value, icon: Icon, danger = false }: { label: string; value: string | number; icon: LucideIcon; danger?: boolean }) {
  return <div className="rounded-xl border border-[#E4E7EC] bg-white p-4 shadow-sm"><div className="mb-3 flex items-center justify-between"><span className="font-body-sm text-[#44474d]">{label}</span><span className={`rounded-lg p-2 ${danger ? "bg-[#FEF3F2] text-[#B42318]" : "bg-[#F0F3FF] text-[#1769E0]"}`}><Icon size={15} /></span></div><p className={`font-headline-md text-2xl font-bold ${danger ? "text-[#B42318]" : "text-[#111c2d]"}`}>{value}</p></div>;
}
