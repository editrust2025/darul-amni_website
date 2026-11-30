import { ModalManager } from './modal.js';
import { WhatsAppService } from './whatsapp.js';
import { TimezoneManager } from './timezone.js';
import { MaterialsManager } from './materials.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Assessment & Enrollment Modal
  ModalManager.init();

  // Initialize Study Materials & Tutor Upload Hub
  MaterialsManager.init();

  // Initialize Header Scroll Effect
  const header = document.getElementById('main-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header?.classList.add('bg-white/95', 'backdrop-blur-md', 'shadow-sm', 'border-b', 'border-emerald-900/10');
      header?.classList.remove('bg-white/90');
    } else {
      header?.classList.remove('bg-white/95', 'backdrop-blur-md', 'shadow-sm');
      header?.classList.add('bg-white/90');
    }
  });

  // Mobile Menu Drawer
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenuDrawer = document.getElementById('mobile-menu-drawer');
  const closeMobileMenuBtn = document.getElementById('close-mobile-menu-btn');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  function openMobileMenu() {
    mobileMenuDrawer?.classList.remove('translate-x-full');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    mobileMenuDrawer?.classList.add('translate-x-full');
    document.body.style.overflow = '';
  }

  mobileMenuBtn?.addEventListener('click', openMobileMenu);
  closeMobileMenuBtn?.addEventListener('click', closeMobileMenu);
  mobileNavLinks.forEach(link => link.addEventListener('click', closeMobileMenu));

  // Audience Track Badges / Filter Tabs
  const trackButtons = document.querySelectorAll('.track-filter-btn');
  const programCards = document.querySelectorAll('.program-card');

  trackButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const selectedTrack = btn.getAttribute('data-track');

      // Update button visual styles
      trackButtons.forEach(b => {
        b.classList.remove('bg-emerald-900', 'text-amber-300', 'border-amber-400');
        b.classList.add('bg-emerald-50/70', 'text-emerald-950', 'border-emerald-200');
      });
      btn.classList.remove('bg-emerald-50/70', 'text-emerald-950', 'border-emerald-200');
      btn.classList.add('bg-emerald-900', 'text-amber-300', 'border-amber-400');

      // Filter program cards
      programCards.forEach(card => {
        const cardTracks = card.getAttribute('data-tracks') || '';
        if (selectedTrack === 'all' || cardTracks.includes(selectedTrack)) {
          card.classList.remove('hidden');
          card.classList.add('flex');
        } else {
          card.classList.add('hidden');
          card.classList.remove('flex');
        }
      });
    });
  });

  // Testimonials Carousel Logic
  const testimonialCards = document.querySelectorAll('.testimonial-slide');
  const prevTestimonialBtn = document.getElementById('prev-testimonial');
  const nextTestimonialBtn = document.getElementById('next-testimonial');
  const indicatorDots = document.querySelectorAll('.testimonial-dot');
  let currentTestimonialIndex = 0;

  function showTestimonial(index) {
    if (!testimonialCards.length) return;
    currentTestimonialIndex = (index + testimonialCards.length) % testimonialCards.length;

    testimonialCards.forEach((card, idx) => {
      if (idx === currentTestimonialIndex) {
        card.classList.remove('hidden');
        card.classList.add('block');
      } else {
        card.classList.add('hidden');
        card.classList.remove('block');
      }
    });

    indicatorDots.forEach((dot, idx) => {
      if (idx === currentTestimonialIndex) {
        dot.classList.add('bg-amber-500', 'w-8');
        dot.classList.remove('bg-emerald-200', 'w-3');
      } else {
        dot.classList.remove('bg-amber-500', 'w-8');
        dot.classList.add('bg-emerald-200', 'w-3');
      }
    });
  }

  prevTestimonialBtn?.addEventListener('click', () => showTestimonial(currentTestimonialIndex - 1));
  nextTestimonialBtn?.addEventListener('click', () => showTestimonial(currentTestimonialIndex + 1));
  indicatorDots.forEach((dot, idx) => {
    dot.addEventListener('click', () => showTestimonial(idx));
  });

  // Auto rotate testimonials gently every 7 seconds
  setInterval(() => {
    showTestimonial(currentTestimonialIndex + 1);
  }, 7000);

  // FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    const content = item.querySelector('.faq-content');
    const icon = item.querySelector('.faq-icon');

    trigger?.addEventListener('click', () => {
      const isOpen = !content?.classList.contains('hidden');

      // Close all first for accordion behavior
      faqItems.forEach(other => {
        other.querySelector('.faq-content')?.classList.add('hidden');
        other.querySelector('.faq-icon')?.classList.remove('rotate-180');
      });

      if (!isOpen) {
        content?.classList.remove('hidden');
        icon?.classList.add('rotate-180');
      }
    });
  });

  // Floating WhatsApp Quick Action
  const floatingWaBtn = document.getElementById('floating-whatsapp-btn');
  floatingWaBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    const url = WhatsAppService.createGeneralInquiryUrl();
    window.open(url, '_blank');
  });

  // Update real-time WAT clock in footer / header helper
  function updateWatClock() {
    const watClockEl = document.getElementById('wat-live-clock');
    if (watClockEl) {
      const now = new Date();
      const watTime = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Lagos',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }).format(now);
      watClockEl.textContent = `${watTime} WAT`;
    }
  }
  updateWatClock();
  setInterval(updateWatClock, 1000);
});
