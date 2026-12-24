import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Info,
  Send,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { DetailedCourseRecord } from '../server/courseDatabase';
import { askCourseAdvisor } from '../services/courseApi';
import { detectInjectionAttempt, sanitizeSearchQuery } from '../utils/security';
import { useLanguage } from '../context/LanguageContext';

interface CourseAdvisorSidebarProps {
  record: DetailedCourseRecord;
  isOpen: boolean;
  onClose: () => void;
}

interface ChatEntry {
  id: string;
  sender: 'user' | 'advisor';
  text: string;
}

const QUICK_PROMPTS = [
  'Will this help me get hired?',
  'What else should I be considering?',
  'Do I have the background for this?',
];

const CAREER_TARGETS = [
  'Looking for my first job in this field',
  'Switching careers into this field',
  'Already working in this field',
  'Exploring options',
];

export function CourseAdvisorSidebar({
  record,
  isOpen,
  onClose,
}: CourseAdvisorSidebarProps) {
  const { t, translateCategory } = useLanguage();
  const [showInfoCard, setShowInfoCard] = useState(true);
  const [memoryNote, setMemoryNote] = useState<'default' | 'enabled' | 'off'>('default');
  const [showCareerModal, setShowCareerModal] = useState(true);
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [inputWarning, setInputWarning] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([]);
    setSelectedTarget(null);
    setShowCareerModal(true);
    setInputWarning('');
  }, [record.id]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isReplying]);

  const quickPrompts = [
    { key: 'q1', label: t('advisorQuick1'), query: QUICK_PROMPTS[0] },
    { key: 'q2', label: t('advisorQuick2'), query: QUICK_PROMPTS[1] },
    { key: 'q3', label: t('advisorQuick3'), query: QUICK_PROMPTS[2] },
  ];

  const careerTargets = [
    { key: 't1', label: t('advisorTarget1'), query: CAREER_TARGETS[0] },
    { key: 't2', label: t('advisorTarget2'), query: CAREER_TARGETS[1] },
    { key: 't3', label: t('advisorTarget3'), query: CAREER_TARGETS[2] },
    { key: 't4', label: t('advisorTarget4'), query: CAREER_TARGETS[3] },
  ];

  const sendPrompt = async (rawText: string, displayLabel?: string) => {
    if (detectInjectionAttempt(rawText)) {
      setInputWarning(t('advisorBlockedWarning'));
      return;
    }
    const clean = sanitizeSearchQuery(rawText);
    if (!clean) return;

    setInputWarning('');
    const userMsg: ChatEntry = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: displayLabel ?? clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsReplying(true);

    const res = await askCourseAdvisor(record.id, clean);
    setIsReplying(false);
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        sender: 'advisor',
        text:
          res.data ??
          'This series offers practical lessons and downloadable templates from active leaders.',
      },
    ]);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendPrompt(inputValue);
  };

  const handleSelectTarget = (query: string, label: string) => {
    setSelectedTarget(query);
    setShowCareerModal(false);
    void sendPrompt(query, label);
  };

  if (!isOpen) return null;

  return (
    <aside
      aria-label="ClassHarmony (CH+) Course Advisor"
      className="flex h-full w-full flex-col border-t border-white/[0.08] bg-[#0C0C0F] text-zinc-100 lg:sticky lg:top-[68px] lg:h-[calc(100vh-68px)] lg:w-[340px] lg:shrink-0 lg:border-l lg:border-t-0 xl:w-[360px]"
    >
      {/* Top Advisor Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/12 text-amber-400">
          <Sparkles className="h-4 w-4" />
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowInfoCard(true)}
            aria-label="Advisor preferences"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            <Settings className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close course advisor"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 pt-4">
        {/* New Guide Info Card adapted to dark glass surface */}
        {showInfoCard && (
          <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-4">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div className="text-[13px] leading-relaxed text-zinc-300">
                <p className="font-semibold text-white">
                  {t('advisorNewTitle')}
                </p>
                <p className="mt-1 text-zinc-400">
                  {t('advisorNewBody')}{' '}
                  <span className="font-medium text-zinc-200">
                    {translateCategory(record.course.category)}
                  </span>.
                </p>

                <div className="mt-3.5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMemoryNote('enabled');
                      setShowInfoCard(false);
                    }}
                    className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
                  >
                    {t('advisorSoundsGreat')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMemoryNote('off');
                      setShowInfoCard(false);
                    }}
                    className="px-2 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
                  >
                    {t('advisorTurnOff')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {!showInfoCard && memoryNote !== 'default' && (
          <p className="mb-3 rounded-lg border border-white/[0.08] bg-[#121216] px-3 py-2 text-[11px] text-zinc-400">
            {memoryNote === 'enabled' ? t('advisorSessionOn') : t('advisorSessionOff')}
          </p>
        )}

        {/* Main Prompt Heading */}
        <div className="mt-6">
          <h2 className="font-display text-[22px] font-semibold tracking-tight text-white">
            {t('advisorPromptTitle')}
          </h2>
          <p className="mt-2.5 text-[13.5px] leading-relaxed text-zinc-400">
            {t('advisorPromptIntro')}{' '}
            <span className="font-medium text-zinc-200">{record.course.title}</span>{' '}
            {t('advisorPromptOutro')}
          </p>
        </div>

        {/* 3 Quick Prompt Buttons */}
        <div className="mt-5 flex flex-col items-start gap-2">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt.key}
              type="button"
              onClick={() => void sendPrompt(prompt.query, prompt.label)}
              className="rounded-lg border border-white/12 bg-[#131318] px-3.5 py-2 text-left text-[12.5px] font-medium text-zinc-200 transition-colors hover:border-amber-400/50 hover:bg-amber-400/10 hover:text-white"
            >
              {prompt.label}
            </button>
          ))}
        </div>

        {/* Live Advisor Messages */}
        {messages.length > 0 && (
          <div className="mt-5 space-y-3 border-t border-white/[0.08] pt-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl px-3.5 py-2.5 text-[12.5px] leading-relaxed ${
                  msg.sender === 'user'
                    ? 'ml-6 bg-white font-medium text-[#09090B]'
                    : 'mr-2 border border-white/[0.08] bg-[#141418] text-zinc-200'
                }`}
              >
                {msg.text}
              </div>
            ))}
            {isReplying && (
              <div className="mr-6 rounded-xl border border-white/[0.06] bg-[#141418] px-3.5 py-2 text-xs text-zinc-400">
                {t('advisorChecking')}
              </div>
            )}
          </div>
        )}
        <div ref={scrollEndRef} />
      </div>

      {/* Bottom Anchored Target Card + Input Box */}
      <div className="relative border-t border-white/[0.08] bg-[#0C0C0F] px-4 pb-3 pt-3">
        {/* Career Target Card adapted to elevated dark surface */}
        {showCareerModal && (
          <div className="mb-3 rounded-xl border border-white/12 bg-[#131318] p-3.5 shadow-2xl shadow-black/50">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[12.5px] font-semibold leading-snug text-white">
                {t('advisorCareerQuestion')}
              </p>
              <button
                type="button"
                onClick={() => setShowCareerModal(false)}
                aria-label="Dismiss career target question"
                className="rounded p-0.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2.5 space-y-1.5">
              {careerTargets.map((option) => {
                const selected = selectedTarget === option.query;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => handleSelectTarget(option.query, option.label)}
                    className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-[12px] transition-colors ${
                      selected
                        ? 'border-amber-400 bg-amber-400/12 text-amber-300'
                        : 'border-white/10 bg-[#0D0D11] text-zinc-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <span
                      className={`h-3.5 w-3.5 shrink-0 rounded-full border ${
                        selected
                          ? 'border-[4px] border-amber-400 bg-[#09090B]'
                          : 'border-zinc-600 bg-transparent'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {inputWarning && (
          <p className="mb-2 text-[11px] text-rose-400">{inputWarning}</p>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 rounded-full border border-white/12 bg-[#131318] py-1.5 pl-4 pr-1.5 focus-within:border-amber-400/70"
        >
          <input
            type="text"
            maxLength={120}
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              if (inputWarning) setInputWarning('');
            }}
            placeholder={t('advisorInputPlaceholder')}
            className="w-full min-w-0 bg-transparent text-[13px] text-white placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Send question"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#09090B] transition-colors hover:bg-amber-400 disabled:opacity-40"
            disabled={!inputValue.trim()}
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>

        <p className="mt-2 text-center text-[10.5px] leading-tight text-zinc-500">
          {t('advisorDisclaimer')}
        </p>
      </div>
    </aside>
  );
}
