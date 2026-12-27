describe('Landing services, mentoring, and bootcamps', () => {
  it('shows the rotating welcome headlines and the new services section', () => {
    cy.intercept('GET', '**/api/courses?*').as('courses');
    cy.intercept('GET', '**/api/site-content').as('siteContent');
    cy.visit('/');
    cy.wait('@siteContent', { timeout: 20000 });
    cy.wait('@courses', { timeout: 20000 });

    cy.contains('Go beyond self-paced learning with real momentum.').should('be.visible');
    cy.contains('Matched 1-on-1 pairing').should('be.visible');

    cy.get('[role="tab"][aria-label="Live Bootcamps"]').click();
    cy.contains('Ship production-grade work inside intensive live bootcamps.').should(
      'be.visible'
    );

    cy.get('#services a[href="/mentoring"]')
      .should('contain', 'Know more')
      .and('be.visible');
    cy.get('#services a[href="/bootcamp"]')
      .should('contain', 'Know more')
      .and('be.visible');
  });

  it('gates the mentoring request action behind the real social OAuth gate', () => {
    cy.clearCookies();
    cy.intercept('GET', '**/api/site-content').as('siteContent');
    cy.visit('/');
    cy.wait('@siteContent', { timeout: 20000 });

    cy.get('#services').contains('button', 'Request').click();
    cy.get('[data-testid="oauth-gate-google"]', { timeout: 5000 })
      .should('be.visible')
      .and('contain', 'Continue with Google');
    cy.get('[data-testid="oauth-gate-microsoft"]')
      .should('be.visible')
      .and('contain', 'Continue with Microsoft');
    cy.contains('Redirect after login:').should('be.visible');
    cy.contains('/mentoring/request?format=1on1').should('be.visible');
  });

  it('lets guests browse mentoring and bootcamp catalogs without signing in', () => {
    cy.clearCookies();
    cy.visit('/mentoring');
    cy.contains('Practitioner mentoring built around real execution.', {
      timeout: 20000,
    }).should('be.visible');
    cy.contains('Dr. Elena Rostova').should('be.visible');
    cy.contains('4-Week Focus Sprint').should('be.visible');

    cy.visit('/bootcamp');
    cy.contains('Intensive live bootcamps built around shipped capstones.', {
      timeout: 20000,
    }).should('be.visible');
    cy.contains('Production AI Systems Bootcamp').should('be.visible');
  });

  it('pre-fills the request form from the backend session and keeps query selections', () => {
    const email = `landing-services-${Date.now()}@example.com`;
    cy.request({
      method: 'POST',
      url: '/api/v1/auth/register',
      body: {
        name: 'Services Learner',
        email,
        password: 'Str0ngPass!23',
        provider: 'email',
      },
    });

    cy.visit(
      '/mentoring/request?format=bootcamp&track=AI%20%26%20Data&cohort=production-ai-sprint'
    );
    cy.contains('Complete your request', { timeout: 20000 }).should('be.visible');
    cy.contains('Signed in via email').should('be.visible');
    cy.get('#req-cohort').should('have.value', 'production-ai-sprint');
    cy.get('aside h2').should('contain', 'Production AI Systems Bootcamp').and('be.visible');
    cy.get('input[readonly]').first().should('have.value', 'Services Learner');
    cy.get('input[type="email"][readonly]').should('have.value', email);
  });
});
