describe('Innovative learning features UI', () => {
  beforeEach(() => {
    cy.request({
      method: 'POST',
      url: '/api/v1/auth/login',
      body: {
        email: 'cypress-innovative@example.com',
        name: 'Cypress Innovative',
        provider: 'email',
      },
    });
  });

  it('evaluates an assignment and shows rubric feedback in the split-screen tutor page', () => {
    cy.visit('/tutor/enterprise-ai-architecture');
    cy.contains('AI Tutor & Grading', { timeout: 20000 }).should('be.visible');
    cy.get('[data-testid="evaluation-content"]').type(
      'Introduction and structure are clear. The evidence includes concrete data and a real example conclusion.',
      { delay: 0 }
    );
    cy.get('[data-testid="evaluate-button"]').click();
    cy.get('[data-testid="evaluation-result"]', { timeout: 20000 }).should(
      'contain',
      'Score'
    );
    cy.get('[data-testid="evaluation-result"]').should('contain', 'Evidence');
  });

  it('runs the adaptive diagnostic and renders the syllabus timeline', () => {
    cy.visit('/adaptive/enterprise-ai-architecture');
    cy.contains('Adaptive Learning Path', { timeout: 20000 }).should('be.visible');
    cy.contains('button', 'Diagnostic', { timeout: 20000 }).click();
    cy.get('input[type="radio"]', { timeout: 20000 }).should('have.length.at.least', 2);
    cy.get('input[type="radio"]').then(($radios) => {
      const names = Array.from(new Set($radios.toArray().map((el) => el.getAttribute('name'))));
      for (const name of names) {
        if (!name) continue;
        cy.get(`input[type="radio"][name="${name}"]`).first().check({ force: true });
      }
    });
    cy.get('[data-testid="adaptive-submit-diagnostic"]').click();
    cy.get('[data-testid="adaptive-timeline"]', { timeout: 20000 }).should('exist');
    cy.get('[data-testid="adaptive-timeline"]').should('contain', 'Core');
  });

  it('saves study pod preferences through the backend', () => {
    cy.intercept('POST', '**/api/v1/pods/preferences').as('preferences');
    cy.visit('/pods');
    cy.contains('Study Pods', { timeout: 20000 }).should('be.visible');
    cy.get('[data-testid="pods-course-select"] option', { timeout: 20000 })
      .should('have.length.at.least', 1);
    cy.get('[data-testid="pods-save-preferences"]', { timeout: 20000 }).click();
    cy.wait('@preferences', { timeout: 20000 })
      .its('response.statusCode')
      .should('eq', 201);
    cy.contains('matching queue', { timeout: 20000 }).should('be.visible');
  });
});
