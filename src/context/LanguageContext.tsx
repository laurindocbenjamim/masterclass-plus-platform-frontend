import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Check } from 'lucide-react';

export type AppLanguage = 'en' | 'pt' | 'es';

export interface LanguageOption {
  code: AppLanguage;
  nativeLabel: string;
  englishLabel: string;
  shortCode: string;
  locale: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'en',
    nativeLabel: 'English',
    englishLabel: 'English (US)',
    shortCode: 'EN',
    locale: 'en-US',
  },
  {
    code: 'pt',
    nativeLabel: 'Português',
    englishLabel: 'Portuguese',
    shortCode: 'PT',
    locale: 'pt-BR',
  },
  {
    code: 'es',
    nativeLabel: 'Español',
    englishLabel: 'Spanish',
    shortCode: 'ES',
    locale: 'es-ES',
  },
];

const TRANSLATIONS = {
  en: {
    // Nav & Profile
    explore: 'Explore',
    myLearning: 'My Learning',
    catalog: 'Catalog',
    allCourses: 'All Courses',
    searchPlaceholder: 'What do you want to learn?',
    careerGoalPrefix: 'Career goal:',
    home: 'Home',
    myPurchases: 'My Purchases',
    settings: 'Settings',
    updates: 'Updates',
    changeLanguage: 'Change Language',
    helpCenter: 'Help Center',
    logOut: 'Log Out',
    getPlusTitle: 'Get +masterclass',
    getPlusBadge: 'PLUS',
    getPlusSubtitle: 'Access 10,000+ lessons',
    chooseLanguage: 'Choose Language',
    chooseLanguageDesc: 'Select your preferred interface language for +masterclass.',
    languageUpdated: 'Language switched to English.',
    // Landing
    heroTitle: 'Learn directly from the people shaping modern industry.',
    getStarted: 'Get Started',
    aboutUs: 'About Us',
    ourVision: 'Our Vision',
    contact: 'Contact',
    login: 'Login',
    register: 'Register',
    scrollToExplore: 'Scroll to explore',
    coursesTitle: 'Courses',
    allCategories: 'All Categories',
    syllabus: 'Syllabus',
    startNow: 'Start Now',
    topCourses: 'Top Courses',
    meetTeam: 'Meet Our Team',
    testimonials: 'Testimonials',
    aboutHeading: 'Built for operators who outgrew generic courses.',
    visionHeading: 'Closing the gap between the summit stage and Monday morning.',
    exploreCatalog: 'Explore full catalog',
    // Footer
    footerTagline: 'Summit-grade courses led by active engineers, designers, founders, and executive operators.',
    footerPlatform: 'Platform',
    footerResources: 'Resources',
    footerNewsletter: 'Newsletter',
    footerNewsletterDesc: 'Monthly briefings when new summit series and executive workshops go live.',
    footerEmailPlaceholder: 'Enter your email',
    footerSubscribed: 'Subscribed. Welcome to +masterclass briefings.',
    footerSearchCatalog: 'Search Catalog',
    footerContactUs: 'Contact Us',
    footerSitemap: 'Sitemap',
    footerEnterprise: 'Enterprise Inquiries',
    footerRights: 'All rights reserved.',
    // My Learning
    goodMorning: 'Good morning',
    goodAfternoon: 'Good afternoon',
    goodEvening: 'Good evening',
    goalSentence: 'Your career goal is to advance as a',
    editGoal: 'Edit goal',
    editCareerGoalTitle: 'Edit career goal',
    inProgress: 'In Progress',
    completed: 'Completed',
    skills: 'Skills',
    certificates: 'Certificates',
    getStartedBtn: 'Get started',
    resumeBtn: 'Resume',
    resultsPerPage: 'Results per page:',
    last4Weeks: 'Last 4 weeks',
    dailyGoalsCompleted: 'Daily goals completed',
    itemsCompleted: 'Items completed',
    minutesLearned: 'Minutes learned',
    recentCertificates: 'Recent Certificates',
    unlockWithPlus: 'Unlock with Plus',
    // Course Detail
    categories: 'Categories',
    promoBannerStart: 'Get ready to grow with +masterclass Plus for',
    promoBannerSave: 'Save now.',
    instructorsLabel: 'Instructors:',
    moreCount: 'more',
    enrollForFree: 'Enroll for free',
    startsPrefix: 'Starts',
    goToCoursePlayer: 'Go to course player',
    continueLearning: 'Continue learning',
    startTrial: 'Start your 7-day free trial',
    standaloneAccess: 'Standalone access:',
    alreadyEnrolled: 'already enrolled',
    includedWith: 'Included with',
    learnMore: 'Learn more',
    courseSeriesSuffix: 'course series',
    earnCredentialDesc: 'Earn a career credential that demonstrates your expertise',
    fromReviewsPrefix: 'from',
    reviewsOfProgram: 'reviews of courses in this program',
    levelSuffix: 'level',
    tabAbout: 'About',
    tabOutcomes: 'Outcomes',
    tabCourses: 'Courses',
    tabTestimonials: 'Testimonials',
    tabReviews: 'Reviews',
    whatYouWillLearn: "What you'll learn",
    skillsYouWillGain: "Skills you'll gain",
    toolsYouWillLearn: "Tools you'll learn",
    detailsToKnow: 'Details to know',
    shareableCert: 'Shareable certificate',
    addToLinkedIn: 'Add to your LinkedIn profile',
    taughtInEnglish: 'Taught in English',
    languagesAvailableSuffix: 'languages available',
    subtitlesAvailableIn: 'Subtitles available in:',
    showAll: 'Show all',
    showLess: 'Show less',
    trendingNow: 'Trending right now',
    flexibleSchedule: 'Flexible schedule',
    paceOwn: 'Learn at your own pace',
    recommendedExp: 'Recommended experience',
    // Courses Tab (Accordion + Sidebar + Featured Testimonial)
    courseWord: 'Course',
    hoursWord: 'hours',
    coursesCountWord: 'Courses',
    learnersWord: 'learners',
    courseDetails: 'Course details',
    openInPlayer: 'Open module in player',
    earnCareerCertTitle: 'Earn a career certificate',
    earnCareerCertDesc:
      'Add this credential to your LinkedIn profile, resume, or CV. Share it on social media and in your performance review.',
    buildTowardDegreeTitle: 'Build toward a degree',
    buildTowardDegreeDesc:
      'When you complete this Professional Series, you may be able to apply your learning toward eligible executive or graduate tracks with partner institutions.',
    viewEligibleDegrees: 'View eligible tracks',
    creditNote:
      'This series carries practitioner accreditation benchmarks. Final recognition policies are determined by each partner institution.',
    instructorsCardTitle: 'Instructors',
    viewAllInstructorsPrefix: 'View all',
    showFewerInstructors: 'Show fewer instructors',
    offeredBy: 'Offered by',
    whyChooseHeading: 'Why people choose +masterclass for their career',
    // Outcomes / Testimonials / Reviews tabs
    outcomesHeading: 'Build career-ready expertise',
    outcomesSubtextPrefix: 'Outcomes reported by +masterclass learners who completed',
    targetCareerPaths: 'Target career paths',
    testimonialsTabHeading: 'Why learners recommend +masterclass',
    reviewsWord: 'reviews',
    starsWord: 'stars',
    // Advisor Sidebar
    advisorNewTitle: 'New! +masterclass Guide just got more helpful',
    advisorNewBody: 'Course Guide can remember your learning goals and preferences to tailor recommendations for',
    advisorSoundsGreat: 'Sounds great!',
    advisorTurnOff: 'Turn it off',
    advisorSessionOn: 'Personalization enabled for this session.',
    advisorSessionOff: 'Personalization memory is turned off.',
    advisorPromptTitle: 'Is this right for me?',
    advisorPromptIntro: 'Not every program is built for landing a new job. I can show you what',
    advisorPromptOutro: "covers and where another track on +masterclass might fit better. What's your background?",
    advisorQuick1: 'Will this help me get hired?',
    advisorQuick2: 'What else should I be considering?',
    advisorQuick3: 'Do I have the background for this?',
    advisorCareerQuestion: 'Which best describes your current career target?',
    advisorTarget1: 'Looking for my first job in this field',
    advisorTarget2: 'Switching careers into this field',
    advisorTarget3: 'Already working in this field',
    advisorTarget4: 'Exploring options',
    advisorInputPlaceholder: 'Ask anything about this course',
    advisorChecking: 'Checking course syllabus...',
    advisorDisclaimer: 'Powered by the +masterclass static course database.',
    advisorBlockedWarning: 'Unsafe markup or script characters were blocked.',
    // Dashboard
    activeProfile: 'Active Profile',
    enrolled: 'Enrolled',
    currentTrack: 'Current track',
    yourCourses: 'Your Courses',
    browseMoreCourses: 'Browse more courses',
    courseModules: 'Course Modules',
    markComplete: 'Mark Complete',
    completedStatus: 'Completed',
    instructor: 'Instructor',
    includedAccess: 'Included access',
  },
  pt: {
    explore: 'Explorar',
    myLearning: 'Meu Aprendizado',
    catalog: 'Catálogo',
    allCourses: 'Todos os Cursos',
    searchPlaceholder: 'O que você quer aprender?',
    careerGoalPrefix: 'Objetivo:',
    home: 'Início',
    myPurchases: 'Minhas Compras',
    settings: 'Configurações',
    updates: 'Atualizações',
    changeLanguage: 'Mudar Idioma',
    helpCenter: 'Central de Ajuda',
    logOut: 'Sair',
    getPlusTitle: 'Assine +masterclass',
    getPlusBadge: 'PLUS',
    getPlusSubtitle: 'Acesse mais de 10.000 aulas',
    chooseLanguage: 'Escolher Idioma',
    chooseLanguageDesc: 'Selecione o idioma preferido para a interface do +masterclass.',
    languageUpdated: 'Idioma alterado para Português.',
    heroTitle: 'Aprenda diretamente com quem está moldando a indústria moderna.',
    getStarted: 'Começar Agora',
    aboutUs: 'Sobre Nós',
    ourVision: 'Nossa Visão',
    contact: 'Contato',
    login: 'Entrar',
    register: 'Cadastrar',
    scrollToExplore: 'Role para explorar',
    coursesTitle: 'Cursos',
    allCategories: 'Todas as Categorias',
    syllabus: 'Ementa',
    startNow: 'Iniciar Agora',
    topCourses: 'Principais Cursos',
    meetTeam: 'Conheça Nossa Equipe',
    testimonials: 'Depoimentos',
    aboutHeading: 'Feito para profissionais que superaram cursos genéricos.',
    visionHeading: 'Fechando a lacuna entre o palco do evento e a segunda-feira.',
    exploreCatalog: 'Explorar catálogo completo',
    footerTagline: 'Cursos de alto nível conduzidos por engenheiros, designers, fundadores e executivos em atuação.',
    footerPlatform: 'Plataforma',
    footerResources: 'Recursos',
    footerNewsletter: 'Boletim',
    footerNewsletterDesc: 'Resumos mensais quando novas séries e workshops executivos são lançados.',
    footerEmailPlaceholder: 'Digite seu e-mail',
    footerSubscribed: 'Inscrito. Bem-vindo ao boletim +masterclass.',
    footerSearchCatalog: 'Buscar Catálogo',
    footerContactUs: 'Fale Conosco',
    footerSitemap: 'Mapa do Site',
    footerEnterprise: 'Para Empresas',
    footerRights: 'Todos os direitos reservados.',
    goodMorning: 'Bom dia',
    goodAfternoon: 'Boa tarde',
    goodEvening: 'Boa noite',
    goalSentence: 'Seu objetivo profissional é avançar como',
    editGoal: 'Editar meta',
    editCareerGoalTitle: 'Editar objetivo profissional',
    inProgress: 'Em Andamento',
    completed: 'Concluídos',
    skills: 'Habilidades',
    certificates: 'Certificados',
    getStartedBtn: 'Começar',
    resumeBtn: 'Retomar',
    resultsPerPage: 'Resultados por página:',
    last4Weeks: 'Últimas 4 semanas',
    dailyGoalsCompleted: 'Metas diárias concluídas',
    itemsCompleted: 'Itens concluídos',
    minutesLearned: 'Minutos estudados',
    recentCertificates: 'Certificados Recentes',
    unlockWithPlus: 'Desbloquear com Plus',
    categories: 'Categorias',
    promoBannerStart: 'Prepare-se para crescer com +masterclass Plus por',
    promoBannerSave: 'Economize agora.',
    instructorsLabel: 'Instrutores:',
    moreCount: 'mais',
    enrollForFree: 'Inscrever-se grátis',
    startsPrefix: 'Começa em',
    goToCoursePlayer: 'Ir para o player',
    continueLearning: 'Continuar estudando',
    startTrial: 'Comece seu teste grátis de 7 dias',
    standaloneAccess: 'Acesso avulso:',
    alreadyEnrolled: 'já inscritos',
    includedWith: 'Incluído no',
    learnMore: 'Saiba mais',
    courseSeriesSuffix: 'cursos na série',
    earnCredentialDesc: 'Conquiste uma credencial profissional que comprova sua experiência',
    fromReviewsPrefix: 'de',
    reviewsOfProgram: 'avaliações de cursos neste programa',
    levelSuffix: 'nível',
    tabAbout: 'Sobre',
    tabOutcomes: 'Resultados',
    tabCourses: 'Cursos',
    tabTestimonials: 'Depoimentos',
    tabReviews: 'Avaliações',
    whatYouWillLearn: 'O que você vai aprender',
    skillsYouWillGain: 'Habilidades adquiridas',
    toolsYouWillLearn: 'Ferramentas que você vai aprender',
    detailsToKnow: 'Detalhes importantes',
    shareableCert: 'Certificado compartilhável',
    addToLinkedIn: 'Adicione ao seu perfil do LinkedIn',
    taughtInEnglish: 'Ministrado em inglês',
    languagesAvailableSuffix: 'idiomas disponíveis',
    subtitlesAvailableIn: 'Legendas disponíveis em:',
    showAll: 'Mostrar tudo',
    showLess: 'Mostrar menos',
    trendingNow: 'Em alta agora',
    flexibleSchedule: 'Horário flexível',
    paceOwn: 'Aprenda no seu próprio ritmo',
    recommendedExp: 'Experiência recomendada',
    courseWord: 'Curso',
    hoursWord: 'horas',
    coursesCountWord: 'Cursos',
    learnersWord: 'alunos',
    courseDetails: 'Detalhes do curso',
    openInPlayer: 'Abrir módulo no player',
    earnCareerCertTitle: 'Conquiste um certificado de carreira',
    earnCareerCertDesc:
      'Adicione esta credencial ao seu perfil do LinkedIn, currículo ou CV. Compartilhe nas redes sociais e em avaliações de desempenho.',
    buildTowardDegreeTitle: 'Avance rumo a uma especialização',
    buildTowardDegreeDesc:
      'Ao concluir esta Série Profissional, você poderá aproveitar seu aprendizado em programas executivos ou de pós-graduação parceiros.',
    viewEligibleDegrees: 'Ver trilhas elegíveis',
    creditNote:
      'Esta série segue referências práticas de acreditação. A aceitação final depende de cada instituição parceira.',
    instructorsCardTitle: 'Instrutores',
    viewAllInstructorsPrefix: 'Ver todos os',
    showFewerInstructors: 'Mostrar menos instrutores',
    offeredBy: 'Oferecido por',
    whyChooseHeading: 'Por que profissionais escolhem o +masterclass',
    outcomesHeading: 'Desenvolva domínio pronto para o mercado',
    outcomesSubtextPrefix: 'Resultados relatados por alunos do +masterclass que concluíram',
    targetCareerPaths: 'Carreiras alvo',
    testimonialsTabHeading: 'Por que os alunos recomendam o +masterclass',
    reviewsWord: 'avaliações',
    starsWord: 'estrelas',
    advisorNewTitle: 'Novo! O Guia +masterclass ficou ainda mais útil',
    advisorNewBody: 'O Guia de Cursos pode lembrar suas metas e preferências para personalizar recomendações em',
    advisorSoundsGreat: 'Ótimo!',
    advisorTurnOff: 'Desativar',
    advisorSessionOn: 'Personalização ativada para esta sessão.',
    advisorSessionOff: 'Memória de personalização desativada.',
    advisorPromptTitle: 'Este curso é ideal para mim?',
    advisorPromptIntro: 'Nem todo programa serve para mudar de emprego. Posso mostrar o que',
    advisorPromptOutro: 'cobre e onde outra trilha do +masterclass pode se encaixar melhor. Qual é sua experiência?',
    advisorQuick1: 'Isso vai me ajudar a conseguir emprego?',
    advisorQuick2: 'Que outras opções devo considerar?',
    advisorQuick3: 'Tenho base suficiente para este curso?',
    advisorCareerQuestion: 'O que melhor descreve seu objetivo atual?',
    advisorTarget1: 'Buscando meu primeiro emprego na área',
    advisorTarget2: 'Migrando de carreira para esta área',
    advisorTarget3: 'Já atuo nesta área',
    advisorTarget4: 'Explorando opções',
    advisorInputPlaceholder: 'Pergunte algo sobre este curso',
    advisorChecking: 'Consultando a ementa do curso...',
    advisorDisclaimer: 'Baseado no banco de dados estático do +masterclass.',
    advisorBlockedWarning: 'Caracteres ou marcações inseguras foram bloqueados.',
    activeProfile: 'Perfil Ativo',
    enrolled: 'Inscritos',
    currentTrack: 'Trilha atual',
    yourCourses: 'Seus Cursos',
    browseMoreCourses: 'Ver mais cursos',
    courseModules: 'Módulos do Curso',
    markComplete: 'Marcar como Concluído',
    completedStatus: 'Concluído',
    instructor: 'Instrutor',
    includedAccess: 'Acesso incluído',
  },
  es: {
    explore: 'Explorar',
    myLearning: 'Mi Aprendizaje',
    catalog: 'Catálogo',
    allCourses: 'Todos los Cursos',
    searchPlaceholder: '¿Qué quieres aprender?',
    careerGoalPrefix: 'Objetivo:',
    home: 'Inicio',
    myPurchases: 'Mis Compras',
    settings: 'Configuración',
    updates: 'Actualizaciones',
    changeLanguage: 'Cambiar Idioma',
    helpCenter: 'Centro de Ayuda',
    logOut: 'Cerrar Sesión',
    getPlusTitle: 'Obtén +masterclass',
    getPlusBadge: 'PLUS',
    getPlusSubtitle: 'Accede a más de 10.000 clases',
    chooseLanguage: 'Elegir Idioma',
    chooseLanguageDesc: 'Selecciona tu idioma preferido para la interfaz de +masterclass.',
    languageUpdated: 'Idioma cambiado a Español.',
    heroTitle: 'Aprende directamente de quienes dan forma a la industria moderna.',
    getStarted: 'Comenzar',
    aboutUs: 'Sobre Nosotros',
    ourVision: 'Nuestra Visión',
    contact: 'Contacto',
    login: 'Iniciar sesión',
    register: 'Registrarse',
    scrollToExplore: 'Desplaza para explorar',
    coursesTitle: 'Cursos',
    allCategories: 'Todas las Categorías',
    syllabus: 'Temario',
    startNow: 'Empezar Ahora',
    topCourses: 'Cursos Destacados',
    meetTeam: 'Nuestro Equipo',
    testimonials: 'Testimonios',
    aboutHeading: 'Creado para profesionales que superaron los cursos genéricos.',
    visionHeading: 'Cerrando la brecha entre el escenario y la práctica diaria.',
    exploreCatalog: 'Explorar catálogo completo',
    footerTagline: 'Cursos de nivel cumbre impartidos por ingenieros, diseñadores, fundadores y ejecutivos activos.',
    footerPlatform: 'Plataforma',
    footerResources: 'Recursos',
    footerNewsletter: 'Boletín',
    footerNewsletterDesc: 'Resúmenes mensuales cuando se lanzan nuevas series y talleres ejecutivos.',
    footerEmailPlaceholder: 'Ingresa tu correo',
    footerSubscribed: 'Suscrito. Bienvenido al boletín de +masterclass.',
    footerSearchCatalog: 'Buscar Catálogo',
    footerContactUs: 'Contáctanos',
    footerSitemap: 'Mapa del Sitio',
    footerEnterprise: 'Consultas Corporativas',
    footerRights: 'Todos los derechos reservados.',
    goodMorning: 'Buenos días',
    goodAfternoon: 'Buenas tardes',
    goodEvening: 'Buenas noches',
    goalSentence: 'Tu objetivo profesional es avanzar como',
    editGoal: 'Editar meta',
    editCareerGoalTitle: 'Editar objetivo profesional',
    inProgress: 'En Curso',
    completed: 'Completados',
    skills: 'Habilidades',
    certificates: 'Certificados',
    getStartedBtn: 'Comenzar',
    resumeBtn: 'Reanudar',
    resultsPerPage: 'Resultados por página:',
    last4Weeks: 'Últimas 4 semanas',
    dailyGoalsCompleted: 'Metas diarias completadas',
    itemsCompleted: 'Elementos completados',
    minutesLearned: 'Minutos aprendidos',
    recentCertificates: 'Certificados Recientes',
    unlockWithPlus: 'Desbloquear con Plus',
    categories: 'Categorías',
    promoBannerStart: 'Prepárate para crecer con +masterclass Plus por',
    promoBannerSave: 'Ahorra ahora.',
    instructorsLabel: 'Instructores:',
    moreCount: 'más',
    enrollForFree: 'Inscríbete gratis',
    startsPrefix: 'Inicia el',
    goToCoursePlayer: 'Ir al reproductor',
    continueLearning: 'Seguir aprendiendo',
    startTrial: 'Comienza tu prueba gratis de 7 días',
    standaloneAccess: 'Acceso individual:',
    alreadyEnrolled: 'ya inscritos',
    includedWith: 'Incluido con',
    learnMore: 'Más información',
    courseSeriesSuffix: 'cursos en la serie',
    earnCredentialDesc: 'Obtén una credencial profesional que demuestra tu dominio',
    fromReviewsPrefix: 'de',
    reviewsOfProgram: 'reseñas de cursos en este programa',
    levelSuffix: 'nivel',
    tabAbout: 'Acerca de',
    tabOutcomes: 'Resultados',
    tabCourses: 'Cursos',
    tabTestimonials: 'Testimonios',
    tabReviews: 'Reseñas',
    whatYouWillLearn: 'Lo que aprenderás',
    skillsYouWillGain: 'Habilidades que obtendrás',
    toolsYouWillLearn: 'Herramientas que aprenderás',
    detailsToKnow: 'Detalles importantes',
    shareableCert: 'Certificado compartible',
    addToLinkedIn: 'Añádelo a tu perfil de LinkedIn',
    taughtInEnglish: 'Impartido en inglés',
    languagesAvailableSuffix: 'idiomas disponibles',
    subtitlesAvailableIn: 'Subtítulos disponibles en:',
    showAll: 'Mostrar todo',
    showLess: 'Mostrar menos',
    trendingNow: 'Tendencia ahora',
    flexibleSchedule: 'Horario flexible',
    paceOwn: 'Aprende a tu propio ritmo',
    recommendedExp: 'Experiencia recomendada',
    courseWord: 'Curso',
    hoursWord: 'horas',
    coursesCountWord: 'Cursos',
    learnersWord: 'alumnos',
    courseDetails: 'Detalles del curso',
    openInPlayer: 'Abrir módulo en el reproductor',
    earnCareerCertTitle: 'Obtén un certificado profesional',
    earnCareerCertDesc:
      'Añade esta credencial a tu perfil de LinkedIn, currículum o CV. Compártela en redes sociales y en tus evaluaciones.',
    buildTowardDegreeTitle: 'Avanza hacia una especialización',
    buildTowardDegreeDesc:
      'Al completar esta Serie Profesional, podrás aplicar tu aprendizaje a programas ejecutivos o de posgrado en instituciones asociadas.',
    viewEligibleDegrees: 'Ver rutas elegibles',
    creditNote:
      'Esta serie cumple referencias prácticas de acreditación. La validación final depende de cada institución asociada.',
    instructorsCardTitle: 'Instructores',
    viewAllInstructorsPrefix: 'Ver los',
    showFewerInstructors: 'Mostrar menos instructores',
    offeredBy: 'Ofrecido por',
    whyChooseHeading: 'Por qué eligen +masterclass para su carrera',
    outcomesHeading: 'Desarrolla experiencia lista para el mercado',
    outcomesSubtextPrefix: 'Resultados reportados por alumnos de +masterclass que completaron',
    targetCareerPaths: 'Rutas profesionales objetivo',
    testimonialsTabHeading: 'Por qué los estudiantes recomiendan +masterclass',
    reviewsWord: 'reseñas',
    starsWord: 'estrellas',
    advisorNewTitle: '¡Nuevo! La Guía +masterclass es aún más útil',
    advisorNewBody: 'La Guía de Cursos recuerda tus objetivos y preferencias para personalizar recomendaciones en',
    advisorSoundsGreat: '¡Genial!',
    advisorTurnOff: 'Desactivar',
    advisorSessionOn: 'Personalización activada en esta sesión.',
    advisorSessionOff: 'Memoria de personalización desactivada.',
    advisorPromptTitle: '¿Es este curso adecuado para mí?',
    advisorPromptIntro: 'No todos los programas están pensados para buscar empleo. Puedo mostrarte qué cubre',
    advisorPromptOutro: 'y qué otra ruta en +masterclass podría encajar mejor. ¿Cuál es tu experiencia?',
    advisorQuick1: '¿Esto me ayudará a conseguir empleo?',
    advisorQuick2: '¿Qué otras opciones debería considerar?',
    advisorQuick3: '¿Tengo la base necesaria para este curso?',
    advisorCareerQuestion: '¿Qué describe mejor tu objetivo actual?',
    advisorTarget1: 'Buscando mi primer empleo en el área',
    advisorTarget2: 'Cambiando de carrera hacia esta área',
    advisorTarget3: 'Ya trabajo en esta área',
    advisorTarget4: 'Explorando opciones',
    advisorInputPlaceholder: 'Pregunta lo que quieras sobre este curso',
    advisorChecking: 'Consultando el temario del curso...',
    advisorDisclaimer: 'Basado en la base de datos estática de +masterclass.',
    advisorBlockedWarning: 'Se bloquearon caracteres o etiquetas inseguras.',
    activeProfile: 'Perfil Activo',
    enrolled: 'Inscritos',
    currentTrack: 'Curso actual',
    yourCourses: 'Tus Cursos',
    browseMoreCourses: 'Explorar más cursos',
    courseModules: 'Módulos del Curso',
    markComplete: 'Marcar Completado',
    completedStatus: 'Completado',
    instructor: 'Instructor',
    includedAccess: 'Acceso incluido',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

const CATEGORY_MAP: Record<string, Record<AppLanguage, string>> = {
  All: { en: 'All Categories', pt: 'Todas as Categorias', es: 'Todas las Categorías' },
  'Data & AI': { en: 'Data & AI', pt: 'Dados e IA', es: 'Datos e IA' },
  Business: { en: 'Business', pt: 'Negócios', es: 'Negocios' },
  Tech: { en: 'Tech', pt: 'Tecnologia', es: 'Tecnología' },
  Design: { en: 'Design', pt: 'Design', es: 'Diseño' },
  Leadership: { en: 'Leadership', pt: 'Liderança', es: 'Liderazgo' },
};

const LEVEL_MAP: Record<string, Record<AppLanguage, string>> = {
  Foundation: { en: 'Foundation', pt: 'Fundamentos', es: 'Fundamentos' },
  Intermediate: { en: 'Intermediate', pt: 'Intermediário', es: 'Intermedio' },
  Executive: { en: 'Executive', pt: 'Executivo', es: 'Ejecutivo' },
  Advanced: { en: 'Advanced', pt: 'Avançado', es: 'Avanzado' },
};

const CRUMB_MAP: Record<string, Record<AppLanguage, string>> = {
  'Information Technology': {
    en: 'Information Technology',
    pt: 'Tecnologia da Informação',
    es: 'Tecnología de la Información',
  },
  'Data & AI Engineering': {
    en: 'Data & AI Engineering',
    pt: 'Engenharia de Dados e IA',
    es: 'Ingeniería de Datos e IA',
  },
  'Business & Strategy': {
    en: 'Business & Strategy',
    pt: 'Negócios e Estratégia',
    es: 'Negocios y Estrategia',
  },
  'Corporate Finance & Growth': {
    en: 'Corporate Finance & Growth',
    pt: 'Finanças Corporativas e Crescimento',
    es: 'Finanzas Corporativas y Crecimiento',
  },
  'Computer Science': {
    en: 'Computer Science',
    pt: 'Ciência da Computação',
    es: 'Ciencias de la Computación',
  },
  'Systems & Web Engineering': {
    en: 'Systems & Web Engineering',
    pt: 'Engenharia de Sistemas e Web',
    es: 'Ingeniería de Sistemas y Web',
  },
  'Design & Creative': {
    en: 'Design & Creative',
    pt: 'Design e Criatividade',
    es: 'Diseño y Creatividad',
  },
  'Product & Brand Systems': {
    en: 'Product & Brand Systems',
    pt: 'Sistemas de Produto e Marca',
    es: 'Sistemas de Producto y Marca',
  },
  'Leadership & Management': {
    en: 'Leadership & Management',
    pt: 'Liderança e Gestão',
    es: 'Liderazgo y Gestión',
  },
  'Executive Operations': {
    en: 'Executive Operations',
    pt: 'Operações Executivas',
    es: 'Operaciones Ejecutivas',
  },
};

interface LanguageContextValue {
  language: AppLanguage;
  locale: string;
  shortCode: string;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: TranslationKey) => string;
  translateCategory: (cat: string) => string;
  translateLevel: (level: string) => string;
  translateBreadcrumb: (crumb: string) => string;
  isLanguageModalOpen: boolean;
  openLanguageModal: () => void;
  closeLanguageModal: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>('en');
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const setLanguage = useCallback((lang: AppLanguage) => {
    if (lang === 'en' || lang === 'pt' || lang === 'es') {
      setLanguageState(lang);
      setToastMessage(TRANSLATIONS[lang].languageUpdated);
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => TRANSLATIONS[language][key] ?? TRANSLATIONS.en[key],
    [language]
  );

  const translateCategory = useCallback(
    (cat: string): string => CATEGORY_MAP[cat]?.[language] ?? cat,
    [language]
  );

  const translateLevel = useCallback(
    (level: string): string => LEVEL_MAP[level]?.[language] ?? level,
    [language]
  );

  const translateBreadcrumb = useCallback(
    (crumb: string): string => CRUMB_MAP[crumb]?.[language] ?? crumb,
    [language]
  );

  const openLanguageModal = useCallback(() => setIsLanguageModalOpen(true), []);
  const closeLanguageModal = useCallback(() => setIsLanguageModalOpen(false), []);

  const activeOption = useMemo(
    () => LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0],
    [language]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      locale: activeOption.locale,
      shortCode: activeOption.shortCode,
      setLanguage,
      t,
      translateCategory,
      translateLevel,
      translateBreadcrumb,
      isLanguageModalOpen,
      openLanguageModal,
      closeLanguageModal,
    }),
    [
      language,
      activeOption,
      setLanguage,
      t,
      translateCategory,
      translateLevel,
      translateBreadcrumb,
      isLanguageModalOpen,
      openLanguageModal,
      closeLanguageModal,
    ]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full border border-amber-400/35 bg-[#141418]/95 px-5 py-2.5 text-xs font-medium text-white shadow-2xl shadow-black/60 backdrop-blur-md"
        >
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[#09090B]">
            <Check className="h-3 w-3" />
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
