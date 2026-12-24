/** When the focused control is about to disappear, continue from the page title instead of losing the place. */
export const focusPage = () => document.querySelector('.notebook h1')?.focus({ preventScroll: true })
