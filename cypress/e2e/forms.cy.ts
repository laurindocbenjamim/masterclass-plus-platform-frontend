describe('Frontend form validation, sanitization, and dynamic data', () => {
  it('filters unsafe markup in the search form and warns the user', () => {
    cy.intercept('GET', '**/api/courses?*').as('courses');
    cy.visit('/');
    cy.wait('@courses', { timeout: 20000 });
    cy.get('[data-testid="open-search-button"]').click();
    cy.get('[data-testid="search-input"]').type('<script>alert(1)</script>', {
      parseSpecialCharSequences: false,
    });
    cy.get('[data-testid="search-modal"]')
      .contains('Unsafe markup or script characters were automatically filtered.')
      .should('be.visible');
    cy.wait('@courses', { timeout: 20000 })
      .its('request.url')
      .should('not.include', 'script');
    cy.get('[data-testid="search-input"]').clear().type('python');
    cy.get('[data-testid="search-result-masterclass-data-engineering"]', {
      timeout: 20000,
    }).should('be.visible');
  });

  it('validates the registration form and logs the user in', () => {
    cy.visit('/register');
    cy.get('[data-testid="auth-email-input"]').type('not-an-email');
    cy.get('[data-testid="auth-submit-button"]').click();
    cy.contains('Please enter a valid email address', { timeout: 5000 }).should(
      'be.visible'
    );

    cy.get('[data-testid="auth-name-input"]').type('Ada Lovelace');
    cy.get('[data-testid="auth-email-input"]').clear().type('ada@example.com');
    cy.get('#auth-password').type('password123');
    cy.get('#auth-confirm-password').type('password123');
    cy.get('[data-testid="auth-submit-button"]').click();
    cy.url().should('include', '/dashboard');
  });

  it('logs in with the registered email and password against the backend', () => {
    cy.visit('/login');
    cy.get('[data-testid="auth-email-input"]').type('ada@example.com');
    cy.get('#auth-password').type('password123');
    cy.get('[data-testid="auth-submit-button"]').click();
    cy.url().should('include', '/dashboard');
    cy.request('/api/v1/auth/me')
      .its('body.user.email')
      .should('eq', 'ada@example.com');
  });

  it('shows the real Google sign-in button and redirects through Kemetiz social auth', () => {
    cy.visit('/login');
    cy.get('[data-testid="auth-google-button"]')
      .should('be.visible')
      .and('contain', 'Google');
    cy.get('[data-testid="auth-microsoft-button"]')
      .should('be.visible')
      .and('contain', 'Microsoft');
    cy.request({
      url: '/api/v1/auth/social/google/login?next=/my-learning',
      followRedirect: false,
    }).then((res) => {
      expect(res.status).to.eq(307);
      expect(res.headers.location).to.include('/api/v1/auth/social/google/login');
      expect(res.headers.location).to.include('redirect_to=');
      expect(res.headers.location).to.include('api%2Fv1%2Fauth%2Fsocial%2Fcallback');
    });
  });

  it('validates and sanitizes the contact form', () => {
    cy.visit('/');
    cy.get('[data-testid="open-contact-button"]').click();

    cy.get('#contact-name').type('<script>alert(1)</script>', {
      parseSpecialCharSequences: false,
    });
    cy.get('#contact-email').type('valid@example.com');
    cy.get('#contact-subject').type('Team enrollment');
    cy.get('#contact-message').type(
      'We would like to enroll a team of ten engineers.'
    );
    cy.get('[data-testid="contact-submit-button"]').click();
    cy.contains('Unsafe markup or script content detected in name.').should(
      'be.visible'
    );

    cy.get('#contact-name').clear().type('Ada Lovelace');
    cy.get('[data-testid="contact-submit-button"]').click();
    cy.contains('Message received').should('be.visible');
  });

  it('renders backend faculty and testimonial content on the home page', () => {
    cy.intercept('GET', '**/api/site-content').as('siteContent');
    cy.visit('/');
    cy.wait('@siteContent', { timeout: 20000 })
      .its('response.statusCode')
      .should('eq', 200);
    cy.contains('Dr. Elena Rostova', { timeout: 20000 }).should('exist');
  });
});
