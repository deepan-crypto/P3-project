import { useMemo, useState } from 'react';
import { CalendarCheck2 } from 'lucide-react';
import {
  ATTENDANCE_SERIES_14D,
  ATTENDANCE_SERIES_MONTHLY,
} from '../data/mockAdminData';
import { MemberRecord } from '../types/admin';

const WEEK_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

interface AttendanceViewProps {
  members: MemberRecord[];
  selectedId: string | null;
  onSelectMember: (id: string) => void;
  onLogCheckIn: (memberId: string) => void;
}

export function AttendanceView({
  members,
  selectedId,
  onSelectMember,
  onLogCheckIn,
}: AttendanceViewProps) {
  const [range, setRange] = useState<'14d' | 'monthly'>('14d');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const series =
    range === '14d' ? ATTENDANCE_SERIES_14D : ATTENDANCE_SERIES_MONTHLY;

  const stats = useMemo(() => {
    const maxVal = Math.max(...series.map((p) => p.checkIns), 1);
    const total = series.reduce((sum, p) => sum + p.checkIns, 0);
    const avg = Math.round(total / Math.max(1, series.length));
    const avgRate = Math.round(
      series.reduce((sum, p) => sum + p.ratePct, 0) / Math.max(1, series.length)
    );
    return { maxVal, total, avg, avgRate };
  }, [series]);

  const activePoint =
    hoveredIdx !== null && series[hoveredIdx] ? series[hoveredIdx] : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Overall Attendance Bar Graph Card */}
      <section className="table-card" style={{ padding: 18 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <CalendarCheck2 size={16} color="var(--ink)" />
              <h2 className="cell-main" style={{ margin: 0, fontSize: 15 }}>
                Overall Attendance Bar Graph
              </h2>
            </div>
            <div className="cell-sub tabular">
              {activePoint
                ? `${activePoint.label} (${activePoint.subLabel}): ${activePoint.checkIns} check-ins · ${activePoint.ratePct}% rate`
                : `${range === '14d' ? 'Last 14 days' : 'Last 6 months'} · Avg ${stats.avg} check-ins · ${stats.avgRate}% attendance rate`}
            </div>
          </div>

          <div className="toolbar-filters">
            <button
              type="button"
              className={`filter-chip ${range === '14d' ? 'active' : ''}`}
              onClick={() => {
                setRange('14d');
                setHoveredIdx(null);
              }}
            >
              14 Days
            </button>
            <button
              type="button"
              className={`filter-chip ${range === 'monthly' ? 'active' : ''}`}
              onClick={() => {
                setRange('monthly');
                setHoveredIdx(null);
              }}
            >
              Monthly (6M)
            </button>
          </div>
        </div>

        {/* Bar Chart Canvas */}
        <div className="bar-chart-frame">
          <div className="bar-chart-grid">
            <div className="bar-grid-line">
              <span className="bar-axis-num mono">{stats.maxVal}</span>
            </div>
            <div className="bar-grid-line">
              <span className="bar-axis-num mono">
                {Math.round(stats.maxVal / 2)}
              </span>
            </div>
            <div className="bar-grid-line">
              <span className="bar-axis-num mono">0</span>
            </div>
          </div>

          <div
            className="bar-columns"
            style={{
              gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))`,
            }}
          >
            {series.map((pt, idx) => {
              const heightPct = Math.max(
                6,
                Math.round((pt.checkIns / stats.maxVal) * 100)
              );
              const isHighlighted = pt.isPeak || hoveredIdx === idx;
              return (
                <div
                  key={`${pt.label}-${idx}`}
                  className="bar-col"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <div className="bar-tooltip mono">
                    {pt.checkIns}
                  </div>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${isHighlighted ? 'peak' : ''}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <div className="bar-label">{pt.label}</div>
                  <div className="bar-sublabel">{pt.subLabel}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Roster Attendance Breakdown Table */}
      <section className="table-card">
        <div className="toolbar">
          <div>
            <div className="cell-main">Member Attendance Breakdown</div>
            <div className="cell-sub">
              Click any row to open full member details, or log today&apos;s
              check-in directly.
            </div>
          </div>
          <span className="status-pill ok tabular">
            Roster Avg: {stats.avgRate}%
          </span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Sessions</th>
                <th>Weekly Streak (M–S)</th>
                <th>Last Check-in</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const atRisk = m.attendanceRatePct < 70;
                const isSelected = m.id === selectedId;
                return (
                  <tr
                    key={m.id}
                    className={isSelected ? 'row-selected' : ''}
                    onClick={() => onSelectMember(m.id)}
                  >
                    <td>
                      <div className="cell-main">{m.name}</div>
                      <div className="cell-sub">{m.planName}</div>
                    </td>
                    <td>
                      <div className="cell-main tabular">
                        {m.attendanceThisMonth}/{m.attendanceTotalDays} d (
                        {m.attendanceRatePct}%)
                      </div>
                    </td>
                    <td>
                      <div className="inline-week-dots">
                        {WEEK_LABELS.map((lbl, idx) => (
                          <span
                            key={`${m.id}-${lbl}-${idx}`}
                            title={lbl}
                            className={`week-dot ${m.weekDots[idx] ? 'on' : ''}`}
                          />
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className="cell-sub" style={{ marginTop: 0 }}>
                        {m.lastCheckIn}
                      </span>
                    </td>
                    <td>
                      {atRisk ? (
                        <span className="status-pill warn">At Risk</span>
                      ) : (
                        <span className="status-pill ok">
                          <span className="dot ok" />
                          Consistent
                        </span>
                      )}
                    </td>
                    <td
                      style={{ textAlign: 'right' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onLogCheckIn(m.id)}
                      >
                        + Check-in
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
