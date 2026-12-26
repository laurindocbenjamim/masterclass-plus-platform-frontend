// Cypress E2E support file.

// Prevent uncaught exceptions from third-party browser extensions or
// media elements from failing otherwise valid end-to-end specs.
Cypress.on('uncaught:exception', (err) => {
  const message = err.message.toLowerCase();
  if (
    message.includes('resizeobserver') ||
    message.includes('play() failed') ||
    message.includes('not implemented')
  ) {
    return false;
  }
  return true;
});

export {};
