import React, { useMemo, useState } from 'react';
import {
  Activity,
  Dumbbell,
  HeartPulse,
  Plus,
  Search,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { MemberDetailPanel } from './components/MemberDetailPanel';
import {
  DIET_PLANS,
  INITIAL_MEMBERS,
  ROUTINE_TEMPLATES,
} from './data/mockAdminData';
import {
  GoalCategory,
  MemberGoal,
  MemberInjury,
  MemberRecord,
} from './types/admin';

type FilterMode = 'All' | 'Injured' | 'Unpaid' | GoalCategory;

const FILTER_OPTIONS: FilterMode[] = [
  'All',
  'Injured',
  'Unpaid',
  'Fat Loss',
  'Lean Muscle Gain',
  'Strength & PRs',
  'Rehab & Mobility',
];

export function App() {
  const [members, setMembers] = useState<MemberRecord[]>(INITIAL_MEMBERS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_MEMBERS[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterMode>('All');
  const [toast, setToast] = useState<string | null>(null);

  // Add Member modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newGoalCat, setNewGoalCat] =
    useState<GoalCategory>('Lean Muscle Gain');
  const [newTargetSummary, setNewTargetSummary] = useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const kpis = useMemo(() => {
    const totalMembers = members.length;
    const injuredCount = members.filter((m) => m.injuries.length > 0).length;
    const unpaidCount = members.filter((m) => !m.feePaid).length;
    const assignedCount = members.filter((m) =>
      Boolean(m.assignedWorkoutId)
    ).length;
    return { totalMembers, injuredCount, unpaidCount, assignedCount };
  }, [members]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      if (filter === 'Injured' && m.injuries.length === 0) return false;
      if (filter === 'Unpaid' && m.feePaid) return false;
      if (
        filter !== 'All' &&
        filter !== 'Injured' &&
        filter !== 'Unpaid' &&
        m.goal.category !== filter
      ) {
        return false;
      }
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
  }, [members, searchQuery, filter]);

  const selectedMember = useMemo(
    () =>
      members.find((m) => m.id === selectedId) ??
      filteredMembers[0] ??
      members[0],
    [members, selectedId, filteredMembers]
  );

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
    notify('Injury logged & workout safety updated');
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
          feeDueLabel: nextPaid ? 'Paid · Just now' : 'Due Today',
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
        m.id === memberId ? { ...m, remindedAt: 'Just now' } : m
      )
    );
    notify(`Fee payment reminder sent to ${target?.name ?? 'member'}`);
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
      phone: newPhone.trim() || '+91 98000 00000',
      planName: 'Pro Monthly Pass',
      joinedDate: 'Jan 2027',
      feePaid: true,
      monthlyFee: 49,
      feeDueLabel: 'Paid · New Member',
      attendanceThisMonth: 1,
      attendanceRatePct: 100,
      lastCheckIn: 'Today',
      goal: {
        category: newGoalCat,
        targetSummary:
          newTargetSummary.trim() || 'Build consistency 4 days/week',
        currentWeightKg: 70,
        targetWeightKg: 72,
        dailyCalories: newGoalCat === 'Fat Loss' ? 1950 : 2400,
        progressPct: 10,
        coachNotes: 'New onboarding profile.',
      },
      injuries: [],
      assignedWorkoutId: ROUTINE_TEMPLATES[0].id,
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

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="topbar">
        <div className="brand-wrap">
          <div className="brand-badge">
            <Dumbbell size={22} />
          </div>
          <div>
            <h1 className="brand-title">IronLog Admin Panel</h1>
            <p className="brand-sub">
              Click any member to view & manage their Goals, Injuries, and
              Workout Assignments
            </p>
          </div>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setAddModalOpen(true)}
          >
            <Plus size={16} />
            Add Member
          </button>
        </div>
      </header>

      {/* KPI Strip */}
      <section className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Total Members</div>
            <div className="kpi-value tabular">{kpis.totalMembers}</div>
          </div>
          <div className="kpi-icon">
            <Users size={20} />
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Active Injuries</div>
            <div className="kpi-value tabular">{kpis.injuredCount}</div>
          </div>
          <div className="kpi-icon alert">
            <HeartPulse size={20} />
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Workouts Assigned</div>
            <div className="kpi-value tabular">{kpis.assignedCount}</div>
          </div>
          <div className="kpi-icon">
            <Activity size={20} />
          </div>
        </div>
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Unpaid Fees</div>
            <div className="kpi-value tabular">{kpis.unpaidCount}</div>
          </div>
          <div className="kpi-icon alert">
            <Wallet size={20} />
          </div>
        </div>
      </section>

      {/* Master-Detail Split */}
      <main className="workspace">
        <aside className="panel directory-panel">
          <div className="search-box">
            <Search size={16} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search person, goal, or injury..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-row">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                className={`chip ${filter === opt ? 'active' : ''}`}
                onClick={() => setFilter(opt)}
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="member-list">
            {filteredMembers.length === 0 ? (
              <p className="detail-meta" style={{ padding: 12 }}>
                No members match your filter.
              </p>
            ) : (
              filteredMembers.map((m) => {
                const isSelected = m.id === selectedMember?.id;
                const rt = ROUTINE_TEMPLATES.find(
                  (r) => r.id === m.assignedWorkoutId
                );
                return (
                  <button
                    key={m.id}
                    type="button"
                    className={`member-row ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedId(m.id)}
                  >
                    <div className="avatar">{m.initials}</div>
                    <div className="member-row-info">
                      <div className="member-row-top">
                        <span className="member-name">{m.name}</span>
                        <span className="detail-meta tabular">
                          {m.attendanceRatePct}%
                        </span>
                      </div>
                      <div className="member-goal-line">
                        Goal: {m.goal.category} · {rt?.name ?? 'Assigned'}
                      </div>
                      <div className="mini-badges">
                        {m.injuries.length > 0 ? (
                          <span className="pill pill-alert">
                            {m.injuries.length}{' '}
                            {m.injuries.length === 1 ? 'Injury' : 'Injuries'}
                          </span>
                        ) : (
                          <span className="pill pill-ok">No Injury</span>
                        )}
                        {!m.feePaid ? (
                          <span className="pill pill-amber">Fee Due</span>
                        ) : null}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {selectedMember ? (
          <MemberDetailPanel
            member={selectedMember}
            onUpdateGoal={handleUpdateGoal}
            onAddInjury={handleAddInjury}
            onRemoveInjury={handleRemoveInjury}
            onAssignWorkout={handleAssignWorkout}
            onToggleCustomExercise={handleToggleCustomExercise}
            onAssignDiet={handleAssignDiet}
            onToggleFeePaid={handleToggleFeePaid}
            onSendFeeReminder={handleSendFeeReminder}
          />
        ) : null}
      </main>

      {addModalOpen ? (
        <div className="modal-backdrop">
          <form className="modal-card" onSubmit={handleCreateMember}>
            <div className="section-head">
              <h2 className="section-title">Add New Gym Member</h2>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setAddModalOpen(false)}
              >
                <X size={15} />
              </button>
            </div>
            <div className="field">
              <label htmlFor="new-name">Member Name</label>
              <input
                id="new-name"
                className="input"
                required
                placeholder="e.g., Siddharth Raj"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="new-phone">Phone</label>
              <input
                id="new-phone"
                className="input"
                placeholder="+91 98400 12345"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="new-goal">Goal Category</label>
              <select
                id="new-goal"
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
              <label htmlFor="new-summary">Target Summary</label>
              <input
                id="new-summary"
                className="input"
                placeholder="e.g., Lose 4 kg in 8 weeks"
                value={newTargetSummary}
                onChange={(e) => setNewTargetSummary(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Create Member Profile
            </button>
          </form>
        </div>
      ) : null}

      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
}

export default App;
