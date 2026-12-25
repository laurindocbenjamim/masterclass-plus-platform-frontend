import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Link2,
  Play,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import heroShelvesImg from '../assets/images/eko_hero_shelves_1798160389175.jpg';
import headphonesLifestyleImg from '../assets/images/eko_headphones_lifestyle_1798160389244.jpg';
import flatlayDevicesImg from '../assets/images/eko_flatlay_devices_1798160389808.jpg';
import flatlayAppliancesImg from '../assets/images/eko_flatlay_appliances_1798160390912.jpg';
import strollerLifestyleImg from '../assets/images/eko_stroller_lifestyle_1798160393134.jpg';
import espressoFrothImg from '../assets/images/eko_espresso_froth_1798160392324.jpg';
import {
  CornerReticle,
  EkoWordmark,
  TrustedBrandLogos,
} from '../components/EkoBrandMark';
import { EkoHeroScanner, HERO_SCAN_ITEMS } from '../components/EkoHeroScanner';
import {
  detectInjectionAttempt,
  sanitizeSafeUrl,
  sanitizeText,
  validateEmail,
  validateName,
} from '../utils/security';
import { usePageSeo } from '../utils/seo';


const WORKFLOW_PROMPTS = [
  {
    id: 0,
    prompt: 'Catch the retailer page showing a 6-pack, not a 12-pack.',
    title: 'Retailer listings, made right',
    description:
      "Eko finds what's wrong on each retailer page and prepares the fix.",
  },
  {
    id: 1,
    prompt: 'Turn our existing fan photos into a heat-wave campaign.',
    title: 'Create true-to-product visuals',
    description:
      'New settings and formats, made from your real product and checked against it.',
  },
  {
    id: 2,
    prompt: 'Show a parent exactly how to attach the second stroller seat.',
    title: 'Support answers, shown',
    description:
      'Your support agent answers with the clip of the exact step.',
  },
];

const TESTIMONIALS = [
  {
    id: 't1',
    quote:
      'If I could have one source of truth where we can tap in and see the health of an item, that offers a lot to my team.',
    author: 'KITCHEN APPLIANCES BRAND',
  },
  {
    id: 't2',
    quote:
      'I can tell instantly if the logo looks weird, if the wheels look weird, the straps look weird.',
    author: 'BAG BRAND, ON AI-MADE PRODUCT IMAGES',
  },
  {
    id: 't3',
    quote:
      "This is amazing. That's going to save us a ton of time.",
    author: 'LAWN AND GARDEN BRAND, AFTER A DEMO',
  },
];

export function EkoPage() {
  usePageSeo({
    title: 'eko+ — Your product knowledge, put to work.',
    description:
      'Eko verifies your product facts and puts them to work across retailer listings, media, and support answers.',
    path: '/eko',
  });

  // Ensure light overscroll background on /eko without mutating app theme globally
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Header menus
  const [openDropdown, setOpenDropdown] = useState<'solutions' | 'company' | null>(null);
  const [infoModal, setInfoModal] = useState<'ekofile' | 'signin' | 'demo' | 'verify' | null>(null);
  const [verifyUrlInput, setVerifyUrlInput] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [verifiedUrlPreview, setVerifiedUrlPreview] = useState('');

  // Hero scanner cycle state (ping-pong path: 0 -> 1 -> 2 -> 1 -> 0)
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const heroDirRef = useRef<1 | -1>(1);

  // Dark showcase typewriter & workflow focus (ping-pong: 0 -> 1 -> 2 -> 1 -> 0)
  const [activeWorkflow, setActiveWorkflow] = useState(0);
  const [typedLength, setTypedLength] = useState(0);
  const [workflowPaused, setWorkflowPaused] = useState(false);
  const workflowDirRef = useRef<1 | -1>(1);

  // Assistant chat animation inside card 3
  const [assistantStep, setAssistantStep] = useState<0 | 1 | 2>(2);

  // EkoFile flat-lay crossfade
  const [flatlayIdx, setFlatlayIdx] = useState(0);

  // Testimonials active index (ping-pong: 0 -> 1 -> 2 -> 1 -> 0)
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const testimonialDirRef = useRef<1 | -1>(1);
  const heroResumeTimerRef = useRef<number | null>(null);
  const workflowResumeTimerRef = useRef<number | null>(null);

  // Contact form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [humanVerified, setHumanVerified] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Sign-in modal state
  const [signinEmail, setSigninEmail] = useState('');
  const [signinNote, setSigninNote] = useState('');

  // Demo booking modal state
  const [selectedSlot, setSelectedSlot] = useState('Thu · 10:00 AM');
  const [demoBooked, setDemoBooked] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', closeOnOutside);
    return () => document.removeEventListener('mousedown', closeOnOutside);
  }, []);

  // Hero product scanner ping-pong schedule (smooth adjacent pans, never teleports)
  useEffect(() => {
    if (heroPaused) return;
    const advance = window.setTimeout(() => {
      setHeroIdx((prev) => {
        const last = HERO_SCAN_ITEMS.length - 1;
        let next = prev + heroDirRef.current;
        if (next > last) {
          heroDirRef.current = -1;
          next = last - 1;
        } else if (next < 0) {
          heroDirRef.current = 1;
          next = 1;
        }
        return next;
      });
    }, 4600);
    return () => window.clearTimeout(advance);
  }, [heroIdx, heroPaused]);

  // Typewriter prompt animation for dark section
  useEffect(() => {
    const fullText = WORKFLOW_PROMPTS[activeWorkflow].prompt;
    setTypedLength(0);

    if (activeWorkflow === 2) {
      setAssistantStep(0);
    }

    let idx = 0;
    const typer = window.setInterval(() => {
      idx += 1;
      setTypedLength(idx);
      if (idx >= fullText.length) {
        window.clearInterval(typer);
      }
    }, 32);

    let chatT1: number | undefined;
    let chatT2: number | undefined;
    if (activeWorkflow === 2) {
      chatT1 = window.setTimeout(() => setAssistantStep(1), 950);
      chatT2 = window.setTimeout(() => setAssistantStep(2), 2050);
    } else {
      setAssistantStep(2);
    }

    let nextTimer: number | undefined;
    if (!workflowPaused) {
      nextTimer = window.setTimeout(() => {
        setActiveWorkflow((prev) => {
          const last = WORKFLOW_PROMPTS.length - 1;
          let next = prev + workflowDirRef.current;
          if (next > last) {
            workflowDirRef.current = -1;
            next = last - 1;
          } else if (next < 0) {
            workflowDirRef.current = 1;
            next = 1;
          }
          return next;
        });
      }, 4800);
    }

    return () => {
      window.clearInterval(typer);
      if (chatT1) window.clearTimeout(chatT1);
      if (chatT2) window.clearTimeout(chatT2);
      if (nextTimer) window.clearTimeout(nextTimer);
    };
  }, [activeWorkflow, workflowPaused]);

  // Testimonials ping-pong gliding reticle auto-advance
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTestimonialIdx((prev) => {
        const last = TESTIMONIALS.length - 1;
        let next = prev + testimonialDirRef.current;
        if (next > last) {
          testimonialDirRef.current = -1;
          next = last - 1;
        } else if (next < 0) {
          testimonialDirRef.current = 1;
          next = 1;
        }
        return next;
      });
    }, 5200);
    return () => window.clearTimeout(timer);
  }, [testimonialIdx]);

  // Clean up temporary manual-pause resume timers on unmount
  useEffect(() => {
    return () => {
      if (heroResumeTimerRef.current) window.clearTimeout(heroResumeTimerRef.current);
      if (workflowResumeTimerRef.current) window.clearTimeout(workflowResumeTimerRef.current);
    };
  }, []);

  const selectHeroItem = (idx: number) => {
    setHeroIdx(idx);
    setHeroPaused(true);
    if (heroResumeTimerRef.current) window.clearTimeout(heroResumeTimerRef.current);
    heroResumeTimerRef.current = window.setTimeout(() => {
      setHeroPaused(false);
    }, 6500);
  };

  const selectWorkflowItem = (idx: number) => {
    setActiveWorkflow(idx);
    setWorkflowPaused(true);
    if (workflowResumeTimerRef.current) window.clearTimeout(workflowResumeTimerRef.current);
    workflowResumeTimerRef.current = window.setTimeout(() => {
      setWorkflowPaused(false);
    }, 7000);
  };

  // EkoFile flat-lay crossfade
  useEffect(() => {
    const timer = window.setInterval(() => {
      setFlatlayIdx((prev) => (prev + 1) % 2);
    }, 4200);
    return () => window.clearInterval(timer);
  }, []);

  const currentHero = HERO_SCAN_ITEMS[heroIdx];
  const currentPromptText = WORKFLOW_PROMPTS[activeWorkflow].prompt.slice(0, typedLength);

  const scrollToId = (id: string) => {
    setOpenDropdown(null);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleHeroVerifySubmit = (e: FormEvent) => {
    e.preventDefault();
    const raw = verifyUrlInput.trim();
    if (!raw) {
      setVerifyError('Paste a product URL (e.g. https://retailer.com/product/stand-mixer).');
      return;
    }
    if (detectInjectionAttempt(raw)) {
      setVerifyError('Invalid URL characters detected.');
      return;
    }
    const candidate = raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`;
    const safe = sanitizeSafeUrl(candidate, '');
    if (!safe) {
      setVerifyError('Please enter a valid web address.');
      return;
    }
    setVerifyError('');
    setVerifiedUrlPreview(safe);
    setInfoModal('verify');
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    const fn = validateName(firstName, 'First name');
    if (!fn.valid) return setFormError(fn.error ?? 'Enter a valid first name.');
    const ln = validateName(lastName, 'Last name');
    if (!ln.valid) return setFormError(ln.error ?? 'Enter a valid last name.');
    const em = validateEmail(workEmail);
    if (!em.valid) return setFormError(em.error ?? 'Enter a valid work email.');
    const co = sanitizeText(company, 100);
    if (co.length < 2 || detectInjectionAttempt(company)) {
      return setFormError('Please enter a valid company name.');
    }
    if (detectInjectionAttempt(message)) {
      return setFormError('Unsafe content detected in message.');
    }
    if (!humanVerified) {
      return setFormError('Please complete the verification checkbox before sending.');
    }
    setFormError('');
    setFormSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0B0B0D] font-sans antialiased">
      {/* ============================================================ */}
      {/* 1. STICKY WHITE TOP NAVIGATION BAR                           */}
      {/* ============================================================ */}
      <header
        ref={dropdownRef}
        className="sticky top-0 z-50 border-b border-black/[0.06] bg-white/95 backdrop-blur-md"
      >
        <div className="mx-auto flex h-[64px] max-w-[1380px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-12">
          {/* Brand zone: single wordmark with + over o */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="whitespace-nowrap shrink-0 text-[25px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
            aria-label="eko+ home"
          >
            <EkoWordmark />
          </button>

          {/* Center nav links */}
          <nav className="hidden items-center gap-7 text-[14px] font-medium text-[#16161A] md:flex">
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'solutions' ? null : 'solutions'))
                }
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#635BFF]"
              >
                <span>Solutions</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </button>
              {openDropdown === 'solutions' && (
                <div className="absolute left-0 top-full mt-3 w-64 rounded-xl border border-black/[0.08] bg-white p-2 shadow-xl eko-pop-in">
                  {[
                    { title: 'Retailer listings', desc: 'Catch & fix spec mismatches', target: 0 },
                    { title: 'True-to-product visuals', desc: 'Verified campaign imagery', target: 1 },
                    { title: 'Support answers', desc: 'Show exact step video clips', target: 2 },
                  ].map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setActiveWorkflow(item.target);
                        setWorkflowPaused(true);
                        scrollToId('eko-workflows');
                      }}
                      className="block w-full rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[#F5F5F7]"
                    >
                      <p className="text-[13px] font-semibold text-[#0B0B0D]">{item.title}</p>
                      <p className="text-[12px] text-[#6B6B76]">{item.desc}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => scrollToId('eko-hero-input')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#635BFF]"
            >
              Try it free
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'company' ? null : 'company'))
                }
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#635BFF]"
              >
                <span>Company</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </button>
              {openDropdown === 'company' && (
                <div className="absolute left-0 top-full mt-3 w-52 rounded-xl border border-black/[0.08] bg-white p-2 shadow-xl eko-pop-in">
                  <button
                    type="button"
                    onClick={() => scrollToId('eko-file')}
                    className="block w-full rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#16161A] hover:bg-[#F5F5F7]"
                  >
                    About the EkoFile
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToId('eko-testimonials')}
                    className="block w-full rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#16161A] hover:bg-[#F5F5F7]"
                  >
                    Customer stories
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenDropdown(null);
                      setInfoModal('demo');
                    }}
                    className="block w-full rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#16161A] hover:bg-[#F5F5F7]"
                  >
                    Book a demo
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Right action zone */}
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => setInfoModal('signin')}
              className="hidden whitespace-nowrap text-[14px] font-medium text-[#16161A] transition-colors hover:text-[#635BFF] sm:inline-block"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => scrollToId('eko-contact')}
              className="whitespace-nowrap rounded-[6px] bg-[#0B0B0D] px-4 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-[#24242A]"
            >
              Contact
            </button>
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* 2. HERO SECTION WITH INTERACTIVE PRODUCT SCANNER             */}
      {/* ============================================================ */}
      <section
        id="eko-hero"
        className="relative overflow-hidden bg-[#F4F3F0]"
      >
        {/* Full-width Studio Shelf Backdrop + GPU-Accelerated Optical Scanner */}
        <div className="relative mx-auto max-w-[1600px]">
          <EkoHeroScanner
            heroImg={heroShelvesImg}
            headphonesLifestyleImg={headphonesLifestyleImg}
            activeIdx={heroIdx}
            onSelectIdx={selectHeroItem}
            paused={heroPaused}
          />

          {/* Bottom Split Hero Content: Editorial Headline Left + Try It Free Input Right */}
          <div className="relative z-20 mx-auto max-w-[1380px] px-5 pb-12 pt-6 sm:px-8 lg:-mt-24 lg:px-12">
            <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <h1 className="font-eko-serif text-[clamp(2.8rem,5.2vw,4.5rem)] font-normal leading-[1.03] tracking-[-0.025em] text-[#0B0B0D] [text-wrap:balance]">
                  Your product
                  <br />
                  knowledge,
                  <br />
                  put to work.
                </h1>
              </div>

              <div id="eko-hero-input" className="lg:col-span-5 lg:col-start-8">
                <div className="rounded-[10px] border border-black/[0.06] bg-white/92 p-5 shadow-[0_18px_48px_rgba(12,12,18,0.08)] backdrop-blur-md">
                  <p className="text-[14.5px] leading-relaxed text-[#2C2C33]">
                    <EkoWordmark capitalized className="text-[14.5px]" /> verifies your product
                    facts and puts them to work across listings, media, and support.
                  </p>

                  <form
                    onSubmit={handleHeroVerifySubmit}
                    className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex flex-1 items-center gap-2 rounded-[7px] border border-black/[0.12] bg-[#FAF9F7] px-3 py-2.5 focus-within:border-[#635BFF]">
                      <Link2 className="h-4 w-4 shrink-0 text-[#868692]" />
                      <input
                        type="text"
                        value={verifyUrlInput}
                        onChange={(e) => {
                          setVerifyUrlInput(e.target.value);
                          if (verifyError) setVerifyError('');
                        }}
                        placeholder="Paste a product page link"
                        aria-label="Paste a product page link"
                        className="w-full min-w-0 bg-transparent text-[13.5px] text-[#0B0B0D] placeholder:text-[#8A8A96] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[7px] bg-[#0B0B0D] px-4 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#23232A]"
                    >
                      <span>Try it free</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </form>
                  {verifyError && (
                    <p className="mt-2 text-xs text-rose-600">{verifyError}</p>
                  )}
                </div>

                {/* Hotspot quick switcher strip */}
                <div className="mt-3 flex flex-wrap items-center justify-end gap-4 text-[11.5px] text-[#6A6A76]">
                  {HERO_SCAN_ITEMS.map((item, idx) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => selectHeroItem(idx)}
                      className={`transition-colors ${
                        heroIdx === idx
                          ? 'font-semibold text-[#5B52F0] underline underline-offset-4'
                          : 'hover:text-[#0B0B0D]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      if (heroResumeTimerRef.current) {
                        window.clearTimeout(heroResumeTimerRef.current);
                      }
                      setHeroPaused((prev) => !prev);
                    }}
                    className="rounded border border-black/[0.12] bg-white/80 px-2 py-0.5 font-mono text-[10px] font-medium text-[#4A4A55] transition-colors hover:border-[#5B52F0] hover:text-[#5B52F0]"
                  >
                    {heroPaused ? 'Resume scan' : 'Pause'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. DARK SECTION: "Start with the problem on your desk."      */}
      {/* ============================================================ */}
      <section id="eko-workflows" className="bg-[#0A0A0D] px-5 py-24 text-white sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-[1320px]">
          <h2 className="font-eko-serif text-[clamp(2.4rem,4.6vw,4rem)] font-normal leading-[1.06] tracking-[-0.02em] text-white [text-wrap:balance]">
            Start with the problem
            <br />
            on your desk.
          </h2>

          {/* Typewriter prompt line */}
          <div className="mt-5 min-h-[28px] text-[15px] text-[#A4A4B0] sm:text-[16px]">
            <span>{currentPromptText}</span>
            <span className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[2px] bg-[#635BFF] eko-caret" />
          </div>

          {/* 3 Interactive Problem Showcase Cards with single gliding reticle */}
          <div className="relative mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* SINGLE PERSISTENT GLIDING RETICLE OVERLAY (desktop) */}
            <div
              aria-hidden="true"
              style={{
                width: 'calc((100% - 3rem) / 3)',
                transform: `translate3d(calc(${activeWorkflow} * (100% + 1.5rem)), 0, 0)`,
              }}
              className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden rounded-[8px] transition-transform duration-[1150ms] ease-[cubic-bezier(0.65,0,0.35,1)] will-change-transform lg:block"
            >
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[8px] ring-1 ring-[#635BFF]/45 eko-scan-pulse">
                <div className="eko-scan-beam absolute inset-x-0 top-0 h-full border-b-[2px] border-[#635BFF] bg-gradient-to-b from-transparent via-[#635BFF]/[0.08] to-[#635BFF]/30" />
              </div>
              <CornerReticle
                colorClass="border-[#635BFF]"
                sizeClass="h-5 w-5"
                strokeClass="border-[2.25px]"
              />
            </div>

            {/* Card 1: Retailer Listings (Ketchup mismatch) */}
            <button
              type="button"
              onClick={() => selectWorkflowItem(0)}
              className="group flex flex-col text-left focus-visible:outline-none"
            >
              <div
                className={`relative aspect-[4/4.3] w-full overflow-hidden rounded-[8px] border transition-all duration-300 ${
                  activeWorkflow === 0
                    ? 'border-[#635BFF]/60 bg-[#15151B] opacity-100'
                    : 'border-white/[0.08] bg-[#111115] opacity-55 hover:opacity-85'
                }`}
              >
                {activeWorkflow === 0 && (
                  <div className="lg:hidden">
                    <CornerReticle colorClass="border-[#635BFF]" sizeClass="h-5 w-5" strokeClass="border-[2px]" />
                  </div>
                )}
                {/* Clean retailer product listing mockup */}
                <div className="flex h-full flex-col justify-between bg-[#F8F8FA] p-5 text-[#0B0B0D]">
                  <div className="flex items-start gap-3">
                    <div className="flex h-28 w-20 shrink-0 flex-col items-center justify-center rounded-md bg-gradient-to-b from-[#B91C1C] to-[#7F1D1D] text-white shadow-sm">
                      <span className="font-eko-serif text-[10px] font-semibold">Tomato</span>
                      <span className="font-display text-[11px] font-bold">Ketchup</span>
                      <span className="mt-2 font-mono text-[8px] opacity-85">32 oz</span>
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="text-[11px] font-semibold leading-snug">
                        Heinz Tomato Ketchup, 32 oz Bottle
                      </p>
                      <p className="font-mono text-[10px] text-amber-600">
                        4.8 ★ <span className="text-[#7A7A86]">(2.4k reviews)</span>
                      </p>
                      <p className="text-[18px] font-bold tracking-tight tabular-nums">$4.78</p>
                      <div className="flex items-center gap-2 pt-1">
                        <span className="rounded bg-[#0071CE] px-2.5 py-1 text-[9px] font-semibold text-white">
                          Add to cart
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 font-mono text-[9px] font-semibold ${
                            activeWorkflow === 0
                              ? 'bg-[#635BFF]/12 text-[#5B52F0]'
                              : 'bg-zinc-200 text-zinc-600'
                          }`}
                        >
                          Pack: {activeWorkflow === 0 ? '12 → Fix' : '6-pack'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Nutrition strip */}
                  <div className="rounded-lg border border-black/[0.06] bg-white p-3">
                    <p className="text-[9.5px] font-semibold text-[#6A6A76]">Nutrition summary</p>
                    <div className="mt-2 grid grid-cols-4 gap-2 text-center font-mono text-[10px] tabular-nums">
                      <div>
                        <p className="font-bold text-[#0B0B0D]">20</p>
                        <p className="text-[8.5px] text-[#7A7A86]">kcal</p>
                      </div>
                      <div>
                        <p className="font-bold text-[#0B0B0D]">160mg</p>
                        <p className="text-[8.5px] text-[#7A7A86]">sodium</p>
                      </div>
                      <div>
                        <p className="font-bold text-[#0B0B0D]">0g</p>
                        <p className="text-[8.5px] text-[#7A7A86]">fat</p>
                      </div>
                      <div>
                        <p className="font-bold text-[#0B0B0D]">4g</p>
                        <p className="text-[8.5px] text-[#7A7A86]">sugars</p>
                      </div>
                    </div>
                  </div>

                  {/* Bottom highlight strip */}
                  <div className="flex items-center justify-between border-t border-black/[0.06] pt-2.5 text-[10px]">
                    <span className="text-[#6A6A76]">Verified against EkoFile</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <Check className="h-3 w-3" /> Ready to sync
                    </span>
                  </div>
                </div>
              </div>
              <div className="lg:hidden">
                <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-white">
                  {WORKFLOW_PROMPTS[0].title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#9A9AA6]">
                  {WORKFLOW_PROMPTS[0].description}
                </p>
              </div>
            </button>

            {/* Card 2: True-to-Product Visuals (Stroller campaign grid) */}
            <button
              type="button"
              onClick={() => selectWorkflowItem(1)}
              className="group flex flex-col text-left focus-visible:outline-none"
            >
              <div
                className={`relative aspect-[4/4.3] w-full overflow-hidden rounded-[8px] border transition-all duration-300 ${
                  activeWorkflow === 1
                    ? 'border-[#635BFF]/60 bg-[#15151B] opacity-100'
                    : 'border-white/[0.08] bg-[#111115] opacity-55 hover:opacity-85'
                }`}
              >
                {activeWorkflow === 1 && (
                  <div className="lg:hidden">
                    <CornerReticle colorClass="border-[#635BFF]" sizeClass="h-5 w-5" strokeClass="border-[2px]" />
                  </div>
                )}
                <div className="grid h-full grid-cols-2 grid-rows-2 gap-1.5 bg-[#0F1014] p-2">
                  <div className="relative overflow-hidden rounded-[5px]">
                    <img
                      src={strollerLifestyleImg}
                      alt="Matte black stroller holiday campaign tile"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 to-transparent p-2.5 text-white">
                      <p className="text-[9px] font-bold uppercase leading-tight tracking-wider">
                        Hands free for
                        <br />
                        the holidays
                      </p>
                    </div>
                  </div>
                  <div className="relative flex flex-col justify-between overflow-hidden rounded-[5px] bg-[#E8E6E1] p-2.5 text-[#0B0B0D]">
                    <p className="text-[9px] font-semibold leading-tight text-[#52525B]">
                      Lifestyle · 1:1
                    </p>
                    <img
                      src={strollerLifestyleImg}
                      alt="Stroller lifestyle square preview"
                      referrerPolicy="no-referrer"
                      className="h-24 w-full rounded object-cover object-center"
                    />
                    <p className="text-[9.5px] font-semibold">One-hand fold, out the door</p>
                  </div>
                  <div className="relative overflow-hidden rounded-[5px] bg-[#161922] p-2.5 text-white">
                    <p className="text-[9px] font-medium text-zinc-400">Site banner · 16:9</p>
                    <img
                      src={strollerLifestyleImg}
                      alt="Stroller banner crop"
                      referrerPolicy="no-referrer"
                      className="mt-2 h-24 w-full rounded object-cover object-bottom brightness-90"
                    />
                  </div>
                  <div className="relative overflow-hidden rounded-[5px] bg-[#EDEBE6] p-2.5 text-[#0B0B0D]">
                    <p className="text-[9px] font-semibold text-[#52525B]">Detail check</p>
                    <div className="mt-2 flex h-24 items-center justify-center rounded border border-[#635BFF]/35 bg-white">
                      <img
                        src={headphonesLifestyleImg}
                        alt="Studio product angle check"
                        referrerPolicy="no-referrer"
                        className="h-full w-full rounded object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:hidden">
                <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-white">
                  {WORKFLOW_PROMPTS[1].title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#9A9AA6]">
                  {WORKFLOW_PROMPTS[1].description}
                </p>
              </div>
            </button>

            {/* Card 3: Support Answers, Shown (Assistant chat + Espresso clip) */}
            <button
              type="button"
              onClick={() => selectWorkflowItem(2)}
              className="group flex flex-col text-left focus-visible:outline-none"
            >
              <div
                className={`relative aspect-[4/4.3] w-full overflow-hidden rounded-[8px] border transition-all duration-300 ${
                  activeWorkflow === 2
                    ? 'border-[#635BFF]/60 bg-[#15151B] opacity-100'
                    : 'border-white/[0.08] bg-[#111115] opacity-55 hover:opacity-85'
                }`}
              >
                {activeWorkflow === 2 && (
                  <div className="lg:hidden">
                    <CornerReticle colorClass="border-[#635BFF]" sizeClass="h-5 w-5" strokeClass="border-[2px]" />
                  </div>
                )}
                <div className="flex h-full flex-col justify-between bg-[#FFFFFF] p-4 text-[#0B0B0D]">
                  <div className="flex items-center justify-between border-b border-black/[0.07] pb-2.5">
                    <span className="text-[11px] font-semibold">Assistant</span>
                    <span className="text-[10px] text-[#7A7A86]">Live clip ready</span>
                  </div>

                  <div className="my-3 flex-1 space-y-2.5">
                    <div className="ml-auto max-w-[82%] rounded-xl rounded-tr-sm bg-[#F2F2F5] px-3 py-2 text-[10.5px] font-medium text-[#0B0B0D]">
                      How do I froth milk with it?
                    </div>

                    {assistantStep >= 1 && (
                      <div className="max-w-[92%] space-y-2 eko-pop-in">
                        <p className="text-[10px] leading-relaxed text-[#45454E]">
                          First select the steam function and wait for the ready light. Submerge the
                          tip just beneath the surface at a slight angle so it spins cleanly.
                        </p>

                        {assistantStep >= 2 && (
                          <div className="relative overflow-hidden rounded-lg border border-black/[0.08] bg-[#0B0B0D] eko-pop-in">
                            <img
                              src={espressoFrothImg}
                              alt="Video clip showing milk frothing steam wand technique"
                              referrerPolicy="no-referrer"
                              className="h-32 w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                            <div className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#5B52F0] px-2.5 py-0.5 text-[9.5px] font-semibold text-white shadow">
                              <Sparkles className="h-2.5 w-2.5" />
                              With Eko
                            </div>
                            <div className="absolute inset-x-2.5 bottom-2 flex items-center justify-between text-white">
                              <span className="text-[10px] font-medium">Tip just under. Let it spin.</span>
                              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[#0B0B0D]">
                                <Play className="h-3 w-3 fill-current" />
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between rounded-full border border-black/[0.1] bg-[#F8F8FA] px-3 py-1.5 text-[10px] text-[#7A7A86]">
                    <span>Ask anything</span>
                    <ArrowRight className="h-3 w-3 text-[#0B0B0D]" />
                  </div>
                </div>
              </div>
              <div className="lg:hidden">
                <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-white">
                  {WORKFLOW_PROMPTS[2].title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#9A9AA6]">
                  {WORKFLOW_PROMPTS[2].description}
                </p>
              </div>
            </button>
          </div>

          {/* Desktop captions row separated so the gliding reticle frames only the cards */}
          <div className="mt-4 hidden lg:grid lg:grid-cols-3 lg:gap-6">
            {WORKFLOW_PROMPTS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectWorkflowItem(idx)}
                className="text-left focus-visible:outline-none"
              >
                <h3
                  className={`text-[17px] font-semibold tracking-tight transition-colors ${
                    activeWorkflow === idx ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#9A9AA6]">
                  {item.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. DARK SPLIT: "The AI selling your product never held it."  */}
      {/* ============================================================ */}
      <section id="eko-file" className="bg-[#0A0A0D] px-5 py-20 text-white sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-eko-serif text-[clamp(2.35rem,4.2vw,3.75rem)] font-normal leading-[1.08] tracking-[-0.02em] text-white [text-wrap:balance]">
              The AI selling your
              <br />
              product{' '}
              <span className="relative inline-block">
                <span>never held it.</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-1 h-[3px] bg-[#635BFF] eko-draw-line"
                />
              </span>
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#C4C4CE]">
              The EkoFile: everything known about a product, checked against the real thing.
            </p>
            <button
              type="button"
              onClick={() => setInfoModal('ekofile')}
              className="mt-7 inline-flex items-center gap-1.5 text-[14px] font-medium text-white transition-colors hover:text-[#9892FF]"
            >
              <span>About the EkoFile</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[10px] bg-[#ECEBE8]">
              <img
                src={flatlayDevicesImg}
                alt="Isometric white product hardware, drill, tablet and specs flat-lay"
                referrerPolicy="no-referrer"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  flatlayIdx === 0 ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <img
                src={flatlayAppliancesImg}
                alt="Isometric white appliances, manual and swatch cards flat-lay"
                referrerPolicy="no-referrer"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  flatlayIdx === 1 ? 'opacity-100' : 'opacity-0'
                }`}
              />

              {/* Signature floating .eko+ square badge */}
              <div className="absolute right-4 top-4 flex h-[74px] w-[74px] items-center justify-center rounded-[12px] bg-[#5B52F0] shadow-[0_14px_30px_rgba(91,82,240,0.45)] sm:right-6 sm:top-6 sm:h-[84px] sm:w-[84px]">
                <EkoWordmark
                  prefixDot
                  dark
                  className="text-[21px] sm:text-[24px]"
                  plusClassName="text-white"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 5. TESTIMONIALS CAROUSEL                                     */}
      {/* ============================================================ */}
      <section
        id="eko-testimonials"
        className="bg-[#0A0A0D] px-5 pb-28 pt-10 text-white sm:px-8 lg:px-12"
      >
        <div className="mx-auto max-w-[1320px]">
          <div className="relative grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* SINGLE PERSISTENT GLIDING RETICLE OVERLAY (desktop) */}
            <div
              aria-hidden="true"
              style={{
                width: 'calc((100% - 2.5rem) / 3)',
                transform: `translate3d(calc(${testimonialIdx} * (100% + 1.25rem)), 0, 0)`,
              }}
              className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden rounded-[6px] transition-transform duration-[1150ms] ease-[cubic-bezier(0.65,0,0.35,1)] will-change-transform md:block"
            >
              <div className="pointer-events-none absolute inset-0 rounded-[6px] ring-1 ring-[#635BFF]/35" />
              <CornerReticle
                colorClass="border-[#635BFF]"
                sizeClass="h-4 w-4"
                strokeClass="border-[2px]"
              />
            </div>

            {TESTIMONIALS.map((item, idx) => {
              const active = idx === testimonialIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTestimonialIdx(idx)}
                  className={`relative flex min-h-[260px] flex-col justify-between rounded-[6px] border p-8 text-left transition-all duration-300 focus-visible:outline-none ${
                    active
                      ? 'border-white/[0.16] bg-[#141418]'
                      : 'border-white/[0.07] bg-[#101014] hover:border-white/[0.14]'
                  }`}
                >
                  {active && (
                    <div className="md:hidden">
                      <CornerReticle
                        colorClass="border-[#635BFF]"
                        sizeClass="h-4 w-4"
                        strokeClass="border-[1.75px]"
                      />
                    </div>
                  )}
                  <div>
                    <span className="font-eko-serif text-4xl leading-none text-white/85">“</span>
                    <p className="mt-3 font-eko-serif text-[20px] leading-[1.35] text-white/95">
                      {item.quote}
                    </p>
                  </div>
                  <p className="mt-8 font-mono text-[10px] tracking-[0.12em] text-[#8E8E9B]">
                    {item.author}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() =>
                setTestimonialIdx((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
              }
              aria-label="Previous testimonial"
              className="rounded-full p-1.5 text-zinc-500 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2">
              {TESTIMONIALS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTestimonialIdx(idx)}
                  aria-label={`Select testimonial ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === testimonialIdx ? 'w-5 bg-[#635BFF]' : 'w-1.5 bg-zinc-600 hover:bg-zinc-400'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setTestimonialIdx((prev) => (prev + 1) % TESTIMONIALS.length)}
              aria-label="Next testimonial"
              className="rounded-full p-1.5 text-zinc-500 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 6. LIGHT TRANSITION: TRUSTED BY STRIP                        */}
      {/* ============================================================ */}
      <section className="border-b border-black/[0.06] bg-[#FFFFFF] px-5 py-14 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-8 md:grid-cols-[160px_1fr]">
          <p className="font-mono text-[10.5px] font-medium tracking-[0.14em] text-[#8E8E9B]">
            TRUSTED BY
          </p>
          <TrustedBrandLogos />
        </div>
      </section>

      {/* ============================================================ */}
      {/* 7. CONTACT SPLIT FORM: "Rather talk it through?"             */}
      {/* ============================================================ */}
      <section id="eko-contact" className="bg-[#FAF9F7] px-5 py-24 sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 lg:pt-8">
            <h2 className="font-eko-serif text-[clamp(2.4rem,4vw,3.4rem)] font-normal leading-[1.08] tracking-[-0.02em] text-[#0B0B0D]">
              Rather talk it through?
            </h2>
            <p className="mt-3 text-[15px] text-[#4E4E58]">
              Tell <EkoWordmark capitalized className="text-[15px]" /> what you sell and where.
            </p>
            <button
              type="button"
              onClick={() => setInfoModal('demo')}
              className="mt-8 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0B0B0D] transition-colors hover:text-[#5B52F0]"
            >
              <span>Or book 30 minutes</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-[12px] border border-black/[0.08] bg-white p-6 shadow-[0_14px_40px_rgba(12,12,18,0.05)] sm:p-8">
              {formSubmitted ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                    <Check className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-eko-serif text-2xl text-[#0B0B0D]">Message received</h3>
                  <p className="mx-auto mt-2 max-w-md text-[14px] text-[#5B5B66]">
                    Thank you for contacting <EkoWordmark capitalized className="text-[14px]" />. A
                    product specialist will follow up within one business day.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFormSubmitted(false);
                      setFirstName('');
                      setLastName('');
                      setWorkEmail('');
                      setCompany('');
                      setMessage('');
                      setHumanVerified(false);
                    }}
                    className="mt-6 rounded-[6px] border border-black/[0.15] px-4 py-2 text-[13px] font-medium text-[#0B0B0D] hover:bg-[#F5F5F7]"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="eko-first" className="block text-[11.5px] font-medium text-[#4B4B55]">
                        First Name<span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="eko-first"
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="mt-1.5 w-full rounded-[6px] border border-black/[0.14] bg-white px-3 py-2 text-[13.5px] text-[#0B0B0D] focus:border-[#635BFF] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="eko-last" className="block text-[11.5px] font-medium text-[#4B4B55]">
                        Last Name<span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="eko-last"
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="mt-1.5 w-full rounded-[6px] border border-black/[0.14] bg-white px-3 py-2 text-[13.5px] text-[#0B0B0D] focus:border-[#635BFF] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="eko-email" className="block text-[11.5px] font-medium text-[#4B4B55]">
                      Work Email<span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="eko-email"
                      type="email"
                      value={workEmail}
                      onChange={(e) => setWorkEmail(e.target.value)}
                      className="mt-1.5 w-full rounded-[6px] border border-black/[0.14] bg-white px-3 py-2 text-[13.5px] text-[#0B0B0D] focus:border-[#635BFF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="eko-company" className="block text-[11.5px] font-medium text-[#4B4B55]">
                      Company<span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="eko-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="mt-1.5 w-full rounded-[6px] border border-black/[0.14] bg-white px-3 py-2 text-[13.5px] text-[#0B0B0D] focus:border-[#635BFF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="eko-message" className="block text-[11.5px] font-medium text-[#4B4B55]">
                      Message
                    </label>
                    <textarea
                      id="eko-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="mt-1.5 w-full resize-y rounded-[6px] border border-black/[0.14] bg-white px-3 py-2 text-[13.5px] text-[#0B0B0D] focus:border-[#635BFF] focus:outline-none"
                    />
                  </div>

                  {/* Interactive verification badge matching the reference layout */}
                  <div className="inline-flex items-center gap-3 rounded-[6px] border border-black/[0.12] bg-[#F4F6FA] px-3.5 py-2.5">
                    <button
                      type="button"
                      onClick={() => setHumanVerified((v) => !v)}
                      role="checkbox"
                      aria-checked={humanVerified}
                      className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                        humanVerified
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-zinc-400 bg-white'
                      }`}
                    >
                      {humanVerified && <Check className="h-3.5 w-3.5" />}
                    </button>
                    <span className="text-[12px] font-medium text-[#2C2C33]">
                      {humanVerified ? 'Verification confirmed' : 'Protected check — click to verify'}
                    </span>
                    <ShieldCheck className="h-4 w-4 text-[#3B82F6]" />
                  </div>

                  <div className="space-y-2 pt-1 text-[11.5px] text-[#6B6B76]">
                    <p>We&apos;d love to keep you posted.</p>
                    <label className="flex cursor-pointer items-center gap-2 text-[#2C2C33]">
                      <input
                        type="checkbox"
                        checked={consentChecked}
                        onChange={(e) => setConsentChecked(e.target.checked)}
                        className="accent-[#0B0B0D]"
                      />
                      <span>I agree to receive other communications from eko+.</span>
                    </label>
                    <p className="leading-relaxed">
                      You can unsubscribe at any time. By submitting this form, you allow us to
                      store and process the information provided above to respond to your request.
                    </p>
                  </div>

                  {formError && (
                    <p className="text-xs font-medium text-rose-600">{formError}</p>
                  )}

                  <button
                    type="submit"
                    className="mt-2 inline-flex items-center justify-center rounded-[6px] bg-[#0B0B0D] px-6 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#23232A]"
                  >
                    Send
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 8. BOTTOM DARK BANNER & EKO FOOTER                           */}
      {/* ============================================================ */}
      <footer className="bg-[#0A0A0D] px-5 pb-14 pt-20 text-white sm:px-8 lg:px-12 lg:pt-24">
        <div className="mx-auto max-w-[1320px]">
          <h2 className="font-eko-serif text-[clamp(2.4rem,4.8vw,4.2rem)] font-normal leading-[1.06] tracking-[-0.025em] text-white [text-wrap:balance]">
            The real product,{' '}
            <span className="relative inline-block">
              <span>everywhere it sells.</span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-1 h-[3px] bg-[#635BFF]"
              />
            </span>
          </h2>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => scrollToId('eko-hero-input')}
              className="inline-flex items-center gap-1.5 rounded-[6px] bg-white px-5 py-2.5 text-[13.5px] font-semibold text-[#0A0A0D] transition-colors hover:bg-[#E9E8F8]"
            >
              <span>Try it free</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('demo')}
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-white/20 px-5 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:border-white/45 hover:bg-white/[0.06]"
            >
              <span>Book a demo</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-16 grid grid-cols-2 gap-10 border-t border-white/[0.08] pt-12 sm:grid-cols-4">
            <div>
              <EkoWordmark dark className="text-[24px]" />
            </div>

            <div>
              <h3 className="text-[12.5px] font-semibold text-white">Solutions</h3>
              <ul className="mt-3.5 space-y-2 text-[12.5px] text-[#9A9AA6]">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveWorkflow(0);
                      setWorkflowPaused(true);
                      scrollToId('eko-workflows');
                    }}
                    className="hover:text-white"
                  >
                    Listings
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveWorkflow(1);
                      setWorkflowPaused(true);
                      scrollToId('eko-workflows');
                    }}
                    className="hover:text-white"
                  >
                    Media
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveWorkflow(2);
                      setWorkflowPaused(true);
                      scrollToId('eko-workflows');
                    }}
                    className="hover:text-white"
                  >
                    Answers
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12.5px] font-semibold text-white">Company</h3>
              <ul className="mt-3.5 space-y-2 text-[12.5px] text-[#9A9AA6]">
                <li>
                  <button type="button" onClick={() => scrollToId('eko-file')} className="hover:text-white">
                    About Eko
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setInfoModal('ekofile')} className="hover:text-white">
                    The EkoFile
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToId('eko-hero-input')} className="hover:text-white">
                    Try it free
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setInfoModal('demo')} className="hover:text-white">
                    Book a demo
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToId('eko-contact')} className="hover:text-white">
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12.5px] font-semibold text-white">Legal</h3>
              <ul className="mt-3.5 space-y-2 text-[12.5px] text-[#9A9AA6]">
                <li>
                  <button type="button" onClick={() => scrollToId('eko-contact')} className="hover:text-white">
                    Terms
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToId('eko-contact')} className="hover:text-white">
                    Privacy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToId('eko-contact')} className="hover:text-white">
                    Cookie policy
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-6 text-[11.5px] text-zinc-500">
            <span>© {new Date().getFullYear()} eko+. All rights reserved.</span>
            <Link to="/" className="transition-colors hover:text-zinc-300">
              Back to ClassHarmony (CH+)
            </Link>
          </div>
        </div>
      </footer>

      {/* ============================================================ */}
      {/* INTERACTIVE MODALS (EkoFile / Verify / Sign in / Demo)       */}
      {/* ============================================================ */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 py-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setInfoModal(null);
              setDemoBooked(false);
              setSigninNote('');
            }
          }}
        >
          <div className="w-full max-w-md rounded-xl border border-black/[0.1] bg-white p-6 text-[#0B0B0D] shadow-2xl eko-pop-in">
            <div className="flex items-start justify-between gap-4">
              <div>
                <EkoWordmark capitalized className="text-[20px]" />
                <h3 className="mt-1 font-eko-serif text-xl">
                  {infoModal === 'ekofile'
                    ? 'What is the EkoFile?'
                    : infoModal === 'signin'
                      ? 'Sign in to workspace'
                      : infoModal === 'demo'
                        ? 'Book a 30-minute walkthrough'
                        : 'Product link queued'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInfoModal(null);
                  setDemoBooked(false);
                  setSigninNote('');
                }}
                aria-label="Close modal"
                className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {infoModal === 'ekofile' && (
              <div className="mt-4 space-y-3 text-[13.5px] leading-relaxed text-[#45454E]">
                <p>
                  Every EkoFile gathers manuals, CAD drawings, lab specs, packaging photography, and
                  retailer listings into a single verified record.
                </p>
                <ul className="space-y-1.5 border-t border-black/[0.06] pt-3 text-[13px]">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5B52F0]" /> Cross-checked specs & pack counts
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5B52F0]" /> Geometry-verified lifestyle imagery
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5B52F0]" /> Step-by-step video support clips
                  </li>
                </ul>
              </div>
            )}

            {infoModal === 'verify' && (
              <div className="mt-4 space-y-3 text-[13.5px] text-[#45454E]">
                <p className="rounded-md bg-[#F5F5F7] px-3 py-2 font-mono text-[11.5px] break-all text-[#0B0B0D]">
                  {verifiedUrlPreview}
                </p>
                <p>
                  Sample scan preview ready: compare listing claims, dimensions, pack counts, and
                  visuals inside a live EkoFile.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setInfoModal(null);
                    scrollToId('eko-contact');
                  }}
                  className="w-full rounded-[6px] bg-[#0B0B0D] py-2.5 text-[13.5px] font-medium text-white hover:bg-[#23232A]"
                >
                  Request full report
                </button>
              </div>
            )}

            {infoModal === 'signin' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const check = validateEmail(signinEmail);
                  setSigninNote(
                    check.valid
                      ? 'Demo magic link preview ready. Contact sales to activate your catalog.'
                      : check.error ?? 'Enter a valid email address.'
                  );
                }}
                className="mt-4 space-y-3"
              >
                <input
                  type="email"
                  value={signinEmail}
                  onChange={(e) => setSigninEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-[6px] border border-black/[0.15] px-3 py-2 text-[13.5px] focus:border-[#635BFF] focus:outline-none"
                />
                {signinNote && <p className="text-xs text-[#5B52F0]">{signinNote}</p>}
                <button
                  type="submit"
                  className="w-full rounded-[6px] bg-[#0B0B0D] py-2.5 text-[13.5px] font-medium text-white hover:bg-[#23232A]"
                >
                  Continue
                </button>
              </form>
            )}

            {infoModal === 'demo' && (
              <div className="mt-4 space-y-3 text-[13.5px]">
                {demoBooked ? (
                  <div className="rounded-lg bg-emerald-50 p-4 text-emerald-800">
                    <p className="font-semibold">Slot reserved: {selectedSlot}</p>
                    <p className="mt-1 text-xs">
                      Complete the contact form below with your email to receive the calendar invite.
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="text-[#45454E]">Select a preferred 30-minute session:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {['Thu · 10:00 AM', 'Thu · 2:30 PM', 'Fri · 11:00 AM', 'Mon · 3:00 PM'].map(
                        (slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={`rounded-[6px] border px-3 py-2 text-[12px] font-medium transition-colors ${
                              selectedSlot === slot
                                ? 'border-[#5B52F0] bg-[#5B52F0]/10 text-[#5B52F0]'
                                : 'border-black/[0.12] text-[#2C2C33] hover:bg-[#F5F5F7]'
                            }`}
                          >
                            {slot}
                          </button>
                        )
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setDemoBooked(true)}
                      className="w-full rounded-[6px] bg-[#0B0B0D] py-2.5 text-[13.5px] font-medium text-white hover:bg-[#23232A]"
                    >
                      Confirm slot
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
