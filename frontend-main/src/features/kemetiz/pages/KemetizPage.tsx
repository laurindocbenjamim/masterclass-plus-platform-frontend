import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Database,
  FileSearch,
  FlaskConical,
  Link2,
  Play,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import bioHeroWallImg from '../../../assets/images/eko_bio_hero_wall_clean_1798162049558.jpg';
import bioBloodReportImg from '../../../assets/images/eko_bio_blood_report_1798162050565.jpg';
import bioCellsProteinsImg from '../../../assets/images/eko_bio_cells_proteins_1798161312067.jpg';
import bioBrainScanImg from '../../../assets/images/eko_bio_brain_scan_1798161313033.jpg';
import bioSemCellsImg from '../../../assets/images/eko_bio_sem_cells_1798162050098.jpg';
import bioFlatlayPipelineImg from '../../../assets/images/eko_bio_flatlay_pipeline_1798161313340.jpg';
import bioFlatlayMolecularImg from '../../../assets/images/eko_bio_flatlay_molecular_1798161313331.jpg';
import {
  CornerReticle,
  KemetizWordmark,
  TrustedBrandLogos,
} from '../components/KemetizBrandMark';
import { KemetizHeroScanner, HERO_SCAN_ITEMS } from '../components/KemetizHeroScanner';
import { KemetizSemSimulation } from '../components/KemetizSemSimulation';
import { KemetizScrollReveal } from '../components/KemetizScrollReveal';
import { KemetizAuthModal, KemetizAuthMode } from '../components/KemetizAuthModal';
import {
  detectInjectionAttempt,
  sanitizeSafeUrl,
  sanitizeText,
  validateEmail,
  validateName,
} from '../../../utils/security';
import { usePageSeo } from '../../../utils/seo';


const WORKFLOW_PROMPTS = [
  {
    id: 0,
    prompt: 'Extract CBC and metabolic rows from this scanned blood analysis PDF.',
    title: 'Blood analysis PDFs, structured',
    description:
      'Ingest tabular bloodwork reports and clinical dossiers into clean, range-checked records.',
  },
  {
    id: 1,
    prompt: 'Map folded protein motifs against cellular uptake and food compounds.',
    title: 'Cells, proteins & food profiles',
    description:
      'Parse biological imagery, molecular structures, and nutrient matrices against validated references.',
  },
  {
    id: 2,
    prompt: 'Segment cortical regions and filter alpha-band spikes from this scan.',
    title: 'Brain imaging & signal processing',
    description:
      'Process MRI and EEG traces into labeled regions, clean waveforms, and traceable insights.',
  },
];

const TESTIMONIALS = [
  {
    id: 't1',
    quote:
      'Having one validated pipeline where we ingest a messy clinical PDF and instantly verify every biomarker saves our lab hours every day.',
    author: 'CLINICAL DIAGNOSTICS DIRECTOR',
  },
  {
    id: 't2',
    quote:
      'We can inspect cell morphology, protein folding confidence, and food bioactives side by side without rebuilding spreadsheets.',
    author: 'STRUCTURAL BIOLOGY LEAD',
  },
  {
    id: 't3',
    quote:
      'Going from raw EEG and MRI slices to clean region-level outputs took minutes instead of weeks of manual preprocessing.',
    author: 'COMPUTATIONAL NEUROSCIENCE TEAM',
  },
];

export function KemetizPage() {
  usePageSeo({
    title: 'kemetiz — Biological Data Extraction & Chemometrics',
    description:
      'Extract clinical blood analysis PDFs, analyze SEM cell cultures, run chemometric modeling, and process MRI/EEG signals in one traceable DataFile. Try kemetiz today.',
    path: '/kemetiz',
    siteName: 'kemetiz',
    author: 'kemetiz',
    keywords: [
      'kemetiz',
      'biological data extraction',
      'clinical blood analysis PDF OCR',
      'SEM cell culture analysis',
      'chemometric data processing',
      'PCA PLS-DA modeling',
      'MRI EEG signal processing',
      'biotech data pipeline',
      'scientific DataFile',
      'laboratory data automation',
    ],
    image: bioSemCellsImg,
    imageAlt:
      'kemetiz simulated scanning electron microscopy view of adherent mammalian cells with contour analysis',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': 'https://eko.kemetizlab.com/kemetiz#organization',
          name: 'kemetiz',
          alternateName: 'kemetizlab',
          url: 'https://eko.kemetizlab.com/kemetiz',
          description:
            'Scientific data engineering platform unifying biotech data extraction, microscopy morphometry, chemometric modeling, and neural signal processing.',
        },
        {
          '@type': 'WebSite',
          '@id': 'https://eko.kemetizlab.com/kemetiz#website',
          name: 'kemetiz',
          url: 'https://eko.kemetizlab.com/kemetiz',
          inLanguage: 'en-US',
          publisher: {
            '@id': 'https://eko.kemetizlab.com/kemetiz#organization',
          },
        },
        {
          '@type': 'SoftwareApplication',
          name: 'kemetiz DataFile Platform',
          applicationCategory: 'ScientificApplication',
          operatingSystem: 'Web',
          url: 'https://eko.kemetizlab.com/kemetiz',
          description:
            'Collects, ingests, and analyzes PDF medical reports, SEM cell culture imagery, protein and food matrices, chemometric spectra, and brain imaging signals.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
            description: 'Free walkthrough and sample ingestion preview',
          },
          publisher: {
            '@id': 'https://eko.kemetizlab.com/kemetiz#organization',
          },
        },
        {
          '@type': 'Service',
          name: 'Biotech Data Extraction',
          serviceType: 'Clinical & Laboratory Data Extraction',
          provider: {
            '@id': 'https://eko.kemetizlab.com/kemetiz#organization',
          },
          description:
            'Convert scanned clinical blood analysis PDFs, ELISA plates, pathology dossiers, HPLC sheets, and SEM micrographs into audit-ready tables.',
        },
        {
          '@type': 'Service',
          name: 'Data Analysis and Processing',
          serviceType: 'Multi-Modal Biological Data Analysis',
          provider: {
            '@id': 'https://eko.kemetizlab.com/kemetiz#organization',
          },
          description:
            'Clean, normalize, and analyze multi-modal datasets across cellular assays, nutrition records, and neural MRI/EEG time-series signals.',
        },
        {
          '@type': 'Service',
          name: 'Chemometric Data Processing and Analysis',
          serviceType: 'Multivariate Spectral & Chemical Modeling',
          provider: {
            '@id': 'https://eko.kemetizlab.com/kemetiz#organization',
          },
          description:
            'Calibrated PCA, PLS-DA, and multivariate regression across FTIR, Raman, and NIR spectra for food, protein, and biotech samples.',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://eko.kemetizlab.com/',
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'kemetiz',
              item: 'https://eko.kemetizlab.com/kemetiz',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'How does kemetiz extract data from clinical blood analysis PDFs?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'kemetiz parses tabular bloodwork reports and clinical dossiers into range-checked JSON and CSV records linked directly back to source PDF pages.',
              },
            },
            {
              '@type': 'Question',
              name: 'What scientific modalities are supported inside a kemetiz DataFile?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'A single DataFile unifies medical PDFs, SEM cell culture micrographs, folded protein and food bioactive profiles, chemometric spectra, and MRI/EEG neural signals.',
              },
            },
            {
              '@type': 'Question',
              name: 'Which chemometric models does kemetiz provide?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'kemetiz supports spectral preprocessing, baseline correction, peak deconvolution, PCA, PLS-DA, and multivariate regression calibration for FTIR, Raman, and NIR datasets.',
              },
            },
          ],
        },
      ],
    },
  });

  // Ensure light overscroll background on /eko without mutating app theme globally
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Header scroll & modal state
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<KemetizAuthMode>('register');
  const [infoModal, setInfoModal] = useState<'ekofile' | 'demo' | 'verify' | null>(null);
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

  // Demo booking modal state
  const [selectedSlot, setSelectedSlot] = useState('Thu · 10:00 AM');
  const [demoBooked, setDemoBooked] = useState(false);

  const openAuthModal = (mode: KemetizAuthMode) => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  useEffect(() => {
    const onScroll = () => {
      setIsHeaderScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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

  const currentPromptText = WORKFLOW_PROMPTS[activeWorkflow].prompt.slice(0, typedLength);

  const scrollToId = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleHeroVerifySubmit = (e: FormEvent) => {
    e.preventDefault();
    const raw = verifyUrlInput.trim();
    if (!raw) {
      setVerifyError('Paste a lab report PDF or study URL (e.g. https://lab.example/report.pdf).');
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
      {/* 1. FLOATING HEADER — TRANSPARENT AT TOP, FROSTED ON SCROLL   */}
      {/* ============================================================ */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          isHeaderScrolled
            ? 'border-b border-black/[0.08] bg-white/75 shadow-[0_8px_24px_rgba(12,12,18,0.06)] backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-[64px] max-w-[1380px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-12">
          {/* Brand zone: single wordmark with + over o */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="whitespace-nowrap shrink-0 text-[25px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF]"
            aria-label="kemetiz home"
          >
            <KemetizWordmark />
          </button>

          {/* Minimal center nav links */}
          <nav className="hidden items-center gap-7 text-[14px] font-medium text-[#16161A] md:flex">
            <button
              type="button"
              onClick={() => scrollToId('eko-services')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#635BFF]"
            >
              Services
            </button>

            <button
              type="button"
              onClick={() => scrollToId('eko-sem')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#635BFF]"
            >
              SEM Lab
            </button>

            <button
              type="button"
              onClick={() => scrollToId('kemetiz-about')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#635BFF]"
            >
              About
            </button>
          </nav>

          {/* Right action zone */}
          <div className="flex items-center gap-5 shrink-0">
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
          <KemetizHeroScanner
            heroImg={bioHeroWallImg}
            cellsPreviewImg={bioCellsProteinsImg}
            activeIdx={heroIdx}
            onSelectIdx={selectHeroItem}
            paused={heroPaused}
          />

          {/* Bottom Split Hero Content: Editorial Headline Left + Try It Free Input Right */}
          <div className="relative z-20 mx-auto max-w-[1380px] px-5 pb-12 pt-6 sm:px-8 lg:-mt-24 lg:px-12">
            <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-4">
                <h1 className="font-eko-serif text-[clamp(2.8rem,5.2vw,4.5rem)] font-normal leading-[1.03] tracking-[-0.025em] text-[#0B0B0D] [text-wrap:balance]">
                  Your biological
                  <br />
                  data,
                  <br />
                  put to work.
                </h1>
                <p className="max-w-lg text-[15px] leading-relaxed text-[#3D3D47]">
                  From raw clinical blood analysis PDFs and scanning electron microscopy cell
                  cultures to protein structures, food matrices, and brain signal processing — kemetiz
                  unifies extraction, ingestion, and chemometric analysis in one reliable workflow.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1 text-[12.5px] font-medium text-[#52525E]">
                  <span>Bloodwork PDFs</span>
                  <span aria-hidden="true" className="text-[#B4B4C0]">·</span>
                  <span>SEM Cell Cultures</span>
                  <span aria-hidden="true" className="text-[#B4B4C0]">·</span>
                  <span>Chemometrics</span>
                  <span aria-hidden="true" className="text-[#B4B4C0]">·</span>
                  <span>MRI &amp; EEG Signals</span>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => openAuthModal('register')}
                    className="inline-flex items-center gap-2 rounded-[7px] bg-[#0B0B0D] px-6 py-3 text-[14px] font-semibold text-white shadow-[0_10px_28px_rgba(11,11,13,0.16)] transition-all hover:bg-[#5B52F0]"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div id="eko-hero-input" className="lg:col-span-5 lg:col-start-8">
                <div className="rounded-[10px] border border-black/[0.06] bg-white/92 p-5 shadow-[0_18px_48px_rgba(12,12,18,0.08)] backdrop-blur-md">
                  <p className="text-[14.5px] leading-relaxed text-[#2C2C33]">
                    <KemetizWordmark capitalized className="text-[14.5px]" /> collects, ingests, and
                    analyzes PDF medical reports, cellular and food profiles, and brain signals.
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
                        placeholder="Paste a lab PDF or dataset link"
                        aria-label="Paste a lab PDF or dataset link"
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
      {/* 3. DARK SECTION: "Start with the data on your bench."        */}
      {/* ============================================================ */}
      <section id="eko-workflows" className="bg-[#0A0A0D] px-5 py-24 text-white sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-[1320px]">
          <KemetizScrollReveal>
            <h2 className="font-eko-serif text-[clamp(2.4rem,4.6vw,4rem)] font-normal leading-[1.06] tracking-[-0.02em] text-white [text-wrap:balance]">
              Start with the data
              <br />
              on your bench.
            </h2>

            {/* Typewriter prompt line */}
            <div className="mt-5 min-h-[28px] text-[15px] text-[#A4A4B0] sm:text-[16px]">
              <span>{currentPromptText}</span>
              <span className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[2px] bg-[#635BFF] eko-caret" />
            </div>
          </KemetizScrollReveal>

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

            {/* Card 1: PDF Medical Analysis */}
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
                {/* Realistic tabular clinical blood analysis report ingestion card */}
                <div className="flex h-full flex-col justify-between bg-[#F8F8FA] p-4 text-[#0B0B0D]">
                  <div className="relative h-24 w-full overflow-hidden rounded-[6px] border border-black/[0.06] bg-[#EAEAEF]">
                    <img
                      src={bioBloodReportImg}
                      alt="Printed clinical blood analysis report beside blood smear microscope slides"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-[50%_18%]"
                    />
                  </div>

                  {/* Structured CBC & Biochemistry Blood Analysis Ledger */}
                  <div className="rounded-[6px] border border-black/[0.06] bg-white p-3">
                    <div className="flex items-center justify-between border-b border-black/[0.06] pb-1.5 text-[9.5px]">
                      <span className="font-semibold text-[#0B0B0D]">Blood Analysis Report</span>
                      <span className="font-mono text-[#6A6A76] tabular-nums">CBC · Chem</span>
                    </div>
                    <table className="mt-1.5 w-full text-left font-mono text-[9.5px] tabular-nums">
                      <thead>
                        <tr className="text-[8.5px] text-[#8A8A96]">
                          <th className="pb-1 font-medium">Parameter</th>
                          <th className="pb-1 font-medium">Result</th>
                          <th className="pb-1 text-right font-medium">Ref</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/[0.04]">
                        <tr>
                          <td className="py-1 text-[#4A4A55]">WBC</td>
                          <td className="py-1 font-bold text-[#0B0B0D]">6.4 ×10³/µL</td>
                          <td className="py-1 text-right text-[#7A7A86]">4.0–11.0</td>
                        </tr>
                        <tr>
                          <td className="py-1 text-[#4A4A55]">Hemoglobin</td>
                          <td className="py-1 font-bold text-[#0B0B0D]">14.2 g/dL</td>
                          <td className="py-1 text-right text-[#7A7A86]">13.5–17.5</td>
                        </tr>
                        <tr>
                          <td className="py-1 text-[#4A4A55]">Platelets</td>
                          <td className="py-1 font-bold text-[#0B0B0D]">248 ×10³/µL</td>
                          <td className="py-1 text-right text-[#7A7A86]">150–400</td>
                        </tr>
                        <tr>
                          <td className="py-1 text-[#4A4A55]">Glucose</td>
                          <td className="py-1 font-bold text-[#0B0B0D]">92 mg/dL</td>
                          <td className="py-1 text-right text-[#7A7A86]">70–99</td>
                        </tr>
                        <tr>
                          <td className="py-1 text-[#4A4A55]">HbA1c</td>
                          <td className="py-1 font-bold text-[#0B0B0D]">5.4 %</td>
                          <td className="py-1 text-right text-[#7A7A86]">&lt; 5.7 %</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Bottom verification strip */}
                  <div className="flex items-center justify-between border-t border-black/[0.06] pt-2 text-[9.5px]">
                    <span className="font-mono text-[#6A6A76]">blood_panel_1018.pdf</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <Check className="h-3 w-3" /> Verified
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

            {/* Card 2: Cells, Proteins & Food Profiles */}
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
                      src={bioCellsProteinsImg}
                      alt="Translucent cells, folded protein ribbon, and botanical food cross-section"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-left"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-2.5 text-white">
                      <p className="text-[9.5px] font-semibold leading-tight">Cell morphology</p>
                      <p className="font-mono text-[8.5px] text-white/80 tabular-nums">128 nuclei</p>
                    </div>
                  </div>
                  <div className="relative flex flex-col justify-between overflow-hidden rounded-[5px] bg-[#E8E6E1] p-2.5 text-[#0B0B0D]">
                    <p className="text-[9px] font-semibold leading-tight text-[#52525B]">
                      Protein fold
                    </p>
                    <img
                      src={bioCellsProteinsImg}
                      alt="Folded protein molecular ribbon detail"
                      referrerPolicy="no-referrer"
                      className="h-24 w-full rounded object-cover object-center"
                    />
                    <p className="font-mono text-[9.5px] font-semibold tabular-nums">98.4% match</p>
                  </div>
                  <div className="relative overflow-hidden rounded-[5px] bg-[#161922] p-2.5 text-white">
                    <p className="text-[9px] font-medium text-zinc-400">Food bioactives</p>
                    <img
                      src={bioCellsProteinsImg}
                      alt="Whole-food botanical cross-section sample"
                      referrerPolicy="no-referrer"
                      className="mt-2 h-24 w-full rounded object-cover object-right brightness-95"
                    />
                  </div>
                  <div className="relative overflow-hidden rounded-[5px] bg-[#EDEBE6] p-2.5 text-[#0B0B0D]">
                    <p className="text-[9px] font-semibold text-[#52525B]">Assay slides</p>
                    <div className="mt-2 flex h-24 items-center justify-center rounded border border-[#635BFF]/30 bg-white">
                      <img
                        src={bioFlatlayMolecularImg}
                        alt="Micro-centrifuge vials and botanical food nutrition sample"
                        referrerPolicy="no-referrer"
                        className="h-full w-full rounded object-cover object-right"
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

            {/* Card 3: Brain Imaging & Signal Processing */}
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
                    <span className="text-[11px] font-semibold">Signal processor</span>
                    <span className="font-mono text-[10px] text-[#7A7A86] tabular-nums">116 ROI</span>
                  </div>

                  <div className="my-3 flex-1 space-y-2.5">
                    <div className="ml-auto max-w-[85%] rounded-xl rounded-tr-sm bg-[#F2F2F5] px-3 py-2 text-[10.5px] font-medium text-[#0B0B0D]">
                      Which cortical bands spiked during recall?
                    </div>

                    {assistantStep >= 1 && (
                      <div className="max-w-[95%] space-y-2 eko-pop-in">
                        <p className="text-[10px] leading-relaxed text-[#45454E]">
                          Prefrontal and hippocampal tracts show elevated alpha coherence peaking at
                          10.2 Hz after bandpass filtering.
                        </p>

                        {assistantStep >= 2 && (
                          <div className="relative overflow-hidden rounded-lg border border-black/[0.08] bg-[#0B0B0D] eko-pop-in">
                            <img
                              src={bioBrainScanImg}
                              alt="Translucent white human brain MRI cross-section with indigo neural tractography pathways"
                              referrerPolicy="no-referrer"
                              className="h-32 w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                            <div className="absolute right-2 top-2 inline-flex items-center gap-1 rounded bg-[#5B52F0] px-2 py-0.5 font-mono text-[9px] font-semibold text-white">
                              <Sparkles className="h-2.5 w-2.5" />
                              MRI + EEG
                            </div>
                            <div className="absolute inset-x-2.5 bottom-2 flex items-center justify-between text-white">
                              <span className="font-mono text-[10px] font-medium tabular-nums">
                                α-band · 10.2 Hz peak
                              </span>
                              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[#0B0B0D]">
                                <Play className="h-3 w-3 fill-current" />
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between rounded-[6px] border border-black/[0.1] bg-[#F8F8FA] px-3 py-1.5 text-[10px] text-[#7A7A86]">
                    <span>Query processed scan</span>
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
      {/* 3B. SEM OBSERVATION & CELL CULTURE SCAN SIMULATION           */}
      {/* ============================================================ */}
      <section id="eko-sem" className="border-t border-white/[0.06] bg-[#07080B] px-5 py-24 text-white sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-[1320px]">
          <KemetizScrollReveal className="mb-10 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9A95FF]">
              Interactive microscopy simulation
            </p>
            <h2 className="mt-3 font-eko-serif text-[clamp(2.25rem,4.2vw,3.6rem)] font-normal leading-[1.06] tracking-[-0.02em] text-white [text-wrap:balance]">
              Observe cell cultures, then scan every contour.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#A4A4B0]">
              Step inside a simulated Scanning Electron Microscope (SEM) pass. Switch
              magnification, watch the electron beam sweep across adherent mammalian cells, and
              inspect extracted diameter, area, and viability records.
            </p>
          </KemetizScrollReveal>

          <KemetizSemSimulation semImage={bioSemCellsImg} />
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3C. PROVIDED SERVICES — FIXED PANEL + CENTERED SERVICE CARDS */}
      {/* ============================================================ */}
      <section
        id="eko-services"
        className="relative border-t border-black/[0.06] bg-[#F5F4F0] text-[#0B0B0D]"
      >
        {/* Subtle fixed atmospheric grid backdrop visible while scrolling */}
        <div
          aria-hidden="true"
          className="pointer-events-none sticky top-0 z-0 h-screen w-full -mb-[100vh] bg-[radial-gradient(circle_at_15%_25%,rgba(91,82,240,0.08),transparent_42%),radial-gradient(circle_at_85%_75%,rgba(11,11,13,0.05),transparent_40%),linear-gradient(to_right,rgba(11,11,13,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(11,11,13,0.035)_1px,transparent_1px)] bg-[size:100%_100%,100%_100%,48px_48px,48px_48px]"
        />

        <div className="relative z-10 mx-auto max-w-[1380px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            {/* Fixed / Sticky Left Panel */}
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <KemetizScrollReveal>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5B52F0]">
                  Provided services
                </p>
                <h2 className="mt-3 font-eko-serif text-[clamp(2.25rem,4vw,3.35rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#0B0B0D] [text-wrap:balance]">
                  Built for rigorous scientific data.
                </h2>
                <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-[#4A4A55]">
                  This panel stays anchored while you explore our three core pipelines — moving
                  from raw laboratory artifacts to validated analytical insight.
                </p>
                <button
                  type="button"
                  onClick={() => scrollToId('eko-contact')}
                  className="mt-7 inline-flex items-center gap-1.5 rounded-[6px] bg-[#0B0B0D] px-4 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#23232A]"
                >
                  <span>Discuss a pipeline</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </KemetizScrollReveal>
            </div>

            {/* Middle Column: 3 Core Service Cards */}
            <div className="lg:col-span-5 space-y-8">
              {[
                {
                  num: '01',
                  icon: FileSearch,
                  title: 'Biotech Data Extraction',
                  summary:
                    'Convert scanned clinical blood analysis PDFs, ELISA plates, pathology dossiers, HPLC sheets, and SEM micrographs into clean, audit-ready tables.',
                  bullets: [
                    'Tabular bloodwork OCR with unit & reference-range validation',
                    'Automated metadata capture for microscopy & assay images',
                    'Structured JSON / CSV exports linked to source pages',
                  ],
                },
                {
                  num: '02',
                  icon: Database,
                  title: 'Data Analysis and Processing',
                  summary:
                    'Clean, normalize, and analyze multi-modal datasets across cellular assays, nutrition composition records, and neural MRI/EEG time-series signals.',
                  bullets: [
                    'Artifact removal, bandpass filtering & peak detection',
                    'Cohort statistics, outlier flagging & reproducibility logs',
                    'Cross-modal record linking inside a unified DataFile',
                  ],
                },
                {
                  num: '03',
                  icon: FlaskConical,
                  title: 'Chemometric Data Processing and Analysis',
                  summary:
                    'Extract quantitative structure from complex spectral and chemical matrices using calibrated multivariate modeling across food, protein, and biotech samples.',
                  bullets: [
                    'PCA, PLS-DA & multivariate regression calibration',
                    'Spectral preprocessing for FTIR, Raman & NIR curves',
                    'Baseline correction, peak deconvolution & QC classification',
                  ],
                },
              ].map((service, idx) => {
                const Icon = service.icon;
                return (
                  <KemetizScrollReveal key={service.num} delayMs={idx * 90}>
                    <article className="relative overflow-hidden rounded-[12px] border border-black/[0.08] bg-white/95 p-7 shadow-[0_18px_48px_rgba(12,12,18,0.06)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-1">
                      <CornerReticle
                        colorClass="border-[#5B52F0]/45"
                        sizeClass="h-4 w-4"
                        strokeClass="border-[1.75px]"
                      />
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#5B52F0]">
                          SERVICE {service.num}
                        </span>
                        <Icon className="h-5 w-5 text-[#5B52F0]" />
                      </div>
                      <h3 className="mt-4 font-eko-serif text-[26px] leading-[1.15] text-[#0B0B0D]">
                        {service.title}
                      </h3>
                      <p className="mt-3 text-[14.5px] leading-relaxed text-[#4A4A55]">
                        {service.summary}
                      </p>
                      <ul className="mt-5 space-y-2 border-t border-black/[0.06] pt-4 text-[13px] text-[#2C2C33]">
                        {service.bullets.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2.5">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B52F0]" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  </KemetizScrollReveal>
                );
              })}
            </div>

            {/* Sticky Right Summary Rail (frames the service cards right in the middle) */}
            <aside className="hidden lg:col-span-3 lg:sticky lg:top-28 lg:block">
              <div className="border-t border-black/[0.12] pt-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A7A86]">
                  Pipeline stages
                </p>
                <ol className="mt-4 space-y-3 text-[13px] text-[#4A4A55]">
                  <li className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] font-semibold text-[#5B52F0]">01</span>
                    <span>Biotech data extraction</span>
                  </li>
                  <li className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] font-semibold text-[#5B52F0]">02</span>
                    <span>Analysis &amp; processing</span>
                  </li>
                  <li className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] font-semibold text-[#5B52F0]">03</span>
                    <span>Chemometric modeling</span>
                  </li>
                </ol>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. DARK SPLIT: "Models reading your data never linked it."   */}
      {/* ============================================================ */}
      <section id="eko-file" className="bg-[#0A0A0D] px-5 py-20 text-white sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <KemetizScrollReveal className="lg:col-span-5">
            <h2 className="font-eko-serif text-[clamp(2.35rem,4.2vw,3.75rem)] font-normal leading-[1.08] tracking-[-0.02em] text-white [text-wrap:balance]">
              Models reading your
              <br />
              data{' '}
              <span className="relative inline-block">
                <span>never linked it.</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-1 h-[3px] bg-[#635BFF] eko-draw-line"
                />
              </span>
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#C4C4CE]">
              The DataFile: every medical PDF, cell assay, protein model, food matrix, and brain
              scan ingested into one verified record.
            </p>
            <button
              type="button"
              onClick={() => setInfoModal('ekofile')}
              className="mt-7 inline-flex items-center gap-1.5 text-[14px] font-medium text-white transition-colors hover:text-[#9892FF]"
            >
              <span>About the DataFile</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </KemetizScrollReveal>

          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[10px] bg-[#ECEBE8]">
              <img
                src={bioFlatlayPipelineImg}
                alt="Isometric flat-lay of diagnostic reader, glass microscope slides, folded protein model, medical report folio, and brain scan card"
                referrerPolicy="no-referrer"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  flatlayIdx === 0 ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <img
                src={bioFlatlayMolecularImg}
                alt="Isometric flat-lay of neural EEG headband, centrifuge vials, botanical food nutrient samples, and archival index cards"
                referrerPolicy="no-referrer"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  flatlayIdx === 1 ? 'opacity-100' : 'opacity-0'
                }`}
              />

              {/* Signature floating two-color kemetiz badge */}
              <div className="absolute right-4 top-4 flex items-center justify-center rounded-[12px] border border-white/15 bg-[#0A0A0D]/95 px-4 py-3 shadow-[0_14px_30px_rgba(10,10,13,0.45)] backdrop-blur-md sm:right-6 sm:top-6 sm:px-5 sm:py-3.5">
                <KemetizWordmark
                  dark
                  className="text-[20px] sm:text-[23px]"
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
      {/* 6B. ABOUT KEMETIZ — FIXED LEFT PANEL + SCROLLING MIDDLE BODY */}
      {/* ============================================================ */}
      <section
        id="kemetiz-about"
        aria-labelledby="kemetiz-about-heading"
        className="relative border-b border-black/[0.06] bg-[#FFFFFF] text-[#0B0B0D]"
      >
        {/* Subtle fixed architectural hairline backdrop visible while scrolling */}
        <div
          aria-hidden="true"
          className="pointer-events-none sticky top-0 z-0 h-screen w-full -mb-[100vh] bg-[radial-gradient(circle_at_82%_20%,rgba(91,82,240,0.06),transparent_40%),linear-gradient(to_right,rgba(11,11,13,0.028)_1px,transparent_1px),linear-gradient(to_bottom,rgba(11,11,13,0.028)_1px,transparent_1px)] bg-[size:100%_100%,56px_56px,56px_56px]"
        />

        <div className="relative z-10 mx-auto max-w-[1380px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            {/* Fixed / Sticky Left Panel */}
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <KemetizScrollReveal>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5B52F0]">
                  About kemetiz
                </p>
                <h2
                  id="kemetiz-about-heading"
                  className="mt-3 font-eko-serif text-[clamp(2.25rem,4vw,3.35rem)] font-normal leading-[1.06] tracking-[-0.02em] text-[#0B0B0D] [text-wrap:balance]"
                >
                  Scientific truth deserves traceable pipelines.
                </h2>
                <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-[#4A4A55]">
                  Built for clinical diagnostics labs, biotech R&amp;D teams, and computational
                  researchers who need every extracted value tied directly back to its source
                  artifact.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openAuthModal('register')}
                    className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#0B0B0D] px-4 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#5B52F0]"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToId('eko-contact')}
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-black/[0.12] bg-white px-4 py-2.5 text-[13.5px] font-medium text-[#0B0B0D] transition-colors hover:border-[#5B52F0] hover:text-[#5B52F0]"
                  >
                    <span>Talk with our team</span>
                  </button>
                </div>
              </KemetizScrollReveal>
            </div>

            {/* Scrolling Middle Body Content */}
            <div className="lg:col-span-5 space-y-10">
              <KemetizScrollReveal>
                <div className="rounded-[12px] border border-black/[0.08] bg-[#FAF9F7] p-7 sm:p-8">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#5B52F0]">
                    Our Mission
                  </p>
                  <h3 className="mt-3 font-eko-serif text-[26px] leading-[1.2] text-[#0B0B0D]">
                    One verified layer from bench instrument to structured discovery.
                  </h3>
                  <p className="mt-4 text-[14.5px] leading-[1.7] text-[#45454E]">
                    Modern laboratories generate rich biological evidence across incompatible
                    formats: scanned bloodwork PDFs, scanning electron micrographs, protein fold
                    files, food composition spreadsheets, and raw neural recordings. Critical
                    relationships disappear when teams manually copy values between tools.
                  </p>
                  <p className="mt-4 text-[14.5px] leading-[1.7] text-[#45454E]">
                    <KemetizWordmark capitalized className="text-[14.5px]" /> removes that friction
                    by unifying automated extraction, quantitative microscopy, chemometric modeling,
                    and provenance tracking inside one reproducible record—the DataFile.
                  </p>
                </div>
              </KemetizScrollReveal>

              {/* Editorial Typographic Key Metrics */}
              <KemetizScrollReveal delayMs={60}>
                <div className="grid grid-cols-2 gap-6 border-y border-black/[0.08] py-8 sm:gap-8">
                  <div>
                    <p className="font-eko-serif text-[clamp(2rem,3vw,2.65rem)] leading-none text-[#0B0B0D] tabular-nums">
                      4
                    </p>
                    <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#6A6A76]">
                      Unified modalities
                    </p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[#52525E]">
                      PDF labs, SEM cells, chemometrics, and MRI/EEG signals.
                    </p>
                  </div>
                  <div>
                    <p className="font-eko-serif text-[clamp(2rem,3vw,2.65rem)] leading-none text-[#5B52F0] tabular-nums">
                      99.6%
                    </p>
                    <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#6A6A76]">
                      Extraction precision
                    </p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[#52525E]">
                      Unit-checked biomarker rows verified against reference ranges.
                    </p>
                  </div>
                  <div>
                    <p className="font-eko-serif text-[clamp(2rem,3vw,2.65rem)] leading-none text-[#0B0B0D] tabular-nums">
                      116
                    </p>
                    <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#6A6A76]">
                      Cortical ROIs mapped
                    </p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[#52525E]">
                      Region-level segmentation paired with filtered EEG bands.
                    </p>
                  </div>
                  <div>
                    <p className="font-eko-serif text-[clamp(2rem,3vw,2.65rem)] leading-none text-[#0B0B0D] tabular-nums">
                      100%
                    </p>
                    <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#6A6A76]">
                      Source traceability
                    </p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[#52525E]">
                      Every output links back to its original page, frame, or spectrum.
                    </p>
                  </div>
                </div>
              </KemetizScrollReveal>

              {/* 3 Core Principles / Pillars */}
              {[
                {
                  index: '01',
                  label: 'Verifiable Ingestion',
                  title: 'No silent approximations or unlinked tables.',
                  body: 'Whether parsing a multi-page CBC dossier or indexing an assay plate, every numeric entry retains its original bounding coordinate, unit label, and confidence score so reviewers can audit results in seconds.',
                },
                {
                  index: '02',
                  label: 'Quantitative Microscopy & Chemometrics',
                  title: 'Built for physics-aware modeling, not generic summaries.',
                  body: 'From SEM contour morphometry to baseline-corrected FTIR, Raman, and NIR spectra, kemetiz combines calibrated statistical methods (PCA, PLS-DA, multivariate regression) with clean visual inspection.',
                },
                {
                  index: '03',
                  label: 'Traceable Research Outputs',
                  title: 'Export cleanly to regulatory dossiers and downstream ML.',
                  body: 'Teams ship structured JSON and CSV datasets with complete processing lineage—eliminating manual spreadsheet rebuilds between discovery, validation, and clinical review.',
                },
              ].map((pillar, idx) => (
                <KemetizScrollReveal key={pillar.index} delayMs={idx * 70}>
                  <article className="relative overflow-hidden rounded-[12px] border border-black/[0.08] bg-white p-7 shadow-[0_14px_38px_rgba(12,12,18,0.04)] transition-colors hover:border-[#5B52F0]/40">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#5B52F0]">
                        PRINCIPLE {pillar.index}
                      </span>
                      <span className="text-[12px] font-medium text-[#6A6A76]">
                        {pillar.label}
                      </span>
                    </div>
                    <h3 className="mt-3.5 font-eko-serif text-[23px] leading-[1.2] text-[#0B0B0D]">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-[14px] leading-[1.7] text-[#4A4A55]">
                      {pillar.body}
                    </p>
                  </article>
                </KemetizScrollReveal>
              ))}
            </div>

            {/* Sticky Right Outline Rail (keeps content centered in the middle column) */}
            <aside className="hidden lg:col-span-3 lg:sticky lg:top-28 lg:block">
              <div className="border-t border-black/[0.12] pt-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A7A86]">
                  Who we serve
                </p>
                <ul className="mt-4 space-y-3 text-[13px] text-[#4A4A55]">
                  <li className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] font-semibold text-[#5B52F0]">01</span>
                    <span>Clinical diagnostics labs</span>
                  </li>
                  <li className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] font-semibold text-[#5B52F0]">02</span>
                    <span>Biotech &amp; cell culture R&amp;D</span>
                  </li>
                  <li className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] font-semibold text-[#5B52F0]">03</span>
                    <span>Food science &amp; spectroscopy</span>
                  </li>
                  <li className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] font-semibold text-[#5B52F0]">04</span>
                    <span>Computational neuroscience</span>
                  </li>
                </ul>
                <div className="mt-8 border-t border-black/[0.08] pt-5 text-[12.5px] leading-relaxed text-[#6A6A76]">
                  Part of the <span className="font-medium text-[#0B0B0D]">kemetizlab</span>{' '}
                  scientific engineering ecosystem.
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 7. CONTACT SPLIT FORM: "Rather talk it through?"             */}
      {/* ============================================================ */}
      <section id="eko-contact" className="bg-[#FAF9F7] px-5 py-24 sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <KemetizScrollReveal className="lg:col-span-5 lg:pt-8">
            <h2 className="font-eko-serif text-[clamp(2.4rem,4vw,3.4rem)] font-normal leading-[1.08] tracking-[-0.02em] text-[#0B0B0D]">
              Rather talk it through?
            </h2>
            <p className="mt-3 text-[15px] text-[#4E4E58]">
              Tell <KemetizWordmark capitalized className="text-[15px]" /> what data you collect, ingest,
              and analyze.
            </p>
            <button
              type="button"
              onClick={() => setInfoModal('demo')}
              className="mt-8 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0B0B0D] transition-colors hover:text-[#5B52F0]"
            >
              <span>Or book 30 minutes</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </KemetizScrollReveal>

          <div className="lg:col-span-7">
            <div className="rounded-[12px] border border-black/[0.08] bg-white p-6 shadow-[0_14px_40px_rgba(12,12,18,0.05)] sm:p-8">
              {formSubmitted ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                    <Check className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-eko-serif text-2xl text-[#0B0B0D]">Message received</h3>
                  <p className="mx-auto mt-2 max-w-md text-[14px] text-[#5B5B66]">
                    Thank you for contacting <KemetizWordmark capitalized className="text-[14px]" />. A
                    data engineering specialist will follow up within one business day.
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
                      <span>I agree to receive other communications from kemetiz.</span>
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
            The real signal,{' '}
            <span className="relative inline-block">
              <span>everywhere it runs.</span>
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
              <KemetizWordmark dark className="text-[24px]" />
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
                    PDF analysis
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
                    Cells &amp; proteins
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
                    Brain processing
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12.5px] font-semibold text-white">Company</h3>
              <ul className="mt-3.5 space-y-2 text-[12.5px] text-[#9A9AA6]">
                <li>
                  <button type="button" onClick={() => scrollToId('kemetiz-about')} className="hover:text-white">
                    About kemetiz
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setInfoModal('ekofile')} className="hover:text-white">
                    The DataFile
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
            <span>© {new Date().getFullYear()} kemetiz. All rights reserved.</span>
            <Link to="/" className="transition-colors hover:text-zinc-300">
              Back to .eko+
            </Link>
          </div>
        </div>
      </footer>

      {/* ============================================================ */}
      {/* INTERACTIVE MODALS (Auth / EkoFile / Verify / Demo)          */}
      {/* ============================================================ */}
      <KemetizAuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        previewImage={bioSemCellsImg}
        onClose={() => setAuthModalOpen(false)}
      />

      {infoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 py-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setInfoModal(null);
              setDemoBooked(false);
            }
          }}
        >
          <div className="w-full max-w-md rounded-xl border border-black/[0.1] bg-white p-6 text-[#0B0B0D] shadow-2xl eko-pop-in">
            <div className="flex items-start justify-between gap-4">
              <div>
                <KemetizWordmark capitalized className="text-[20px]" />
                <h3 className="mt-1 font-eko-serif text-xl">
                  {infoModal === 'ekofile'
                    ? 'What is the DataFile?'
                    : infoModal === 'demo'
                      ? 'Book a 30-minute walkthrough'
                      : 'Source link queued'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInfoModal(null);
                  setDemoBooked(false);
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
                  Every DataFile gathers clinical PDF reports, cellular and protein assays, food
                  nutrition matrices, and processed brain imaging into a single validated record.
                </p>
                <ul className="space-y-1.5 border-t border-black/[0.06] pt-3 text-[13px]">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5B52F0]" /> Structured medical PDF biomarker extraction
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5B52F0]" /> Cells, protein fold &amp; food compound indexing
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#5B52F0]" /> Segmented MRI &amp; filtered EEG signal outputs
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
                  Sample ingestion preview ready: parse PDF biomarkers, biological matrix attributes,
                  and neural waveforms inside a live DataFile.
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
