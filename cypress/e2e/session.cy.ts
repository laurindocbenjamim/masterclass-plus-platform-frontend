describe('Backend session persists across learning pages', () => {
  const email = `cypress-session-${Date.now()}@example.com`;

  beforeEach(() => {
    cy.request({
      method: 'POST',
      url: '/api/v1/auth/login',
      body: { email, name: 'Cypress Session', provider: 'email' },
    });
  });

  it('hydrates lesson progress from the backend without toggling it off', () => {
    cy.getCookie('mc_csrf_token').then((cookie) => {
      cy.request({
        method: 'POST',
        url: '/api/v1/progress/lessons/toggle',
        headers: { 'x-csrf-token': cookie?.value ?? '' },
        body: { course_id: 'mde-c12', lesson_index: 1 },
      });
    });
    cy.visit('/dashboard/mde-c12/module/0/lesson/mde-c12-m0-l2');
    cy.wait(2500);
    cy.request('/api/v1/progress/mde-c12')
      .its('body.completed_lessons')
      .should('include', 1);
  });

  it('does not replace the authenticated session with the demo user', () => {
    cy.visit('/my-learning');
    cy.wait(1500);
    cy.request('/api/v1/auth/me').then((res) => {
      expect(res.body.user.email).to.eq(email);
    });

    cy.visit('/adaptive/enterprise-ai-architecture');
    cy.contains('Adaptive Learning Path', { timeout: 20000 }).should('be.visible');
    cy.wait(1500);
    cy.request('/api/v1/auth/me').then((res) => {
      expect(res.body.user.email).to.eq(email);
    });

    cy.visit('/pods');
    cy.contains('Study Pods', { timeout: 20000 }).should('be.visible');
    cy.wait(1500);
    cy.request('/api/v1/auth/me').then((res) => {
      expect(res.body.user.email).to.eq(email);
    });
  });
});
