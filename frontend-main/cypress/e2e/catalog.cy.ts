describe('Dynamic backend-backed course catalog', () => {
  beforeEach(() => {
    cy.request({
      method: 'POST',
      url: '/api/v1/auth/login',
      body: { email: 'cypress-catalog@example.com', name: 'Cypress Catalog', provider: 'email' },
    });
    cy.intercept('GET', '**/api/courses?*').as('courses');
    cy.intercept('GET', '**/api/site-content').as('siteContent');
  });

  it('loads courses from the backend on the home page', () => {
    cy.visit('/');
    cy.wait('@courses', { timeout: 20000 })
      .its('response.statusCode')
      .should('eq', 200);
    cy.get('[data-testid="course-card-masterclass-data-engineering"]', {
      timeout: 20000,
    }).should('be.visible');
    cy.get('[data-testid="course-card-masterclass-data-engineering"]').should(
      'contain',
      'Data Engineering Professional Certificate'
    );
    cy.get('[data-testid="course-card-enterprise-ai-architecture"]').should('exist');
  });

  it('searches and applies advanced filters through backend query params', () => {
    cy.visit('/');
    cy.wait('@courses', { timeout: 20000 });
    cy.get('[data-testid="open-search-button"]').click();
    cy.get('[data-testid="search-modal"]').should('be.visible');

    cy.get('[data-testid="search-input"]').type('enterprise');
    cy.wait('@courses', { timeout: 20000 })
      .its('request.url')
      .should('include', 'q=enterprise');
    cy.get('[data-testid="search-result-enterprise-ai-architecture"]', {
      timeout: 20000,
    }).should('be.visible');

    cy.get('[data-testid="search-advanced-toggle"]').click();
    cy.get('[data-testid="search-advanced-panel"]').should('be.visible');
    cy.get('[data-testid="search-level-filter"]').select('Executive');
    cy.wait('@courses', { timeout: 20000 })
      .its('request.url')
      .should('include', 'level=Executive');
    cy.get('[data-testid="search-result-enterprise-ai-architecture"]').should(
      'be.visible'
    );

    cy.get('[data-testid="search-level-filter"]').select('Foundation');
    cy.wait('@courses', { timeout: 20000 })
      .its('request.url')
      .should('include', 'level=Foundation');
    cy.get('[data-testid="search-result-enterprise-ai-architecture"]').should(
      'not.exist'
    );
    // The Data Engineering certificate is Foundation level and its syllabus
    // mentions "enterprise DB2 systems", so the backend token search matches it.
    cy.get('[data-testid="search-result-masterclass-data-engineering"]', {
      timeout: 20000,
    }).should('be.visible');
  });

  it('loads a course detail page dynamically from the backend', () => {
    cy.intercept('GET', '**/api/courses/enterprise-ai-architecture').as('detail');
    cy.visit('/courses/enterprise-ai-architecture');
    cy.wait('@detail', { timeout: 20000 })
      .its('response.statusCode')
      .should('eq', 200);
    cy.contains('Enterprise AI Systems & Production Architecture', {
      timeout: 20000,
    }).should('be.visible');
  });

  it('filters the catalog page by category using backend records', () => {
    cy.visit('/courses');
    cy.get('[data-testid="course-card-masterclass-data-engineering"]', {
      timeout: 20000,
    }).should('exist');
    cy.contains('button', 'Business').first().click();
    cy.get('[data-testid="course-card-business-plan-development-v1"]').should(
      'exist'
    );
    cy.get('[data-testid="course-card-masterclass-data-engineering"]').should(
      'not.exist'
    );
  });

  it('loads lesson slide content from the backend database', () => {
    cy.intercept(
      'GET',
      '**/api/courses/business-plan-development-v1/content'
    ).as('content');
    cy.visit('/dashboard/business-plan-development-v1/module/0/lesson/bpd-v1-l1');
    cy.wait('@content', { timeout: 20000 })
      .its('response.statusCode')
      .should('eq', 200);
    cy.contains('Foundations of Strategic Planning, Feasibility & Execution', {
      timeout: 20000,
    }).should('exist');
  });

  it('renders the sitemap course list from backend data', () => {
    cy.intercept('GET', '**/api/courses?*').as('sitemapCourses');
    cy.visit('/sitemap');
    cy.wait('@sitemapCourses', { timeout: 20000 });
    cy.contains('Course Detail Pages (', { timeout: 20000 }).should('be.visible');
    cy.contains('ClassHarmony (CH+) Data Engineering Professional Certificate').should(
      'be.visible'
    );
  });

  it('loads per-lesson content from the backend lesson content API', () => {
    cy.intercept(
      'GET',
      '**/api/courses/mde-c12/lessons/mde-c12-m0-l3/content'
    ).as('lessonContent');
    cy.visit('/dashboard/mde-c12/module/0/lesson/mde-c12-m0-l3');
    cy.wait('@lessonContent', { timeout: 20000 }).then((interception) => {
      const body = interception.response?.body as {
        data?: { interactiveText?: { eyebrow?: string } };
      };
      expect(body?.data?.interactiveText?.eyebrow).to.eq('TROUBLESHOOTING');
    });
    cy.contains('TROUBLESHOOTING', { timeout: 20000 }).should('exist');
  });

  it('loads lab dataset and exercises from the backend lesson content API', () => {
    cy.intercept(
      'GET',
      '**/api/courses/mde-c12/lessons/mde-c12-m0-l10/content'
    ).as('labContent');
    cy.visit('/dashboard/mde-c12/module/0/lesson/mde-c12-m0-l10/lab');
    cy.wait('@labContent', { timeout: 20000 }).then((interception) => {
      const body = interception.response?.body as {
        data?: { labWorkspace?: { rows?: unknown[]; exercises?: unknown[] } };
      };
      expect(body?.data?.labWorkspace?.rows?.length).to.be.greaterThan(0);
      expect(body?.data?.labWorkspace?.exercises?.length).to.be.greaterThan(0);
    });
    cy.contains('Execute the following query to check the maximum price.', {
      timeout: 20000,
    }).should('exist');
  });

  it('loads the registered Bunny Stream video for the mde-c12 introduction lesson', () => {
    const playUrl =
      'https://player.mediadelivery.net/play/852882/8e67c181-305a-4a13-a2b6-14958020ee30';
    cy.intercept('GET', '**/api/courses/mde-c12/content').as('mdeContent');
    cy.visit('/dashboard/mde-c12/module/0/lesson/mde-c12-m0-l1');
    cy.wait('@mdeContent', { timeout: 20000 }).then((interception) => {
      const body = interception.response?.body as {
        data?: { videos?: Record<string, { video_id?: string; play_url?: string }> };
      };
      const video = body?.data?.videos?.['mde-c12-m0-l1'];
      expect(video?.video_id).to.eq('8e67c181-305a-4a13-a2b6-14958020ee30');
      expect(video?.play_url).to.eq(playUrl);
    });
    cy.get('iframe[data-testid="lesson-video-player"]', { timeout: 20000 })
      .should('be.visible')
      .and('have.attr', 'src', playUrl);
    cy.contains('Bunny Stream').should('not.exist');
    cy.contains('video_id:').should('not.exist');
    cy.request({ url: playUrl, failOnStatusCode: false })
      .its('status')
      .should('eq', 200);
    cy.get('[data-testid="lesson-video-complete"]', { timeout: 20000 }).should(
      'be.visible'
    );
  });
});
