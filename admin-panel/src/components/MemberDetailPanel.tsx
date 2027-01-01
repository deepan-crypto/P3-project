import React, { useMemo, useState } from 'react';
import { AlertTriangle, Plus, Trash2, X } from 'lucide-react';
import {
  DIET_PLANS,
  EXTRA_EXERCISES,
  ROUTINE_TEMPLATES,
} from '../data/mockAdminData';
import {
  GoalCategory,
  InjuryArea,
  InjurySeverity,
  MemberGoal,
  MemberInjury,
  MemberRecord,
} from '../types/admin';

const WEEK_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

const GOAL_CATEGORIES: GoalCategory[] = [
  'Fat Loss',
  'Lean Muscle Gain',
  'Strength & PRs',
  'Rehab & Mobility',
];

const INJURY_AREAS: InjuryArea[] = [
  'Shoulder',
  'Lower Back',
  'Knee',
  'Wrist',
  'Ankle',
  'Elbow',
];

const SEVERITIES: InjurySeverity[] = ['Mild', 'Moderate', 'High'];

interface MemberDetailPanelProps {
  member: MemberRecord;
  onClose: () => void;
  onSwapToSafeRoutine: (memberId: string) => void;
  onLogCheckIn: (memberId: string) => void;
  onUpdateGoal: (memberId: string, goal: MemberGoal) => void;
  onAddInjury: (memberId: string, injury: Omit<MemberInjury, 'id'>) => void;
  onRemoveInjury: (memberId: string, injuryId: string) => void;
  onAssignWorkout: (memberId: string, routineId: string) => void;
  onToggleCustomExercise: (memberId: string, exerciseName: string) => void;
  onAssignDiet: (memberId: string, dietName: string) => void;
  onToggleFeePaid: (memberId: string) => void;
}

export function MemberDetailPanel({
  member,
  onClose,
  onSwapToSafeRoutine,
  onLogCheckIn,
  onUpdateGoal,
  onAddInjury,
  onRemoveInjury,
  onAssignWorkout,
  onToggleCustomExercise,
  onAssignDiet,
  onToggleFeePaid,
}: MemberDetailPanelProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [editTab, setEditTab] = useState<'goal' | 'injuries' | 'workout'>(
    'goal'
  );
  const [goalDraft, setGoalDraft] = useState<MemberGoal>(member.goal);

  const [injArea, setInjArea] = useState<InjuryArea>('Shoulder');
  const [injTitle, setInjTitle] = useState('');
  const [injSeverity, setInjSeverity] = useState<InjurySeverity>('Mild');
  const [injAvoid, setInjAvoid] = useState('');
  const [injNote, setInjNote] = useState('');

  React.useEffect(() => {
    setGoalDraft(member.goal);
  }, [member.id, member.goal]);

  const assignedRoutine = useMemo(
    () =>
      ROUTINE_TEMPLATES.find((r) => r.id === member.assignedWorkoutId) ??
      ROUTINE_TEMPLATES[0],
    [member.assignedWorkoutId]
  );

  const injuryAreas = useMemo(
    () => new Set(member.injuries.map((i) => i.area)),
    [member.injuries]
  );

  const conflictingExercises = useMemo(
    () =>
      assignedRoutine.exercises.filter((ex) =>
        ex.stressAreas.some((a) => injuryAreas.has(a))
      ),
    [assignedRoutine, injuryAreas]
  );

  const primaryInjury = member.injuries[0] ?? null;

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGoal(member.id, goalDraft);
    setEditOpen(false);
  };

  const handleAddInjurySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!injTitle.trim()) return;
    onAddInjury(member.id, {
      area: injArea,
      title: injTitle.trim(),
      severity: injSeverity,
      reportedAt: 'Just now',
      avoidExercises: injAvoid
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      coachNote: injNote.trim() || 'Modify load and avoid painful ranges.',
    });
    setInjTitle('');
    setInjAvoid('');
    setInjNote('');
  };

  return (
    <>
      <aside className="inspector">
        <div className="inspector-header">
          <div className="inspector-person">
            <div className="inspector-avatar">{member.initials}</div>
            <div>
              <div className="cell-main">{member.name}</div>
              <div className="cell-sub">
                {member.planName} · {member.feePaid ? 'Paid' : 'Fee Due'}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="inspector-close"
            aria-label="Close inspector"
            onClick={onClose}
          >
            <X size={16} />
          </button>
        </div>

        <div className="inspector-body">
          {conflictingExercises.length > 0 && primaryInjury ? (
            <div className="conflict-card">
              <div className="conflict-title">
                <AlertTriangle size={15} color="var(--warn-dot)" />
                Workout Conflict
              </div>
              <div className="conflict-body">
                Active {primaryInjury.area} injury conflicts with{' '}
                {assignedRoutine.name}.
              </div>
              <div>
                <button
                  type="button"
                  className="btn btn-dark btn-sm"
                  onClick={() => onSwapToSafeRoutine(member.id)}
                >
                  Swap to {primaryInjury.area}-Safe Routine
                </button>
              </div>
            </div>
          ) : null}

          {/* Injury Section */}
          <div className="inspector-section">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span className="inspector-label">Injury</span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setEditTab('injuries');
                  setEditOpen(true);
                }}
              >
                Manage
              </button>
            </div>
            {primaryInjury ? (
              <>
                <div>
                  <span className="status-pill danger">
                    {primaryInjury.area} · {primaryInjury.severity}
                  </span>
                </div>
                <div className="cell-sub" style={{ lineHeight: 1.45 }}>
                  Logged {primaryInjury.reportedAt} · {primaryInjury.coachNote}
                </div>
              </>
            ) : (
              <div>
                <span className="status-pill ok">
                  <span className="dot ok" />
                  Clear · No Active Injuries
                </span>
              </div>
            )}
          </div>

          {/* Goal & Adherence Section */}
          <div className="inspector-section">
            <span className="inspector-label">Goal & Adherence</span>
            <div className="cell-main tabular">
              {member.goal.category} · {member.goal.dailyCalories} kcal
            </div>
            <div className="cell-sub tabular">
              {member.goal.progressPct}% weekly adherence
            </div>
            <div className="adherence-bar-track">
              <div
                className="adherence-bar-fill"
                style={{ width: `${member.goal.progressPct}%` }}
              />
            </div>
          </div>

          {/* Assigned Workout & Diet */}
          <div className="inspector-section">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span className="inspector-label">Assigned Program</span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setEditTab('workout');
                  setEditOpen(true);
                }}
              >
                Assign
              </button>
            </div>
            <div className="cell-main">{assignedRoutine.name}</div>
            <div className="cell-sub">{member.assignedDietName}</div>
          </div>

          {/* Attendance Section */}
          <div className="inspector-section">
            <span className="inspector-label">Attendance</span>
            <div className="cell-main tabular">
              {member.attendanceThisMonth}/{member.attendanceTotalDays} sessions
              ({member.attendanceRatePct}%)
            </div>
            <div className="week-dots">
              {WEEK_LABELS.map((lbl, idx) => (
                <div key={`${lbl}-${idx}`} className="week-dot-col">
                  <span className="week-dot-label">{lbl}</span>
                  <span
                    className={`week-dot ${member.weekDots[idx] ? 'on' : ''}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="inspector-footer">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setEditTab('goal');
              setEditOpen(true);
            }}
          >
            Edit Profile
          </button>
          <button
            type="button"
            className="btn btn-dark"
            onClick={() => onLogCheckIn(member.id)}
          >
            Log Check-in
          </button>
        </div>
      </aside>

      {/* Detailed Edit Modal */}
      {editOpen ? (
        <div className="modal-backdrop" onClick={() => setEditOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div className="cell-main">{member.name}</div>
                <div className="cell-sub">
                  Manage Goal, Injuries, and Workout Assigning
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onToggleFeePaid(member.id)}
                >
                  {member.feePaid ? 'Mark Fee Due' : 'Mark Fee Paid'}
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setEditOpen(false)}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <div className="modal-tabs">
              <button
                type="button"
                className={`modal-tab ${editTab === 'goal' ? 'active' : ''}`}
                onClick={() => setEditTab('goal')}
              >
                Goal
              </button>
              <button
                type="button"
                className={`modal-tab ${editTab === 'injuries' ? 'active' : ''}`}
                onClick={() => setEditTab('injuries')}
              >
                Injuries ({member.injuries.length})
              </button>
              <button
                type="button"
                className={`modal-tab ${editTab === 'workout' ? 'active' : ''}`}
                onClick={() => setEditTab('workout')}
              >
                Workout Assigning
              </button>
            </div>

            {editTab === 'goal' ? (
              <form
                onSubmit={handleSaveGoal}
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="m-goal-cat">Goal Category</label>
                    <select
                      id="m-goal-cat"
                      className="select"
                      value={goalDraft.category}
                      onChange={(e) =>
                        setGoalDraft((g) => ({
                          ...g,
                          category: e.target.value as GoalCategory,
                        }))
                      }
                    >
                      {GOAL_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="m-goal-kcal">Daily Calories</label>
                    <input
                      id="m-goal-kcal"
                      type="number"
                      className="input tabular"
                      value={goalDraft.dailyCalories}
                      onChange={(e) =>
                        setGoalDraft((g) => ({
                          ...g,
                          dailyCalories: Number(e.target.value) || 0,
                        }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="m-goal-cur">Current Weight (kg)</label>
                    <input
                      id="m-goal-cur"
                      type="number"
                      step="0.5"
                      className="input tabular"
                      value={goalDraft.currentWeightKg}
                      onChange={(e) =>
                        setGoalDraft((g) => ({
                          ...g,
                          currentWeightKg: Number(e.target.value) || 0,
                        }))
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="m-goal-tgt">Target Weight (kg)</label>
                    <input
                      id="m-goal-tgt"
                      type="number"
                      step="0.5"
                      className="input tabular"
                      value={goalDraft.targetWeightKg}
                      onChange={(e) =>
                        setGoalDraft((g) => ({
                          ...g,
                          targetWeightKg: Number(e.target.value) || 0,
                        }))
                      }
                    />
                  </div>
                  <div className="field full">
                    <label htmlFor="m-goal-sum">Target Summary</label>
                    <input
                      id="m-goal-sum"
                      className="input"
                      value={goalDraft.targetSummary}
                      onChange={(e) =>
                        setGoalDraft((g) => ({
                          ...g,
                          targetSummary: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="field full">
                    <label htmlFor="m-goal-pct">
                      Adherence / Progress ({goalDraft.progressPct}%)
                    </label>
                    <input
                      id="m-goal-pct"
                      type="range"
                      min={0}
                      max={100}
                      value={goalDraft.progressPct}
                      onChange={(e) =>
                        setGoalDraft((g) => ({
                          ...g,
                          progressPct: Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn btn-dark">
                    Save Goal
                  </button>
                </div>
              </form>
            ) : null}

            {editTab === 'injuries' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {member.injuries.map((inj) => (
                  <div
                    key={inj.id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: 8,
                      padding: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span className="status-pill danger">
                        {inj.area} · {inj.severity}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onRemoveInjury(member.id, inj.id)}
                      >
                        <Trash2 size={12} />
                        Recover
                      </button>
                    </div>
                    <div className="cell-main">{inj.title}</div>
                    <div className="cell-sub">{inj.coachNote}</div>
                  </div>
                ))}

                <form
                  onSubmit={handleAddInjurySubmit}
                  style={{
                    borderTop: '1px solid var(--border)',
                    paddingTop: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div className="cell-main">Log New Injury</div>
                  <div className="form-grid">
                    <div className="field">
                      <label htmlFor="m-inj-area">Area</label>
                      <select
                        id="m-inj-area"
                        className="select"
                        value={injArea}
                        onChange={(e) =>
                          setInjArea(e.target.value as InjuryArea)
                        }
                      >
                        {INJURY_AREAS.map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="m-inj-sev">Severity</label>
                      <select
                        id="m-inj-sev"
                        className="select"
                        value={injSeverity}
                        onChange={(e) =>
                          setInjSeverity(e.target.value as InjurySeverity)
                        }
                      >
                        {SEVERITIES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="field full">
                      <label htmlFor="m-inj-title">Injury Description</label>
                      <input
                        id="m-inj-title"
                        className="input"
                        required
                        placeholder="e.g., Left Shoulder Impingement"
                        value={injTitle}
                        onChange={(e) => setInjTitle(e.target.value)}
                      />
                    </div>
                    <div className="field full">
                      <label htmlFor="m-inj-note">Coaching Modification</label>
                      <input
                        id="m-inj-note"
                        className="input"
                        placeholder="Avoid overhead pressing..."
                        value={injNote}
                        onChange={(e) => setInjNote(e.target.value)}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" className="btn btn-dark">
                      <Plus size={14} />
                      Add Injury
                    </button>
                  </div>
                </form>
              </div>
            ) : null}

            {editTab === 'workout' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="routine-grid">
                  {ROUTINE_TEMPLATES.map((rt) => {
                    const isAssigned = rt.id === member.assignedWorkoutId;
                    const conflict = rt.exercises.some((ex) =>
                      ex.stressAreas.some((a) => injuryAreas.has(a))
                    );
                    return (
                      <button
                        key={rt.id}
                        type="button"
                        className={`routine-card ${isAssigned ? 'assigned' : ''}`}
                        onClick={() => onAssignWorkout(member.id, rt.id)}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 6,
                          }}
                        >
                          <span className="cell-main">{rt.name}</span>
                          {isAssigned ? (
                            <span className="status-pill ok">Assigned</span>
                          ) : conflict ? (
                            <span className="status-pill warn">Review</span>
                          ) : (
                            <span className="status-pill ok">Safe</span>
                          )}
                        </div>
                        <div className="cell-sub">
                          {rt.focus} · {rt.estimatedMinutes} min
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="field">
                  <label htmlFor="m-diet">Assigned Diet Plan</label>
                  <select
                    id="m-diet"
                    className="select"
                    value={member.assignedDietName}
                    onChange={(e) => onAssignDiet(member.id, e.target.value)}
                  >
                    {DIET_PLANS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>Rehab / Extra Exercises</label>
                  <div className="toolbar-filters">
                    {EXTRA_EXERCISES.map((ex) => {
                      const active = member.customExercises.includes(ex);
                      return (
                        <button
                          key={ex}
                          type="button"
                          className={`filter-chip ${active ? 'active' : ''}`}
                          onClick={() => onToggleCustomExercise(member.id, ex)}
                        >
                          {active ? `✓ ${ex}` : `+ ${ex}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
