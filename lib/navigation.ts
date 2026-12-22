export function navigateAfterLogout() {
  // Load a fresh public document, discarding the private App Router cache too.
  window.location.replace('/');
}
