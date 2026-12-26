describe('Persisted user configurations', () => {
  const password = 'Str0ngPass!23';

  const register = (prefix: string) => {
    const email = `${prefix}-${Date.now()}@example.com`;
    cy.request({
      method: 'POST',
      url: '/api/v1/auth/register',
      body: { name: 'Prefs Cypress', email, password, provider: 'email' },
    });
    return cy.wrap(email);
  };

  it('saves MFA toggle to the database and reloads it after refresh', () => {
    register('mfa');
    cy.visit('/profile');
    cy.get('[data-testid="profile-mfa-toggle"]', { timeout: 20000 }).should('not.be.checked');
    cy.get('[data-testid="profile-member-since"]')
      .invoke('val')
      .should('match', /^[A-Z][a-z]+ \d{1,2}, \d{4}$/);

    cy.intercept('PATCH', '**/api/v1/auth/me').as('saveProfile');
    cy.get('[data-testid="profile-mfa-toggle"]').check();
    cy.wait('@saveProfile', { timeout: 20000 })
      .its('response.statusCode')
      .should('eq', 200);
    cy.get('[data-testid="profile-saved"]', { timeout: 20000 }).should(
      'contain',
      'enabled'
    );

    cy.reload();
    cy.get('[data-testid="profile-mfa-toggle"]', { timeout: 20000 }).should('be.checked');
    cy.request('/api/v1/auth/me')
      .its('body.user.mfa_enabled')
      .should('eq', true);
  });

  it('persists the language preference across refresh', () => {
    register('locale');
    cy.visit('/my-learning');
    cy.get('button[aria-label="Change Language"]', { timeout: 20000 }).first().click();
    cy.intercept('PATCH', '**/api/v1/auth/preferences').as('savePreferences');
    cy.get('[data-testid="language-option-pt"]').click();
    cy.wait('@savePreferences', { timeout: 20000 })
      .its('response.statusCode')
      .should('eq', 200);
    cy.request('/api/v1/auth/me')
      .its('body.user.preferences.language')
      .should('eq', 'pt');

    cy.reload();
    cy.get('html', { timeout: 20000 }).should('have.attr', 'lang', 'pt');
  });

  it('persists the career goal preference across refresh', () => {
    register('goal');
    cy.visit('/my-learning');
    cy.get('[data-testid="career-goal-edit"]', { timeout: 20000 }).click();
    cy.get('[data-testid="career-goal-input"]').clear().type('Cloud Data Engineer');
    cy.intercept('PATCH', '**/api/v1/auth/preferences').as('saveGoal');
    cy.get('[data-testid="career-goal-save"]').click();
    cy.wait('@saveGoal', { timeout: 20000 })
      .its('response.statusCode')
      .should('eq', 200);
    cy.request('/api/v1/auth/me')
      .its('body.user.preferences.career_goal')
      .should('eq', 'Cloud Data Engineer');

    cy.reload();
    cy.contains('Cloud Data Engineer', { timeout: 20000 }).should('exist');
  });
});
