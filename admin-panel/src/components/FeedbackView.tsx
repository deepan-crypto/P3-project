import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageSquare,
  Plus,
  Search,
  Send,
  Star,
  X,
} from 'lucide-react';
import {
  FeedbackCategory,
  FeedbackItem,
  FeedbackStatus,
  MemberRecord,
} from '../types/admin';

const CATEGORIES: ('All' | FeedbackCategory)[] = [
  'All',
  'Workout',
  'Equipment',
  'Coach',
  'Facility',
];

const STATUSES: ('All' | FeedbackStatus)[] = [
  'All',
  'New',
  'Reviewed',
  'Resolved',
];

interface FeedbackViewProps {
  feedbackList: FeedbackItem[];
  members: MemberRecord[];
  onUpdateStatus: (id: string, status: FeedbackStatus) => void;
  onReply: (id: string, replyText: string) => void;
  onAddFeedback: (
    item: Omit<FeedbackItem, 'id' | 'createdAt' | 'status'>
  ) => void;
}

export function FeedbackView({
  feedbackList,
  members,
  onUpdateStatus,
  onReply,
  onAddFeedback,
}: FeedbackViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | FeedbackStatus>(
    'All'
  );
  const [catFilter, setCatFilter] = useState<'All' | FeedbackCategory>('All');
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [addOpen, setAddOpen] = useState(false);

  const [newMemberId, setNewMemberId] = useState(members[0]?.id ?? '');
  const [newCategory, setNewCategory] = useState<FeedbackCategory>('Workout');
  const [newRating, setNewRating] = useState(5);
  const [newTitle, setNewTitle] = useState('');
  const [newMessage, setNewMessage] = useState('');

  const counts = useMemo(() => {
    return {
      all: feedbackList.length,
      newCount: feedbackList.filter((f) => f.status === 'New').length,
      reviewed: feedbackList.filter((f) => f.status === 'Reviewed').length,
      resolved: feedbackList.filter((f) => f.status === 'Resolved').length,
    };
  }, [feedbackList]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return feedbackList.filter((f) => {
      if (statusFilter !== 'All' && f.status !== statusFilter) return false;
      if (catFilter !== 'All' && f.category !== catFilter) return false;
      if (
        q &&
        !f.memberName.toLowerCase().includes(q) &&
        !f.title.toLowerCase().includes(q) &&
        !f.message.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [feedbackList, query, statusFilter, catFilter]);

  const handleSubmitReply = (id: string) => {
    if (!replyText.trim()) return;
    onReply(id, replyText.trim());
    setReplyText('');
    setReplyingId(null);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newMessage.trim()) return;
    const member = members.find((m) => m.id === newMemberId);
    onAddFeedback({
      memberId: member?.id,
      memberName: member?.name ?? 'Gym Member',
      memberInitials: member?.initials ?? 'GM',
      category: newCategory,
      rating: newRating,
      title: newTitle.trim(),
      message: newMessage.trim(),
    });
    setNewTitle('');
    setNewMessage('');
    setNewRating(5);
    setAddOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <section className="table-card">
        <div className="toolbar">
          <div className="search-box">
            <Search size={14} color="var(--ink-muted)" />
            <input
              type="text"
              placeholder="Search feedback, member, or equipment..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="toolbar-filters">
            {STATUSES.map((st) => {
              const count =
                st === 'All'
                  ? counts.all
                  : st === 'New'
                    ? counts.newCount
                    : st === 'Reviewed'
                      ? counts.reviewed
                      : counts.resolved;
              return (
                <button
                  key={st}
                  type="button"
                  className={`filter-chip ${statusFilter === st ? 'active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st} ({count})
                </button>
              );
            })}

            <select
              aria-label="Filter feedback category"
              className="select-compact"
              value={catFilter}
              onChange={(e) =>
                setCatFilter(e.target.value as 'All' | FeedbackCategory)
              }
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  Category: {c}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() => setAddOpen(true)}
            >
              <Plus size={13} />
              Log Feedback
            </button>
          </div>
        </div>

        <div className="feedback-list">
          {filtered.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: 36,
                color: 'var(--ink-muted)',
                fontSize: 13,
              }}
            >
              No feedback matches your filter.
            </div>
          ) : (
            filtered.map((item) => (
              <article key={item.id} className="feedback-item">
                <div className="feedback-top">
                  <div className="feedback-author">
                    <div className="inspector-avatar" style={{ width: 32, height: 32, fontSize: 11.5 }}>
                      {item.memberInitials}
                    </div>
                    <div>
                      <div className="cell-main">{item.memberName}</div>
                      <div className="cell-sub">
                        {item.category} · {item.createdAt}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span className="rating-pill tabular">
                      <Star
                        size={12}
                        fill="var(--warn-dot)"
                        color="var(--warn-dot)"
                      />
                      {item.rating}/5
                    </span>
                    <span
                      className={`status-pill ${
                        item.status === 'New'
                          ? 'warn'
                          : item.status === 'Resolved'
                            ? 'ok'
                            : ''
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: 13.5,
                      fontWeight: 700,
                      color: 'var(--ink)',
                    }}
                  >
                    {item.title}
                  </div>
                  <p
                    style={{
                      margin: '4px 0 0',
                      fontSize: 13,
                      lineHeight: 1.5,
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    {item.message}
                  </p>
                </div>

                {item.reply ? (
                  <div className="feedback-reply">
                    <MessageSquare size={13} color="var(--ink-muted)" />
                    <span>
                      <strong>Coach Reply:</strong> {item.reply}
                    </span>
                  </div>
                ) : null}

                {replyingId === item.id ? (
                  <div className="reply-box">
                    <input
                      type="text"
                      className="input"
                      style={{ flex: 1 }}
                      placeholder="Write a coach response..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-dark btn-sm"
                      onClick={() => handleSubmitReply(item.id)}
                    >
                      <Send size={12} />
                      Send
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setReplyingId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="feedback-actions">
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        setReplyingId(item.id);
                        setReplyText(item.reply ?? '');
                      }}
                    >
                      <MessageSquare size={12} />
                      {item.reply ? 'Edit Reply' : 'Reply'}
                    </button>
                    {item.status !== 'Reviewed' ? (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onUpdateStatus(item.id, 'Reviewed')}
                      >
                        Mark Reviewed
                      </button>
                    ) : null}
                    {item.status !== 'Resolved' ? (
                      <button
                        type="button"
                        className="btn btn-dark btn-sm"
                        onClick={() => onUpdateStatus(item.id, 'Resolved')}
                      >
                        <CheckCircle2 size={12} />
                        Resolve
                      </button>
                    ) : null}
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      </section>

      {addOpen ? (
        <div className="modal-backdrop" onClick={() => setAddOpen(false)}>
          <form
            className="modal-card"
            style={{ maxWidth: 460 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreate}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span className="cell-main">Log Member Feedback</span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setAddOpen(false)}
              >
                <X size={14} />
              </button>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="fb-member">Member</label>
                <select
                  id="fb-member"
                  className="select"
                  value={newMemberId}
                  onChange={(e) => setNewMemberId(e.target.value)}
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="fb-cat">Category</label>
                <select
                  id="fb-cat"
                  className="select"
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as FeedbackCategory)
                  }
                >
                  <option value="Workout">Workout</option>
                  <option value="Equipment">Equipment</option>
                  <option value="Coach">Coach</option>
                  <option value="Facility">Facility</option>
                </select>
              </div>
              <div className="field full">
                <label htmlFor="fb-rating">Rating (1–5)</label>
                <select
                  id="fb-rating"
                  className="select"
                  value={newRating}
                  onChange={(e) => setNewRating(Number(e.target.value))}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} / 5 Stars
                    </option>
                  ))}
                </select>
              </div>
              <div className="field full">
                <label htmlFor="fb-title">Subject</label>
                <input
                  id="fb-title"
                  className="input"
                  required
                  placeholder="e.g., Squat rack bar knurling"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>
              <div className="field full">
                <label htmlFor="fb-msg">Feedback Notes</label>
                <textarea
                  id="fb-msg"
                  className="textarea"
                  required
                  placeholder="Details from member..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="btn"
                onClick={() => setAddOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-dark">
                Save Feedback
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
