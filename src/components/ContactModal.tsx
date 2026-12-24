import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, ShieldCheck, X } from 'lucide-react';
import {
  validateEmail,
  validateMessage,
  validateName,
  validateSubject,
} from '../utils/security';

interface ContactModalProps {
  isOpen: boolean;
  initialSubject?: string;
  onClose: () => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export function ContactModal({
  isOpen,
  initialSubject = '',
  onClose,
}: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubject(validateSubject(initialSubject).valid ? validateSubject(initialSubject).value : '');
      setErrors({});
      setSubmitted(false);
    }
  }, [isOpen, initialSubject]);

  if (!isOpen) return null;

  const validate = (): {
    valid: boolean;
    sanitized: { name: string; email: string; subject: string; message: string };
  } => {
    const next: FormErrors = {};
    const nameRes = validateName(name, 'Name');
    const emailRes = validateEmail(email);
    const subjectRes = validateSubject(subject);
    const messageRes = validateMessage(message);

    if (!nameRes.valid) next.name = nameRes.error;
    if (!emailRes.valid) next.email = emailRes.error;
    if (!subjectRes.valid) next.subject = subjectRes.error;
    if (!messageRes.valid) next.message = messageRes.error;

    setErrors(next);
    return {
      valid: Object.keys(next).length === 0,
      sanitized: {
        name: nameRes.value,
        email: emailRes.value,
        subject: subjectRes.value,
        message: messageRes.value,
      },
    };
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = validate();
    if (!result.valid) return;
    // Store only the sanitized, validated values before confirming.
    setName(result.sanitized.name);
    setEmail(result.sanitized.email);
    setSubject(result.sanitized.subject);
    setMessage(result.sanitized.message);
    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Contact ClassHarmony (CH+)"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-in w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-[#111114] shadow-2xl shadow-black/60">
        <div className="flex items-start justify-between border-b border-white/[0.08] px-6 py-5">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-white">
              Contact Us
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Questions about enterprise cohorts, speaking, or individual access.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact form"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-400/15 text-amber-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-white">
              Message received
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-zinc-400">
              Thank you for reaching out to ClassHarmony (CH+). Our admissions team responds within one
              business day.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-7 inline-flex items-center justify-center rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-amber-400"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-6">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-medium text-zinc-300">
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Elena Rostova"
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-medium text-zinc-300">
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-xs font-medium text-zinc-300">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                maxLength={120}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Team enrollment inquiry"
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              {errors.subject && <p className="mt-1 text-xs text-rose-400">{errors.subject}</p>}
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-medium text-zinc-300">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your learning goals or team size..."
                className="mt-1.5 w-full resize-none rounded-lg border border-white/12 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              {errors.message && <p className="mt-1 text-xs text-rose-400">{errors.message}</p>}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                data-testid="contact-submit-button"
                className="w-full rounded-full bg-white py-3 text-sm font-semibold text-[#09090B] transition-colors duration-200 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114]"
              >
                Submit
              </button>
            </div>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
              <span>Protected with datatype validation and script-injection filtering.</span>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
