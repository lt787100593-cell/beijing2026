/* ========================================
   Main Controller
   Application Entry Point
   ======================================== */

class PresentationApp {
  constructor() {
    this.navigation = null;
    this.effects = null;
    this.isInitialized = false;
  }

  init() {
    if (this.isInitialized) return;

    // Initialize controllers
    this.navigation = new NavigationController();
    this.effects = new EffectsController();

    // Setup navigation callbacks
    this.navigation.onSlideChange((index) => {
      this.effects.triggerSlideAnimations(index);
    });

    // Initialize
    this.navigation.init();
    this.effects.init();

    // Setup additional effects
    this.effects.setupParallax();
    this.effects.setupFloating();

    // Mark as initialized
    this.isInitialized = true;

    console.log('Presentation initialized');
  }

  // Public API
  goToSlide(index) {
    this.navigation.goToSlide(index);
  }

  next() {
    this.navigation.next();
  }

  prev() {
    this.navigation.prev();
  }

  toggleFullscreen() {
    this.navigation.toggleFullscreen();
  }
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new PresentationApp();
  window.app.init();
});

// Export
window.PresentationApp = PresentationApp;
