import { KeyboardEvent, useEffect, useState } from 'react';
import {
  ChevronsUpDown,
  Lock,
  MessageSquareText,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { detectInjectionAttempt, sanitizeText } from '../utils/security';

export interface PrivateLessonComment {
  id: string;
  userId: string;
  authorName: string;
  authorInitials: string;
  courseId: string;
  lessonId: string;
  text: string;
  createdAtLabel: string;
  edited?: boolean;
}

interface PrivateLessonCommentsProps {
  userId: string;
  userName: string;
  userInitials: string;
  courseId: string;
  lessonId: string;
  comments: PrivateLessonComment[];
  onSaveComment: (comment: PrivateLessonComment) => void;
  onUpdateComment: (commentId: string, nextText: string) => void;
  onDeleteComment: (commentId: string) => void;
  onNotify?: (message: string) => void;
}

export function PrivateLessonComments({
  userId,
  userName,
  userInitials,
  courseId,
  lessonId,
  comments,
  onSaveComment,
  onUpdateComment,
  onDeleteComment,
  onNotify,
}: PrivateLessonCommentsProps) {
  const { t, locale } = useLanguage();
  const [draft, setDraft] = useState('');
  const [warning, setWarning] = useState('');
  const [isListOpen, setIsListOpen] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  // Clear unsaved draft when switching video lessons or users
  useEffect(() => {
    setDraft('');
    setWarning('');
    setEditingId(null);
    setEditDraft('');
  }, [userId, courseId, lessonId]);

  // Extra defense-in-depth: filter strictly to the current user + course + lesson
  const visibleComments = comments.filter(
    (c) => c.userId === userId && c.courseId === courseId && c.lessonId === lessonId
  );

  const handleSave = () => {
    if (!draft.trim()) return;
    if (detectInjectionAttempt(draft)) {
      setWarning(t('advisorBlockedWarning'));
      return;
    }
    const clean = sanitizeText(draft, 1200);
    if (!clean) return;
    setWarning('');
    const nowLabel = new Date().toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit',
    });
    const entry: PrivateLessonComment = {
      id: `pc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userId,
      authorName: userName,
      authorInitials: userInitials,
      courseId,
      lessonId,
      text: clean,
      createdAtLabel: nowLabel,
    };
    onSaveComment(entry);
    setDraft('');
    setIsListOpen(true);
    onNotify?.(t('commentSavedToast'));
  };

  const handleSaveEdit = (commentId: string) => {
    if (!editDraft.trim()) return;
    if (detectInjectionAttempt(editDraft)) {
      setWarning(t('advisorBlockedWarning'));
      return;
    }
    const clean = sanitizeText(editDraft, 1200);
    if (!clean) return;
    setWarning('');
    onUpdateComment(commentId, clean);
    setEditingId(null);
    setEditDraft('');
    onNotify?.(t('commentSavedToast'));
  };

  const handleComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      handleSave();
    }
  };

  return (
    <section
      aria-label={t('joinConversationTitle')}
      className="mt-8 overflow-hidden rounded-xl border border-white/[0.1] bg-[#161920] shadow-lg shadow-black/25"
    >
      {/* Component 1: Join The Conversation Composer */}
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-[17px] font-semibold tracking-tight text-white">
            {t('joinConversationTitle')}
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-400">
            <Lock className="h-3 w-3 text-amber-400" />
            <span>{t('privateToYouLabel')}</span>
          </span>
        </div>

        <textarea
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (warning) setWarning('');
          }}
          onKeyDown={handleComposerKeyDown}
          rows={4}
          maxLength={1200}
          placeholder={t('writeCommentPlaceholder')}
          aria-label={t('writeCommentPlaceholder')}
          className="mt-3.5 w-full resize-y rounded-lg border border-white/[0.1] bg-[#1E222B] px-3.5 py-3 text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-400/60 focus:outline-none focus:ring-2 focus:ring-cyan-400/15"
        />

        {warning && (
          <p className="mt-2 text-xs text-rose-400" role="alert">
            {warning}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[11.5px] text-zinc-400">{t('shortcutSaveHint')}</p>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setDraft('');
                setWarning('');
              }}
              className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              {t('cancelCommentBtn')}
            </button>
            <button
              type="button"
              disabled={!draft.trim()}
              onClick={handleSave}
              className={`rounded-lg px-4 py-1.5 text-[13px] font-semibold transition-colors ${
                draft.trim()
                  ? 'bg-[#2C4F60] text-cyan-200 hover:bg-cyan-400 hover:text-[#09090B]'
                  : 'cursor-not-allowed bg-[#24323B] text-cyan-300/45'
              }`}
            >
              {t('saveCommentBtn')}
            </button>
          </div>
        </div>
      </div>

      {/* Component 2: Collapsible Comments (N) List — Private to current user */}
      <div className="border-t border-white/[0.09]">
        <button
          type="button"
          onClick={() => setIsListOpen((prev) => !prev)}
          aria-expanded={isListOpen}
          className="flex w-full items-center justify-between gap-3 bg-[#151820] px-4 py-3 text-left transition-colors hover:bg-[#191D26] sm:px-5"
        >
          <span className="text-[14px] font-medium text-zinc-100 tabular-nums">
            {t('commentsHeading')} ({visibleComments.length})
          </span>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.12] bg-[#1A1E27] text-zinc-400 transition-colors hover:text-white">
            <ChevronsUpDown className="h-4 w-4" />
          </span>
        </button>

        {isListOpen && (
          <div className="border-t border-white/[0.07] bg-[#12151B] px-4 py-6 sm:px-5">
            {visibleComments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-4 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-dashed border-zinc-600/80 bg-white/[0.02] text-zinc-500">
                  <MessageSquareText className="h-6 w-6 stroke-[1.5]" />
                </div>
                <span className="mt-2 h-1.5 w-10 rounded-full bg-white/[0.06]" />
                <p className="mt-4 text-[13.5px] text-zinc-400">
                  {t('emptyCommentsMessage')}
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {visibleComments.map((item) => {
                  const isEditing = editingId === item.id;
                  return (
                    <li
                      key={item.id}
                      className="rounded-lg border border-white/[0.08] bg-[#191D26] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-400/20 text-[11px] font-bold text-amber-300">
                            {item.authorInitials}
                          </span>
                          <div>
                            <p className="text-[13px] font-semibold text-white">
                              {item.authorName}
                            </p>
                            <p className="flex items-center gap-1.5 text-[11px] text-zinc-400 tabular-nums">
                              <span>{item.createdAtLabel}</span>
                              <span>·</span>
                              <span className="inline-flex items-center gap-1 text-zinc-400">
                                <Lock className="h-2.5 w-2.5 text-amber-400" />
                                {t('privateToYouLabel')}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(item.id);
                              setEditDraft(item.text);
                            }}
                            aria-label={t('editCommentBtn')}
                            className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteComment(item.id);
                              onNotify?.(t('commentDeletedToast'));
                            }}
                            aria-label={t('deleteCommentBtn')}
                            className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-rose-500/15 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="mt-3 space-y-2.5">
                          <textarea
                            value={editDraft}
                            onChange={(e) => setEditDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                                e.preventDefault();
                                handleSaveEdit(item.id);
                              }
                            }}
                            rows={3}
                            maxLength={1200}
                            className="w-full resize-y rounded-lg border border-cyan-400/40 bg-[#12151B] px-3 py-2 text-sm text-zinc-100 focus:outline-none"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setEditDraft('');
                              }}
                              className="rounded-md px-2.5 py-1 text-xs font-medium text-zinc-400 hover:text-white"
                            >
                              {t('cancelCommentBtn')}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(item.id)}
                              className="rounded-md bg-cyan-400 px-3 py-1 text-xs font-semibold text-[#09090B] hover:bg-cyan-300"
                            >
                              {t('saveCommentBtn')}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-3 whitespace-pre-wrap text-[13.5px] leading-relaxed text-zinc-200">
                          {item.text}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
