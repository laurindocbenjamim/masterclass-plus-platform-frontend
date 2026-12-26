describe('Authenticated header profile menu', () => {
  const email = `header-${Date.now()}@example.com`;

  beforeEach(() => {
    cy.request({
      method: 'POST',
      url: '/api/v1/auth/register',
      body: { name: 'Header Learner', email, password: 'Str0ngPass!23', provider: 'email' },
    });
  });

  it('shows the profile avatar popup on the home page and hides Login', () => {
    cy.visit('/');
    cy.get('[data-testid="profile-menu-button"]', { timeout: 20000 }).should('be.visible');
    cy.get('[data-testid="floating-login-button"]').should('not.exist');
    cy.get('[data-testid="profile-menu-button"]').click();
    cy.get('[data-testid="profile-menu-popup"]', { timeout: 5000 }).should('be.visible');
    cy.get('[data-testid="profile-menu-popup"]').should('contain', 'Header Learner');
    cy.get('[data-testid="profile-menu-popup"]').should('contain', email);
  });

  it('hides Login and shows the profile menu on courses and learning pages', () => {
    cy.visit('/courses');
    cy.get('[data-testid="profile-menu-button"]', { timeout: 20000 }).should('be.visible');
    cy.get('header a[href="/login"]').should('not.exist');
    cy.get('footer a[href="/login"]').should('not.exist');

    cy.visit('/my-learning');
    cy.get('[data-testid="profile-menu-button"]', { timeout: 20000 }).should('be.visible');

    cy.visit('/profile');
    cy.get('[data-testid="profile-menu-button"]', { timeout: 20000 }).should('be.visible');

    cy.visit('/tutor/enterprise-ai-architecture');
    cy.get('[data-testid="profile-menu-button"]', { timeout: 20000 }).should('be.visible');

    cy.visit('/adaptive/enterprise-ai-architecture');
    cy.get('[data-testid="profile-menu-button"]', { timeout: 20000 }).should('be.visible');

    cy.visit('/pods');
    cy.get('[data-testid="profile-menu-button"]', { timeout: 20000 }).should('be.visible');
  });

  it('still shows Login for guests', () => {
    cy.clearCookies();
    cy.visit('/');
    cy.get('[data-testid="profile-menu-button"]').should('not.exist');
    cy.get('[data-testid="floating-login-button"]').should('exist');
  });
});
