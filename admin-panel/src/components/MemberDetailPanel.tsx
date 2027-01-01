import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Dumbbell,
  HeartPulse,
  Plus,
  ShieldAlert,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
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

type DetailTab = 'overview' | 'goal' | 'injuries' | 'workout';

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
  onUpdateGoal: (memberId: string, goal: MemberGoal) => void;
  onAddInjury: (memberId: string, injury: Omit<MemberInjury, 'id'>) => void;
  onRemoveInjury: (memberId: string, injuryId: string) => void;
  onAssignWorkout: (memberId: string, routineId: string) => void;
  onToggleCustomExercise: (memberId: string, exerciseName: string) => void;
  onAssignDiet: (memberId: string, dietName: string) => void;
  onToggleFeePaid: (memberId: string) => void;
  onSendFeeReminder: (memberId: string) => void;
}

export function MemberDetailPanel({
  member,
  onUpdateGoal,
  onAddInjury,
  onRemoveInjury,
  onAssignWorkout,
  onToggleCustomExercise,
  onAssignDiet,
  onToggleFeePaid,
  onSendFeeReminder,
}: MemberDetailPanelProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [showAddInjury, setShowAddInjury] = useState(false);

  // Goal edit draft synced when member changes
  const [goalDraft, setGoalDraft] = useState<MemberGoal>(member.goal);
  React.useEffect(() => {
    setGoalDraft(member.goal);
    setShowAddInjury(false);
  }, [member.id, member.goal]);

  // Injury form state
  const [injArea, setInjArea] = useState<InjuryArea>('Shoulder');
  const [injTitle, setInjTitle] = useState('');
  const [injSeverity, setInjSeverity] = useState<InjurySeverity>('Mild');
  const [injAvoid, setInjAvoid] = useState('');
  const [injNote, setInjNote] = useState('');

  const assignedRoutine = useMemo(
    () =>
      ROUTINE_TEMPLATES.find((r) => r.id === member.assignedWorkoutId) ??
      ROUTINE_TEMPLATES[0],
    [member.assignedWorkoutId]
  );

  const memberInjuryAreas = useMemo(
    () => new Set(member.injuries.map((i) => i.area)),
    [member.injuries]
  );

  const conflictingExercises = useMemo(() => {
    return assignedRoutine.exercises.filter((ex) =>
      ex.stressAreas.some((area) => memberInjuryAreas.has(area))
    );
  }, [assignedRoutine, memberInjuryAreas]);

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGoal(member.id, goalDraft);
  };

  const handleSubmitInjury = (e: React.FormEvent) => {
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
      coachNote: injNote.trim() || 'Monitor form and reduce load if painful.',
    });
    setInjTitle('');
    setInjAvoid('');
    setInjNote('');
    setShowAddInjury(false);
  };

  return (
    <div className="panel detail-panel">
      {/* Header */}
      <div className="detail-header">
        <div className="detail-person">
          <div className="detail-avatar">{member.initials}</div>
          <div>
            <h2 className="detail-name">{member.name}</h2>
            <p className="detail-meta tabular">
              {member.planName} · {member.phone} · Joined {member.joinedDate}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <span
            className={`pill ${member.feePaid ? 'pill-ok' : 'pill-alert'}`}
          >
            {member.feePaid ? 'Fees Paid' : `Fee Due ($${member.monthlyFee})`}
          </span>
          {!member.feePaid ? (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onSendFeeReminder(member.id)}
            >
              <BellRing size={14} />
              {member.remindedAt ? 'Reminded' : 'Send Reminder'}
            </button>
          ) : null}
          <button
            type="button"
            className={`btn btn-sm ${member.feePaid ? '' : 'btn-primary'}`}
            onClick={() => onToggleFeePaid(member.id)}
          >
            {member.feePaid ? 'Mark Unpaid' : 'Mark Fee Paid'}
          </button>
        </div>
      </div>

      {/* Sub-navigation for the selected person */}
      <div className="detail-tabs">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <Sparkles size={15} />
          Overview
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'goal' ? 'active' : ''}`}
          onClick={() => setActiveTab('goal')}
        >
          <Target size={15} />
          Goal ({member.goal.category})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'injuries' ? 'active' : ''}`}
          onClick={() => setActiveTab('injuries')}
        >
          <HeartPulse size={15} />
          Injuries ({member.injuries.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'workout' ? 'active' : ''}`}
          onClick={() => setActiveTab('workout')}
        >
          <Dumbbell size={15} />
          Workout Assigning
        </button>
      </div>

      {/* OVERVIEW TAB: Shows Goal + Injuries + Assigned Workout together for the clicked person */}
      {activeTab === 'overview' ? (
        <>
          <div className="overview-grid">
            <div className="stat-tile">
              <div className="stat-tile-label">Current Goal</div>
              <div className="stat-tile-val">{member.goal.category}</div>
              <div className="detail-meta tabular">
                {member.goal.currentWeightKg} kg → {member.goal.targetWeightKg} kg
              </div>
            </div>
            <div className="stat-tile">
              <div className="stat-tile-label">Active Injuries</div>
              <div
                className="stat-tile-val tabular"
                style={{
                  color:
                    member.injuries.length > 0 ? 'var(--alert)' : 'var(--ok)',
                }}
              >
                {member.injuries.length === 0
                  ? 'Clear (0)'
                  : `${member.injuries.length} Active`}
              </div>
              <div className="detail-meta">
                {member.injuries.length > 0
                  ? member.injuries.map((i) => i.area).join(', ')
                  : 'No movement restrictions'}
              </div>
            </div>
            <div className="stat-tile">
              <div className="stat-tile-label">Attendance (Month)</div>
              <div className="stat-tile-val tabular">
                {member.attendanceThisMonth} days ({member.attendanceRatePct}%)
              </div>
              <div className="detail-meta">Last: {member.lastCheckIn}</div>
            </div>
          </div>

          <div className="section-card">
            <div className="section-head">
              <h3 className="section-title">
                <Target size={16} color="var(--accent)" />
                Goal Summary
              </h3>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setActiveTab('goal')}
              >
                Edit Goal
              </button>
            </div>
            <p className="injury-note">
              <strong>Target:</strong> {member.goal.targetSummary} (
              <span className="tabular">{member.goal.dailyCalories} kcal/day</span>)
            </p>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${member.goal.progressPct}%` }}
              />
            </div>
            <p className="detail-meta tabular">
              Goal Progress: {member.goal.progressPct}% · Coach note:{' '}
              {member.goal.coachNotes}
            </p>
          </div>

          <div className="section-card">
            <div className="section-head">
              <h3 className="section-title">
                <HeartPulse size={16} color="var(--alert)" />
                Injuries & Restrictions
              </h3>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setActiveTab('injuries');
                  setShowAddInjury(true);
                }}
              >
                + Log Injury
              </button>
            </div>
            {member.injuries.length === 0 ? (
              <p className="detail-meta">
                No active injuries reported for {member.name}. Cleared for full
                training.
              </p>
            ) : (
              <div className="injury-list">
                {member.injuries.map((inj) => (
                  <div key={inj.id} className="injury-card">
                    <div className="injury-top">
                      <div>
                        <div className="injury-title">
                          {inj.area}: {inj.title}
                        </div>
                        <div className="detail-meta">
                          Reported {inj.reportedAt}
                        </div>
                      </div>
                      <span className="pill pill-alert">{inj.severity}</span>
                    </div>
                    <p className="injury-note">{inj.coachNote}</p>
                    {inj.avoidExercises.length > 0 ? (
                      <div className="avoid-tags">
                        {inj.avoidExercises.map((ex) => (
                          <span key={ex} className="pill pill-amber">
                            Avoid: {ex}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="section-card">
            <div className="section-head">
              <h3 className="section-title">
                <Dumbbell size={16} color="var(--accent)" />
                Assigned Workout & Diet
              </h3>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => setActiveTab('workout')}
              >
                Change Assignment
              </button>
            </div>
            {conflictingExercises.length > 0 ? (
              <div className="warning-banner">
                <AlertTriangle size={18} color="var(--alert)" />
                <div>
                  <strong>Injury Conflict Detected:</strong>{' '}
                  {assignedRoutine.name} includes{' '}
                  {conflictingExercises.map((e) => e.name).join(', ')} which
                  stresses {Array.from(memberInjuryAreas).join(', ')}. Consider
                  switching to an injury-safe routine.
                </div>
              </div>
            ) : null}
            <p className="injury-note">
              <strong>Workout:</strong> {assignedRoutine.name} (
              {assignedRoutine.focus}) ·{' '}
              <span className="tabular">
                {assignedRoutine.estimatedMinutes} min
              </span>
            </p>
            <p className="injury-note">
              <strong>Diet Plan:</strong> {member.assignedDietName}
            </p>
            {member.customExercises.length > 0 ? (
              <div className="avoid-tags">
                {member.customExercises.map((ex) => (
                  <span key={ex} className="pill pill-amber">
                    + {ex}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </>
      ) : null}

      {/* GOAL TAB */}
      {activeTab === 'goal' ? (
        <form className="section-card" onSubmit={handleSaveGoal}>
          <div className="section-head">
            <h3 className="section-title">
              <Target size={16} color="var(--accent)" />
              Member Goal Configuration
            </h3>
            <span className="pill pill-amber tabular">
              {goalDraft.progressPct}% Complete
            </span>
          </div>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="goal-cat">Primary Goal</label>
              <select
                id="goal-cat"
                className="select"
                value={goalDraft.category}
                onChange={(e) =>
                  setGoalDraft((g) => ({
                    ...g,
                    category: e.target.value as GoalCategory,
                  }))
                }
              >
                {GOAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="goal-cal">Daily Calorie Target (kcal)</label>
              <input
                id="goal-cal"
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
              <label htmlFor="goal-cur">Current Weight (kg)</label>
              <input
                id="goal-cur"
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
              <label htmlFor="goal-tgt">Target Weight (kg)</label>
              <input
                id="goal-tgt"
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
              <label htmlFor="goal-summary">Goal Target Summary</label>
              <input
                id="goal-summary"
                type="text"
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
              <label htmlFor="goal-pct">
                Progress ({goalDraft.progressPct}%)
              </label>
              <input
                id="goal-pct"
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

            <div className="field full">
              <label htmlFor="goal-notes">Coach Notes</label>
              <textarea
                id="goal-notes"
                className="textarea"
                value={goalDraft.coachNotes}
                onChange={(e) =>
                  setGoalDraft((g) => ({
                    ...g,
                    coachNotes: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary">
              <CheckCircle2 size={15} />
              Save Goal Changes
            </button>
          </div>
        </form>
      ) : null}

      {/* INJURIES TAB */}
      {activeTab === 'injuries' ? (
        <div className="section-card">
          <div className="section-head">
            <h3 className="section-title">
              <ShieldAlert size={16} color="var(--alert)" />
              Injury Tracking & Movement Restrictions
            </h3>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => setShowAddInjury((v) => !v)}
            >
              <Plus size={14} />
              {showAddInjury ? 'Cancel' : 'Add Injury'}
            </button>
          </div>

          {showAddInjury ? (
            <form
              onSubmit={handleSubmitInjury}
              className="section-card"
              style={{ background: 'var(--surface)' }}
            >
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="inj-area">Affected Body Part</label>
                  <select
                    id="inj-area"
                    className="select"
                    value={injArea}
                    onChange={(e) => setInjArea(e.target.value as InjuryArea)}
                  >
                    {INJURY_AREAS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="inj-sev">Severity</label>
                  <select
                    id="inj-sev"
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
                  <label htmlFor="inj-title">Injury Description</label>
                  <input
                    id="inj-title"
                    type="text"
                    required
                    className="input"
                    placeholder="e.g., Left Rotator Cuff Strain"
                    value={injTitle}
                    onChange={(e) => setInjTitle(e.target.value)}
                  />
                </div>

                <div className="field full">
                  <label htmlFor="inj-avoid">
                    Restricted Exercises (comma separated)
                  </label>
                  <input
                    id="inj-avoid"
                    type="text"
                    className="input"
                    placeholder="e.g., Overhead Press, Heavy Barbell Squat"
                    value={injAvoid}
                    onChange={(e) => setInjAvoid(e.target.value)}
                  />
                </div>

                <div className="field full">
                  <label htmlFor="inj-note">Rehab / Coaching Note</label>
                  <textarea
                    id="inj-note"
                    className="textarea"
                    placeholder="Warm-up modifications or tempo instructions..."
                    value={injNote}
                    onChange={(e) => setInjNote(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary">
                  Save Injury Record
                </button>
              </div>
            </form>
          ) : null}

          {member.injuries.length === 0 ? (
            <p className="detail-meta">
              No active injuries for {member.name}.
            </p>
          ) : (
            <div className="injury-list">
              {member.injuries.map((inj) => (
                <div key={inj.id} className="injury-card">
                  <div className="injury-top">
                    <div>
                      <div className="injury-title">
                        {inj.area}: {inj.title}
                      </div>
                      <div className="detail-meta">
                        Severity: {inj.severity} · Reported {inj.reportedAt}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => onRemoveInjury(member.id, inj.id)}
                    >
                      <Trash2 size={13} />
                      Mark Recovered
                    </button>
                  </div>
                  <p className="injury-note">{inj.coachNote}</p>
                  {inj.avoidExercises.length > 0 ? (
                    <div className="avoid-tags">
                      {inj.avoidExercises.map((ex) => (
                        <span key={ex} className="pill pill-amber">
                          Avoid: {ex}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* WORKOUT ASSIGNING TAB */}
      {activeTab === 'workout' ? (
        <>
          <div className="section-card">
            <div className="section-head">
              <h3 className="section-title">
                <Dumbbell size={16} color="var(--accent)" />
                Assign Workout Routine
              </h3>
              <span className="pill pill-amber">{assignedRoutine.name}</span>
            </div>

            {conflictingExercises.length > 0 ? (
              <div className="warning-banner">
                <AlertTriangle size={18} color="var(--alert)" />
                <div>
                  <strong>Injury Warning:</strong> {member.name} has{' '}
                  {Array.from(memberInjuryAreas).join(', ')} injury.{' '}
                  {conflictingExercises.map((e) => e.name).join(', ')} may
                  aggravate it. Highlighted in red below.
                </div>
              </div>
            ) : null}

            <div className="routine-grid">
              {ROUTINE_TEMPLATES.map((rt) => {
                const isAssigned = rt.id === member.assignedWorkoutId;
                const hasConflict = rt.exercises.some((ex) =>
                  ex.stressAreas.some((area) => memberInjuryAreas.has(area))
                );
                return (
                  <button
                    key={rt.id}
                    type="button"
                    className={`routine-option ${isAssigned ? 'assigned' : ''}`}
                    onClick={() => onAssignWorkout(member.id, rt.id)}
                  >
                    <div className="routine-option-top">
                      <span className="routine-option-name">{rt.name}</span>
                      {isAssigned ? (
                        <span className="pill pill-amber">Assigned</span>
                      ) : hasConflict ? (
                        <span className="pill pill-alert">Injury Alert</span>
                      ) : (
                        <span className="pill pill-ok">Safe</span>
                      )}
                    </div>
                    <span className="routine-option-focus">
                      {rt.focus} · {rt.estimatedMinutes} min ·{' '}
                      {rt.exercises.length} exercises
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="exercise-table">
              <div className="stat-tile-label" style={{ marginTop: 4 }}>
                Exercises in Assigned Routine
              </div>
              {assignedRoutine.exercises.map((ex) => {
                const conflictAreas = ex.stressAreas.filter((a) =>
                  memberInjuryAreas.has(a)
                );
                const isConflict = conflictAreas.length > 0;
                return (
                  <div
                    key={ex.name}
                    className={`exercise-row ${isConflict ? 'conflict' : ''}`}
                  >
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>
                        {ex.name}
                      </div>
                      {isConflict ? (
                        <div
                          style={{
                            fontSize: 11,
                            color: 'var(--alert)',
                            fontWeight: 600,
                          }}
                        >
                          Caution: stresses {conflictAreas.join(', ')}
                        </div>
                      ) : null}
                    </div>
                    <span className="pill tabular">{ex.setsReps}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="section-card">
            <h3 className="section-title">
              Add Rehab / Accessory Exercises & Diet Plan
            </h3>
            <div className="filter-row">
              {EXTRA_EXERCISES.map((ex) => {
                const active = member.customExercises.includes(ex);
                return (
                  <button
                    key={ex}
                    type="button"
                    className={`chip ${active ? 'active' : ''}`}
                    onClick={() => onToggleCustomExercise(member.id, ex)}
                  >
                    {active ? `✓ ${ex}` : `+ ${ex}`}
                  </button>
                );
              })}
            </div>

            <div className="field" style={{ marginTop: 6 }}>
              <label htmlFor="assign-diet">Assigned Diet Plan</label>
              <select
                id="assign-diet"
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
          </div>
        </>
      ) : null}
    </div>
  );
}
