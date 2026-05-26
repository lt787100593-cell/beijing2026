/* ========================================
   Effects Controller
   Animations & Visual Effects
   ======================================== */

class EffectsController {
  constructor() {
    this.observers = new Map();
    this.counters = new Map();
  }

  init() {
    this.setupIntersectionObserver();
    this.setupCounters();
  }

  setupIntersectionObserver() {
    const options = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Trigger animation
          const anim = entry.target.dataset.animate;
          if (anim) {
            entry.target.style.animation = `${anim} 0.5s ease forwards`;
          }
        }
      });
    }, options);

    // Observe all animatable elements
    document.querySelectorAll('[data-animate]').forEach(el => {
      observer.observe(el);
    });

    this.observers.set('main', observer);
  }

  setupCounters() {
    document.querySelectorAll('[data-count]').forEach(el => {
      const target = parseInt(el.dataset.count);
      const duration = parseInt(el.dataset.duration) || 1000;
      this.counters.set(el, { target, duration, current: 0 });
    });
  }

  animateCounter(element, target, duration = 1000) {
    const start = 0;
    const startTime = performance.now();

    const update = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const current = Math.floor(start + (target - start) * easeOutQuart);

      element.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = target;
      }
    };

    requestAnimationFrame(update);
  }

  triggerSlideAnimations(slideIndex) {
    const slide = document.querySelectorAll('.slide')[slideIndex];
    if (!slide) return;

    // Animate elements with data-animate attribute
    const elements = slide.querySelectorAll('[data-animate]');
    elements.forEach((el, index) => {
      el.classList.add('active');
    });

    // Trigger stagger children
    const staggerContainers = slide.querySelectorAll('.stagger-children');
    staggerContainers.forEach(container => {
      container.classList.add('active');
    });
  }

  // Parallax effect for background elements
  setupParallax() {
    document.addEventListener('mousemove', (e) => {
      const moveX = (e.clientX - window.innerWidth / 2) * 0.01;
      const moveY = (e.clientY - window.innerHeight / 2) * 0.01;

      document.querySelectorAll('.parallax').forEach(el => {
        el.style.transform = `translate(${moveX}px, ${moveY}px)`;
      });
    });
  }

  // Typewriter effect
  typewriter(element, text, speed = 50) {
    let i = 0;
    element.textContent = '';

    const type = () => {
      if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
        setTimeout(type, speed);
      }
    };

    type();
  }

  // Gradient text animation
  animateGradientText(element) {
    element.style.backgroundSize = '200% 200%';
    element.style.animation = 'gradientShift 3s ease infinite';
  }

  // Floating animation
  setupFloating() {
    document.querySelectorAll('.float').forEach(el => {
      el.style.animation = 'float 3s ease-in-out infinite';
    });
  }

  // Glow pulse effect
  glowPulse(element) {
    element.style.animation = 'glowPulse 2s ease-in-out infinite';
  }

  // Clean up
  destroy() {
    this.observers.forEach(observer => observer.disconnect());
    this.observers.clear();
    this.counters.clear();
  }
}

// Export
window.EffectsController = EffectsController;
