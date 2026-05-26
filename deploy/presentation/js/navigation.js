/* ========================================
   Navigation Controller
   Slide Navigation & Keyboard Controls
   ======================================== */

class NavigationController {
  constructor() {
    this.currentSlide = 0;
    this.totalSlides = 0;
    this.slides = [];
    this.isTransitioning = false;
    this.transitionDuration = 350;
    this.navPanel = null;
    this.navOverlay = null;
    this.progressBar = null;
    this.pageIndicator = null;
    this.callbacks = {
      onSlideChange: null
    };
  }

  init() {
    this.slides = document.querySelectorAll('.slide');
    this.totalSlides = this.slides.length;
    this.navPanel = document.querySelector('.nav-panel');
    this.navOverlay = document.querySelector('.nav-overlay');
    this.progressBar = document.querySelector('.progress-bar__fill');
    this.pageIndicator = document.querySelector('.page-indicator');

    this.buildNavList();
    this.bindEvents();
    this.goToSlide(0, false);
  }

  buildNavList() {
    const navList = document.querySelector('.nav-panel__list');
    if (!navList) return;

    this.slides.forEach((slide, index) => {
      const item = document.createElement('div');
      item.className = 'nav-panel__item';
      item.dataset.index = index;

      const title = slide.dataset.title || `Page ${index + 1}`;
      item.innerHTML = `
        <span class="nav-panel__item-number">${index + 1}</span>
        <span>${title}</span>
      `;

      item.addEventListener('click', () => {
        this.goToSlide(index);
        this.closeNav();
      });

      navList.appendChild(item);
    });
  }

  bindEvents() {
    // Keyboard navigation
    document.addEventListener('keydown', (e) => this.handleKeydown(e));

    // Click navigation (left/right areas)
    const clickAreas = document.querySelectorAll('.click-area');
    clickAreas.forEach(area => {
      area.addEventListener('click', (e) => {
        if (area.classList.contains('click-area--left')) {
          this.prev();
        } else if (area.classList.contains('click-area--right')) {
          this.next();
        }
      });
    });

    // Touch navigation
    let touchStartX = 0;
    let touchEndX = 0;

    document.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      this.handleSwipe(touchStartX, touchEndX);
    }, { passive: true });

    // Nav panel toggle
    if (this.navOverlay) {
      this.navOverlay.addEventListener('click', () => this.closeNav());
    }
  }

  handleKeydown(e) {
    // Don't handle if typing in input
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    switch (e.key) {
      case 'ArrowRight':
      case ' ':
      case 'Enter':
        e.preventDefault();
        this.next();
        break;
      case 'ArrowLeft':
      case 'Backspace':
        e.preventDefault();
        this.prev();
        break;
      case 'Escape':
        e.preventDefault();
        this.toggleNav();
        break;
      case 'f':
      case 'F':
        e.preventDefault();
        this.toggleFullscreen();
        break;
      case 'Home':
        e.preventDefault();
        this.goToSlide(0);
        break;
      case 'End':
        e.preventDefault();
        this.goToSlide(this.totalSlides - 1);
        break;
      default:
        // Number keys 1-9
        if (e.key >= '1' && e.key <= '9') {
          const index = parseInt(e.key) - 1;
          if (index < this.totalSlides) {
            e.preventDefault();
            this.goToSlide(index);
          }
        }
    }
  }

  handleSwipe(startX, endX) {
    const swipeThreshold = 50;
    const diff = startX - endX;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        this.next();
      } else {
        this.prev();
      }
    }
  }

  next() {
    if (this.currentSlide < this.totalSlides - 1) {
      this.goToSlide(this.currentSlide + 1);
    }
  }

  prev() {
    if (this.currentSlide > 0) {
      this.goToSlide(this.currentSlide - 1);
    }
  }

  goToSlide(index, animate = true) {
    if (index === this.currentSlide && animate) return;
    if (this.isTransitioning && animate) return;
    if (index < 0 || index >= this.totalSlides) return;

    const oldSlide = this.slides[this.currentSlide];
    const newSlide = this.slides[index];

    if (!newSlide) return;

    if (animate) {
      this.isTransitioning = true;

      const direction = index > this.currentSlide ? 'next' : 'prev';

      oldSlide.classList.remove('active');
      if (direction === 'next') {
        oldSlide.classList.add('prev');
      }

      newSlide.style.transform = direction === 'next' ? 'translateX(50px)' : 'translateX(-50px)';
      newSlide.offsetHeight;
      newSlide.classList.add('active');
      newSlide.style.transform = '';

      this.triggerSlideAnimations(newSlide);

      setTimeout(() => {
        this.isTransitioning = false;
        oldSlide.classList.remove('prev');
      }, this.transitionDuration + 50);
    } else {
      this.slides.forEach(s => s.classList.remove('active', 'prev'));
      newSlide.classList.add('active');
      this.triggerSlideAnimations(newSlide);
    }

    this.currentSlide = index;
    this.updateUI();

    if (this.callbacks.onSlideChange) {
      this.callbacks.onSlideChange(index);
    }
  }

  triggerSlideAnimations(slide) {
    // Reset and trigger animations for elements
    const animElements = slide.querySelectorAll('[data-animate]');
    animElements.forEach((el, i) => {
      el.style.animationDelay = `${i * 100}ms`;
      el.classList.add('active');
    });

    // Trigger stagger children
    const staggerContainers = slide.querySelectorAll('.stagger-children');
    staggerContainers.forEach(container => {
      container.classList.add('active');
    });
  }

  updateUI() {
    // Update progress bar
    if (this.progressBar) {
      const progress = ((this.currentSlide + 1) / this.totalSlides) * 100;
      this.progressBar.style.width = `${progress}%`;
    }

    // Update page indicator
    if (this.pageIndicator) {
      this.pageIndicator.textContent = `${this.currentSlide + 1} / ${this.totalSlides}`;
    }

    // Update nav list
    const navItems = document.querySelectorAll('.nav-panel__item');
    navItems.forEach((item, index) => {
      item.classList.toggle('active', index === this.currentSlide);
    });
  }

  toggleNav() {
    if (this.navPanel) {
      this.navPanel.classList.toggle('open');
    }
    if (this.navOverlay) {
      this.navOverlay.classList.toggle('visible');
    }
  }

  closeNav() {
    if (this.navPanel) {
      this.navPanel.classList.remove('open');
    }
    if (this.navOverlay) {
      this.navOverlay.classList.remove('visible');
    }
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.log(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  }

  onSlideChange(callback) {
    this.callbacks.onSlideChange = callback;
  }
}

// Export
window.NavigationController = NavigationController;
