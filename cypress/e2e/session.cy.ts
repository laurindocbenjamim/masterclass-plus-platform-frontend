describe('Backend session persists across learning pages', () => {
  const email = 'cypress-session@example.com';

  beforeEach(() => {
    cy.request({
      method: 'POST',
      url: '/api/v1/auth/login',
      body: { email, name: 'Cypress Session', provider: 'email' },
    });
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
