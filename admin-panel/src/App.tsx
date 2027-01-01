import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CalendarCheck2,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Dumbbell,
  HeartPulse,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Sun,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AttendanceView } from './components/AttendanceView';
import { FeedbackView } from './components/FeedbackView';
import { MemberDetailPanel } from './components/MemberDetailPanel';
import {
  DIET_PLANS,
  INITIAL_FEEDBACK,
  INITIAL_MEMBERS,
  ROUTINE_TEMPLATES,
} from './data/mockAdminData';
import {
  FeedbackItem,
  FeedbackStatus,
  GoalCategory,
  MemberGoal,
  MemberInjury,
  MemberRecord,
} from './types/admin';

type NavSection =
  | 'members'
  | 'injuries'
  | 'programs'
  | 'fees'
  | 'attendance'
  | 'feedback';
type FilterMode = 'All' | 'Injured' | 'Unpaid' | 'Review';
type SortMode = 'Risk' | 'Attendance' | 'Name';

const GOAL_FILTERS: ('All' | GoalCategory)[] = [
  'All',
  'Fat Loss',
  'Lean Muscle Gain',
  'Strength & PRs',
  'Rehab & Mobility',
];

export function App() {
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [members, setMembers] = useState<MemberRecord[]>(INITIAL_MEMBERS);
  const [feedbackList, setFeedbackList] =
    useState<FeedbackItem[]>(INITIAL_FEEDBACK);
  const [nav, setNav] = useState<NavSection>('members');
  const [selectedId, setSelectedId] = useState<string | null>('mem-5');
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterMode>('All');
  const [goalFilter, setGoalFilter] = useState<'All' | GoalCategory>('All');
  const [sortBy, setSortBy] = useState<SortMode>('Risk');
  const [toast, setToast] = useState<string | null>(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newGoalCat, setNewGoalCat] =
    useState<GoalCategory>('Lean Muscle Gain');
  const [newTargetSummary, setNewTargetSummary] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2500);
  };

  const hasWorkoutConflict = (m: MemberRecord): boolean => {
    const rt = ROUTINE_TEMPLATES.find((r) => r.id === m.assignedWorkoutId);
    if (!rt || m.injuries.length === 0) return false;
    const areas = new Set(m.injuries.map((i) => i.area));
    return rt.exercises.some((ex) => ex.stressAreas.some((a) => areas.has(a)));
  };

  const kpis = useMemo(() => {
    const totalMembers = members.length;
    const injuredCount = members.filter((m) => m.injuries.length > 0).length;
    const unpaidCount = members.filter((m) => !m.feePaid).length;
    const reviewCount = members.filter((m) => hasWorkoutConflict(m)).length;
    const avgAttendance =
      totalMembers > 0
        ? Math.round(
            members.reduce((acc, m) => acc + m.attendanceRatePct, 0) /
              totalMembers
          )
        : 0;
    const newFeedbackCount = feedbackList.filter(
      (f) => f.status === 'New'
    ).length;
    return {
      totalMembers,
      injuredCount,
      unpaidCount,
      reviewCount,
      avgAttendance,
      newFeedbackCount,
    };
  }, [members, feedbackList]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = members.filter((m) => {
      if (nav === 'injuries' && m.injuries.length === 0) return false;
      if (filter === 'Injured' && m.injuries.length === 0) return false;
      if (filter === 'Unpaid' && m.feePaid) return false;
      if (filter === 'Review' && !hasWorkoutConflict(m)) return false;
      if (goalFilter !== 'All' && m.goal.category !== goalFilter) return false;
      if (
        q &&
        !m.name.toLowerCase().includes(q) &&
        !m.goal.category.toLowerCase().includes(q) &&
        !m.injuries.some((i) => i.area.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'Name') return a.name.localeCompare(b.name);
      if (sortBy === 'Attendance') {
        return a.attendanceRatePct - b.attendanceRatePct;
      }
      // Risk sort: conflicts first, then unpaid/at-risk attendance, then injured
      const score = (m: MemberRecord) =>
        (hasWorkoutConflict(m) ? 10 : 0) +
        (!m.feePaid ? 4 : 0) +
        (m.attendanceRatePct < 70 ? 3 : 0) +
        m.injuries.length;
      return score(b) - score(a);
    });
  }, [members, nav, searchQuery, filter, goalFilter, sortBy]);

  const selectedMember = useMemo(
    () => members.find((m) => m.id === selectedId) ?? null,
    [members, selectedId]
  );

  const handleSwapToSafeRoutine = (memberId: string) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        const safeId = m.safeWorkoutId || 'rt-shoulder-safe';
        return { ...m, assignedWorkoutId: safeId };
      })
    );
    notify('Swapped to injury-safe routine');
  };

  const handleLogCheckIn = (memberId: string) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        const nextSessions = Math.min(
          m.attendanceTotalDays,
          m.attendanceThisMonth + 1
        );
        const nextPct = Math.min(
          100,
          Math.round((nextSessions / m.attendanceTotalDays) * 100)
        );
        const nextDots = [...m.weekDots];
        const firstEmpty = nextDots.indexOf(false);
        if (firstEmpty !== -1) nextDots[firstEmpty] = true;
        return {
          ...m,
          attendanceThisMonth: nextSessions,
          attendanceRatePct: nextPct,
          weekDots: nextDots,
          lastCheckIn: 'Just now',
        };
      })
    );
    notify('Gym check-in logged');
  };

  const handleUpdateGoal = (memberId: string, goal: MemberGoal) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, goal } : m))
    );
    notify('Member goal updated');
  };

  const handleAddInjury = (
    memberId: string,
    injury: Omit<MemberInjury, 'id'>
  ) => {
    const created: MemberInjury = { ...injury, id: `inj-${Date.now()}` };
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId ? { ...m, injuries: [created, ...m.injuries] } : m
      )
    );
    notify('Injury logged');
  };

  const handleRemoveInjury = (memberId: string, injuryId: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? { ...m, injuries: m.injuries.filter((i) => i.id !== injuryId) }
          : m
      )
    );
    notify('Injury marked recovered');
  };

  const handleAssignWorkout = (memberId: string, routineId: string) => {
    const rt = ROUTINE_TEMPLATES.find((r) => r.id === routineId);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId ? { ...m, assignedWorkoutId: routineId } : m
      )
    );
    notify(`Assigned "${rt?.name ?? 'Workout'}"`);
  };

  const handleToggleCustomExercise = (
    memberId: string,
    exerciseName: string
  ) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        const exists = m.customExercises.includes(exerciseName);
        return {
          ...m,
          customExercises: exists
            ? m.customExercises.filter((e) => e !== exerciseName)
            : [...m.customExercises, exerciseName],
        };
      })
    );
  };

  const handleAssignDiet = (memberId: string, dietName: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId ? { ...m, assignedDietName: dietName } : m
      )
    );
    notify(`Assigned diet: ${dietName}`);
  };

  const handleToggleFeePaid = (memberId: string) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        const nextPaid = !m.feePaid;
        return {
          ...m,
          feePaid: nextPaid,
          feeDueLabel: nextPaid ? 'Paid' : 'Due · 1d',
          remindedAt: nextPaid ? undefined : m.remindedAt,
        };
      })
    );
    notify('Fee status updated');
  };

  const handleSendFeeReminder = (memberId: string) => {
    const target = members.find((m) => m.id === memberId);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId ? { ...m, remindedAt: 'Sent just now' } : m
      )
    );
    notify(`Fee reminder sent to ${target?.name ?? 'member'}`);
  };

  const handleUpdateFeedbackStatus = (id: string, status: FeedbackStatus) => {
    setFeedbackList((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status } : f))
    );
    notify(`Feedback marked ${status}`);
  };

  const handleReplyFeedback = (id: string, reply: string) => {
    setFeedbackList((prev) =>
      prev.map((f) =>
        f.id === id
          ? {
              ...f,
              reply,
              status: f.status === 'New' ? 'Reviewed' : f.status,
            }
          : f
      )
    );
    notify('Coach reply saved');
  };

  const handleAddFeedback = (
    item: Omit<FeedbackItem, 'id' | 'createdAt' | 'status'>
  ) => {
    const created: FeedbackItem = {
      ...item,
      id: `fb-${Date.now()}`,
      createdAt: 'Just now',
      status: 'New',
    };
    setFeedbackList((prev) => [created, ...prev]);
    notify('Feedback logged');
  };

  const handleExportCsv = () => {
    const headers = [
      'Name',
      'Plan',
      'Goal',
      'Progress %',
      'Injuries',
      'Assigned Workout',
      'Attendance %',
      'Fees',
    ];
    const rows = filteredMembers.map((m) => {
      const rt = ROUTINE_TEMPLATES.find((r) => r.id === m.assignedWorkoutId);
      return [
        `"${m.name}"`,
        `"${m.planName}"`,
        `"${m.goal.category}"`,
        m.goal.progressPct,
        `"${m.injuries.map((i) => i.area).join('; ') || 'Clear'}"`,
        `"${rt?.name ?? ''}"`,
        m.attendanceRatePct,
        m.feePaid ? 'Paid' : `"${m.feeDueLabel}"`,
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ironlog-members.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported members CSV');
  };

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const parts = trimmed.split(/\s+/);
    const initials = (
      (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '')
    ).toUpperCase();

    const created: MemberRecord = {
      id: `mem-${Date.now()}`,
      name: trimmed,
      initials: initials || 'MB',
      phone: newPhone.trim() || '+91 98400 00000',
      planName: 'Pro Monthly Pass',
      joinedDate: 'Jan 2027',
      feePaid: true,
      monthlyFee: 49,
      feeDueLabel: 'Paid',
      attendanceThisMonth: 1,
      attendanceTotalDays: 20,
      attendanceRatePct: 100,
      weekDots: [true, false, false, false, false, false, false],
      lastCheckIn: 'Today',
      goal: {
        category: newGoalCat,
        targetSummary:
          newTargetSummary.trim() || 'Build consistency 4 days/week',
        currentWeightKg: 70,
        targetWeightKg: 72,
        dailyCalories: newGoalCat === 'Fat Loss' ? 1950 : 2400,
        progressPct: 20,
        coachNotes: 'New member profile.',
      },
      injuries: [],
      assignedWorkoutId: ROUTINE_TEMPLATES[0].id,
      safeWorkoutId: 'rt-shoulder-safe',
      customExercises: [],
      assignedDietName: DIET_PLANS[0],
    };

    setMembers((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setAddModalOpen(false);
    setNewName('');
    setNewPhone('');
    setNewTargetSummary('');
    notify(`Added ${created.name}`);
  };

  const pageMeta: Record<NavSection, { title: string; subtitle: string }> = {
    members: {
      title: 'Members',
      subtitle:
        'Select any person to inspect or update their Goal, Injuries, and Workout Assignment.',
    },
    injuries: {
      title: 'Injuries',
      subtitle:
        'Active injuries, restricted movements, and injury-safe programming reviews.',
    },
    programs: {
      title: 'Programs',
      subtitle: 'Routine templates available for member workout assigning.',
    },
    fees: {
      title: 'Fees',
      subtitle:
        'Monthly fee status, overdue alerts, and payment reminders.',
    },
    attendance: {
      title: 'Attendance',
      subtitle:
        'Overall gym attendance bar graph and per-member session consistency.',
    },
    feedback: {
      title: 'Feedback',
      subtitle:
        'Member feedback across workouts, equipment, coaching, and facility quality.',
    },
  };

  return (
    <div className="studio-shell">
      {/* Left Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Dumbbell size={15} />
          </div>
          <div>
            <div className="brand-name">IronLog</div>
            <div className="brand-role">Coach Console</div>
          </div>
        </div>

        <div>
          <div className="nav-section-label">Workspace</div>
          <nav className="nav-list">
            <button
              type="button"
              className={`nav-item ${nav === 'members' ? 'active' : ''}`}
              onClick={() => {
                setNav('members');
                setFilter('All');
              }}
            >
              <span className="nav-item-left">
                <Users size={15} />
                Members
              </span>
              <span className="nav-pill tabular">{kpis.totalMembers}</span>
            </button>
            <button
              type="button"
              className={`nav-item ${nav === 'injuries' ? 'active' : ''}`}
              onClick={() => {
                setNav('injuries');
                setFilter('All');
              }}
            >
              <span className="nav-item-left">
                <HeartPulse size={15} />
                Injuries
              </span>
              <span className="nav-pill danger tabular">
                {kpis.injuredCount}
              </span>
            </button>
            <button
              type="button"
              className={`nav-item ${nav === 'programs' ? 'active' : ''}`}
              onClick={() => setNav('programs')}
            >
              <span className="nav-item-left">
                <Dumbbell size={15} />
                Programs
              </span>
              <span className="nav-pill tabular">
                {ROUTINE_TEMPLATES.length}
              </span>
            </button>
            <button
              type="button"
              className={`nav-item ${nav === 'fees' ? 'active' : ''}`}
              onClick={() => {
                setNav('fees');
                setFilter('All');
              }}
            >
              <span className="nav-item-left">
                <Wallet size={15} />
                Fees
              </span>
              <span className="nav-pill warn tabular">{kpis.unpaidCount}</span>
            </button>
            <button
              type="button"
              className={`nav-item ${nav === 'attendance' ? 'active' : ''}`}
              onClick={() => {
                setNav('attendance');
                setFilter('All');
              }}
            >
              <span className="nav-item-left">
                <CalendarCheck2 size={15} />
                Attendance
              </span>
            </button>
            <button
              type="button"
              className={`nav-item ${nav === 'feedback' ? 'active' : ''}`}
              onClick={() => setNav('feedback')}
            >
              <span className="nav-item-left">
                <MessageSquare size={15} />
                Feedback
              </span>
              {kpis.newFeedbackCount > 0 ? (
                <span className="nav-pill warn tabular">
                  {kpis.newFeedbackCount}
                </span>
              ) : null}
            </button>
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="theme-row">
            <div className="theme-toggle">
              <button
                type="button"
                className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
                onClick={() => setTheme('light')}
              >
                <Sun size={12} />
                Light
              </button>
              <button
                type="button"
                className={`theme-btn ${theme === 'dark' ? 'active' : ''}`}
                onClick={() => setTheme('dark')}
              >
                <Moon size={12} />
                Dark
              </button>
            </div>
            <button
              type="button"
              className="bell-btn"
              aria-label="Notifications"
              onClick={() =>
                notify(`${kpis.reviewCount} workout conflict · ${kpis.unpaidCount} unpaid fees`)
              }
            >
              <Bell size={15} />
            </button>
          </div>

          <div className="sidebar-coach">
            <div className="coach-avatar">HC</div>
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 600 }}>Head Coach</div>
              <div className="brand-role">Live · synced 1m ago</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Center Main Workspace */}
      <main className="center-main">
        <header className="page-header">
          <div>
            <h1 className="page-title">{pageMeta[nav].title}</h1>
            <p className="page-subtitle">{pageMeta[nav].subtitle}</p>
          </div>
          <div className="header-actions">
            <button type="button" className="btn" onClick={handleExportCsv}>
              <Download size={14} />
              Export CSV
            </button>
            <button
              type="button"
              className="btn btn-dark"
              onClick={() => setAddModalOpen(true)}
            >
              <Plus size={14} />
              New Member
            </button>
          </div>
        </header>

        <nav className="mobile-nav">
          {(
            [
              'members',
              'injuries',
              'programs',
              'fees',
              'attendance',
              'feedback',
            ] as NavSection[]
          ).map((s) => (
            <button
              key={s}
              type="button"
              className={`filter-chip ${nav === s ? 'active' : ''}`}
              onClick={() => setNav(s)}
            >
              {pageMeta[s].title}
            </button>
          ))}
        </nav>

        {/* 4 Clean KPI Cards */}
        <section className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Total Members</div>
            <div className="kpi-value tabular">{kpis.totalMembers}</div>
            <div className="kpi-meta">
              Active roster · <span className="kpi-up">↑ 1</span>
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Active Injuries</div>
            <div className="kpi-value tabular">{kpis.injuredCount}</div>
            <div className="kpi-meta">
              <span className="kpi-pill-warn tabular">
                {kpis.reviewCount} Review
              </span>
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Avg Attendance</div>
            <div className="kpi-value tabular">{kpis.avgAttendance}%</div>
            <div className="kpi-meta">
              This month · <span className="kpi-up">↑ 4%</span>
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Pending Fees</div>
            <div className="kpi-value tabular">{kpis.unpaidCount}</div>
            <div className="kpi-meta tabular">
              {kpis.unpaidCount} overdue
            </div>
          </div>
        </section>

        {nav === 'attendance' ? (
          <AttendanceView
            members={members}
            selectedId={selectedMember?.id ?? null}
            onSelectMember={(id) => setSelectedId(id)}
            onLogCheckIn={handleLogCheckIn}
          />
        ) : nav === 'feedback' ? (
          <FeedbackView
            feedbackList={feedbackList}
            members={members}
            onUpdateStatus={handleUpdateFeedbackStatus}
            onReply={handleReplyFeedback}
            onAddFeedback={handleAddFeedback}
          />
        ) : nav === 'programs' ? (
          <section className="programs-grid">
            {ROUTINE_TEMPLATES.map((rt) => {
              const count = members.filter(
                (m) => m.assignedWorkoutId === rt.id
              ).length;
              return (
                <div key={rt.id} className="program-card">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span className="cell-main">{rt.name}</span>
                    <span className="status-pill ok tabular">
                      {count} assigned
                    </span>
                  </div>
                  <div className="cell-sub">
                    {rt.focus} · {rt.estimatedMinutes} min
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                    }}
                  >
                    {rt.exercises.map((ex) => (
                      <div key={ex.name} className="exercise-item">
                        <span>{ex.name}</span>
                        <span className="cell-sub mono" style={{ marginTop: 0 }}>
                          {ex.setsReps}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </section>
        ) : (
          <section className="table-card">
            <div className="toolbar">
              <div className="search-box">
                <Search size={14} color="var(--ink-muted)" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Filter by name, goal, or injury..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <span className="kbd">⌘K</span>
              </div>

              <div className="toolbar-filters">
                <button
                  type="button"
                  className={`filter-chip ${filter === 'All' ? 'active' : ''}`}
                  onClick={() => setFilter('All')}
                >
                  All ({kpis.totalMembers})
                </button>
                <button
                  type="button"
                  className={`filter-chip ${filter === 'Injured' ? 'active' : ''}`}
                  onClick={() => setFilter('Injured')}
                >
                  Injured ({kpis.injuredCount})
                </button>
                <button
                  type="button"
                  className={`filter-chip ${filter === 'Unpaid' ? 'active' : ''}`}
                  onClick={() => setFilter('Unpaid')}
                >
                  Unpaid ({kpis.unpaidCount})
                </button>
                <button
                  type="button"
                  className={`filter-chip ${filter === 'Review' ? 'active' : ''}`}
                  onClick={() => setFilter('Review')}
                >
                  <span className="dot warn" />
                  Review ({kpis.reviewCount})
                </button>

                <select
                  aria-label="Filter by goal"
                  className="select-compact"
                  value={goalFilter}
                  onChange={(e) =>
                    setGoalFilter(e.target.value as 'All' | GoalCategory)
                  }
                >
                  {GOAL_FILTERS.map((g) => (
                    <option key={g} value={g}>
                      Goal: {g}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Sort members"
                  className="select-compact"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortMode)}
                >
                  <option value="Risk">Sort: Risk</option>
                  <option value="Attendance">Sort: Attendance</option>
                  <option value="Name">Sort: Name</option>
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 34 }} />
                    <th>Member</th>
                    <th>Goal</th>
                    <th>Injuries</th>
                    <th>Assigned Workout</th>
                    <th>Attendance</th>
                    <th>Fees</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        style={{
                          textAlign: 'center',
                          padding: 32,
                          color: 'var(--ink-muted)',
                        }}
                      >
                        No members match your filter.
                      </td>
                    </tr>
                  ) : (
                    filteredMembers.map((m) => {
                      const isSelected = m.id === selectedMember?.id;
                      const rt = ROUTINE_TEMPLATES.find(
                        (r) => r.id === m.assignedWorkoutId
                      );
                      const conflict = hasWorkoutConflict(m);
                      const atRisk = m.attendanceRatePct < 70;

                      return (
                        <tr
                          key={m.id}
                          className={isSelected ? 'row-selected' : ''}
                          onClick={() => setSelectedId(m.id)}
                        >
                          <td>
                            <span
                              className={`row-check ${isSelected ? 'checked' : ''}`}
                            >
                              {isSelected ? <Check size={11} strokeWidth={3} /> : null}
                            </span>
                          </td>
                          <td>
                            <div className="cell-main">{m.name}</div>
                            <div className="cell-sub">{m.planName}</div>
                          </td>
                          <td>
                            <div className="cell-main">{m.goal.category}</div>
                            <div className="goal-inline">
                              <span className="cell-sub tabular" style={{ marginTop: 0 }}>
                                {m.goal.progressPct}%
                              </span>
                              <div className="goal-bar-track">
                                <div
                                  className={`goal-bar-fill ${m.goal.progressPct < 55 ? 'warn' : ''}`}
                                  style={{ width: `${m.goal.progressPct}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td>
                            {m.injuries.length === 0 ? (
                              <span className="status-pill ok">
                                <span className="dot ok" />
                                Clear
                              </span>
                            ) : (
                              <span className="status-pill danger">
                                <span className="dot danger" />
                                {m.injuries.map((i) => i.area).join(', ')}
                              </span>
                            )}
                          </td>
                          <td>
                            <div className="cell-main">
                              {rt?.name ?? 'Unassigned'}
                            </div>
                            {conflict ? (
                              <span
                                className="status-pill warn"
                                style={{ marginTop: 3 }}
                              >
                                <AlertTriangle size={11} />
                                Review
                              </span>
                            ) : (
                              <div className="cell-sub tabular">
                                {rt?.estimatedMinutes ?? 45} min
                              </div>
                            )}
                          </td>
                          <td>
                            <div className="cell-main tabular">
                              {m.attendanceThisMonth}/{m.attendanceTotalDays} d (
                              {m.attendanceRatePct}%)
                            </div>
                            {atRisk ? (
                              <span
                                className="status-pill warn"
                                style={{ marginTop: 3 }}
                              >
                                At Risk
                              </span>
                            ) : (
                              <div className="cell-sub">{m.lastCheckIn}</div>
                            )}
                          </td>
                          <td>
                            {m.feePaid ? (
                              <span className="status-pill ok">
                                <span className="dot ok" />
                                Paid
                              </span>
                            ) : (
                              <div
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'flex-start',
                                  gap: 4,
                                }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span className="status-pill warn">
                                  <span className="dot warn" />
                                  {m.feeDueLabel}
                                </span>
                                {m.remindedAt ? (
                                  <span className="cell-sub" style={{ marginTop: 0 }}>
                                    {m.remindedAt}
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    className="btn btn-sm"
                                    onClick={() => handleSendFeeReminder(m.id)}
                                  >
                                    Remind
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <ChevronRight size={15} color="var(--ink-muted)" />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              <span className="tabular">
                Showing 1–{filteredMembers.length} of {members.length} members
              </span>
              <div className="pagination">
                <button type="button" className="page-btn" aria-label="Prev">
                  <ChevronLeft size={13} />
                </button>
                <span className="page-btn tabular">1</span>
                <button type="button" className="page-btn" aria-label="Next">
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Docked Right Person Inspector */}
      {selectedMember ? (
        <MemberDetailPanel
          member={selectedMember}
          onClose={() => setSelectedId(null)}
          onSwapToSafeRoutine={handleSwapToSafeRoutine}
          onLogCheckIn={handleLogCheckIn}
          onUpdateGoal={handleUpdateGoal}
          onAddInjury={handleAddInjury}
          onRemoveInjury={handleRemoveInjury}
          onAssignWorkout={handleAssignWorkout}
          onToggleCustomExercise={handleToggleCustomExercise}
          onAssignDiet={handleAssignDiet}
          onToggleFeePaid={handleToggleFeePaid}
        />
      ) : null}

      {/* New Member Modal */}
      {addModalOpen ? (
        <div className="modal-backdrop" onClick={() => setAddModalOpen(false)}>
          <form
            className="modal-card"
            style={{ maxWidth: 440 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateMember}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span className="cell-main">New Member</span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setAddModalOpen(false)}
              >
                <X size={14} />
              </button>
            </div>
            <div className="field">
              <label htmlFor="add-name">Full Name</label>
              <input
                id="add-name"
                className="input"
                required
                placeholder="e.g., Siddharth Raj"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="add-phone">Phone</label>
              <input
                id="add-phone"
                className="input"
                placeholder="+91 98400 12345"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="add-goal">Primary Goal</label>
              <select
                id="add-goal"
                className="select"
                value={newGoalCat}
                onChange={(e) =>
                  setNewGoalCat(e.target.value as GoalCategory)
                }
              >
                <option value="Lean Muscle Gain">Lean Muscle Gain</option>
                <option value="Fat Loss">Fat Loss</option>
                <option value="Strength & PRs">Strength & PRs</option>
                <option value="Rehab & Mobility">Rehab & Mobility</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="add-summary">Target Summary</label>
              <input
                id="add-summary"
                className="input"
                placeholder="e.g., Lose 4 kg in 8 weeks"
                value={newTargetSummary}
                onChange={(e) => setNewTargetSummary(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="btn"
                onClick={() => setAddModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-dark">
                Create Member
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
}

export default App;
