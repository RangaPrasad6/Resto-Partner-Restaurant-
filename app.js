document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Package Plan Tabs (Instant Packages | Business & Brand | Wedding Studio)
  const planTabs = document.querySelectorAll('.plan-tab');
  const planPanels = document.querySelectorAll('.plan-panel');

  planTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.planTab;
      planTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      planPanels.forEach((panel) => {
        panel.classList.toggle('active', panel.dataset.planPanel === target);
      });
    });
  });

  // FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-question');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach((other) => {
        other.classList.remove('open');
        const btn = other.querySelector('.faq-question');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Modal helpers
  const bookingPackageSelect = document.getElementById('bookingPackage');
  const bookingNotes = document.querySelector('#bookingForm textarea[name="notes"]');

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop.open').forEach((modal) => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    });
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const modalId = trigger.dataset.openModal;
      const pkg = trigger.dataset.package;
      const studio = trigger.dataset.studio;
      if (pkg && bookingPackageSelect) {
        bookingPackageSelect.value = pkg;
      }
      if (studio && bookingNotes) {
        bookingNotes.value = `Requesting Top-Rated Studio: ${studio}`;
      }
      openModal(modalId);
    });
  });

  // Auto-scrolling reel track + Fullscreen Reel Lightbox Player
  const reelArc = document.querySelector('.reel-arc');
  const lightbox = document.getElementById('reelLightbox');
  const lightboxPlayer = document.getElementById('lightboxPlayer');
  const lightboxBg = document.getElementById('lightboxBg');
  const lightboxVideo = document.getElementById('lightboxVideo');
  const lightboxTag = document.getElementById('lightboxTag');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxPlayToggle = document.getElementById('lightboxPlayToggle');
  const lightboxProgressFill = document.getElementById('lightboxProgressFill');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxBookBtn = document.getElementById('lightboxBookBtn');

  let reelItems = [];
  let currentReelIndex = 0;
  let previewTimer = null;
  let previewProgress = 0;
  let isPaused = false;

  if (reelArc) {
    const originals = Array.from(reelArc.children);
    reelItems = originals.map((card, index) => {
      card.dataset.index = String(index);
      const bgEl = card.querySelector('.reel-bg');
      const imgEl = card.querySelector('img');
      return {
        reel: card.dataset.reel || 'Flashoot Reel',
        tag: card.querySelector('.reel-tag')?.textContent || 'Reel',
        title: card.querySelector('.reel-overlay p')?.textContent || 'Flashoot Shoot',
        bgClass: bgEl ? Array.from(bgEl.classList).find((c) => c.startsWith('reel-bg-')) || 'reel-bg-1' : 'reel-bg-1',
        imgSrc: imgEl ? imgEl.getAttribute('src') : '',
        videoSrc: card.dataset.video || ''
      };
    });

    // Duplicate slides so the curved track loops seamlessly
    originals.forEach((card) => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      reelArc.appendChild(clone);
    });

    let scrollOffset = 0;
    let isTrackHovered = false;
    const speedPxPerFrame = 0.65;

    const showcase = document.querySelector('.reel-showcase');
    if (showcase) {
      showcase.addEventListener('mouseenter', () => { isTrackHovered = true; });
      showcase.addEventListener('mouseleave', () => { isTrackHovered = false; });
    }

    function animateCurvedReels() {
      const halfWidth = reelArc.scrollWidth / 2;
      if (!isTrackHovered && (!lightbox || !lightbox.classList.contains('open'))) {
        scrollOffset += speedPxPerFrame;
        if (halfWidth > 0 && scrollOffset >= halfWidth) {
          scrollOffset -= halfWidth;
        }
        reelArc.style.transform = `translate3d(${-scrollOffset}px, 0, 0)`;
      }

      // Apply live 3D cylindrical curve based on each card's distance from viewport center
      const viewportCenter = window.innerWidth / 2;
      const cards = reelArc.children;
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const norm = Math.max(-1.4, Math.min(1.4, (cardCenter - viewportCenter) / (window.innerWidth * 0.48)));

        const rotateY = -norm * 16;
        const translateY = Math.pow(norm, 2) * 18;
        const scale = 1.04 - Math.abs(norm) * 0.1;

        card.style.transform = `perspective(1200px) rotateY(${rotateY.toFixed(2)}deg) translateY(${translateY.toFixed(1)}px) scale(${scale.toFixed(3)})`;
      }

      requestAnimationFrame(animateCurvedReels);
    }

    requestAnimationFrame(animateCurvedReels);

    reelArc.addEventListener('click', (e) => {
      const card = e.target.closest('.reel-card');
      if (!card) return;
      const idx = Number(card.dataset.index || 0);
      openReelLightbox(idx);
    });
  }

  function stopPreviewLoop() {
    if (previewTimer) {
      clearInterval(previewTimer);
      previewTimer = null;
    }
  }

  function startPreviewLoop() {
    stopPreviewLoop();
    previewTimer = setInterval(() => {
      if (isPaused) return;
      previewProgress = (previewProgress + 1.5) % 100;
      if (lightboxProgressFill) {
        lightboxProgressFill.style.width = `${previewProgress}%`;
      }
      if (previewProgress === 0) {
        showReelAt(currentReelIndex + 1);
      }
    }, 100);
  }

  function showReelAt(index) {
    if (!reelItems.length || !lightboxPlayer) return;
    currentReelIndex = (index + reelItems.length) % reelItems.length;
    const item = reelItems[currentReelIndex];

    if (lightboxBg) {
      lightboxBg.className = `lightbox-bg ${item.bgClass}`;
      lightboxBg.style.backgroundImage = item.imgSrc ? `url('${item.imgSrc}')` : '';
      lightboxBg.style.backgroundSize = 'cover';
      lightboxBg.style.backgroundPosition = 'center';
    }
    if (lightboxTag) lightboxTag.textContent = item.tag;
    if (lightboxTitle) lightboxTitle.textContent = item.title;

    isPaused = false;
    lightboxPlayer.classList.remove('paused');
    if (lightboxPlayToggle) lightboxPlayToggle.textContent = '❚❚';
    previewProgress = 0;
    if (lightboxProgressFill) lightboxProgressFill.style.width = '0%';

    if (lightboxVideo && item.videoSrc) {
      lightboxPlayer.classList.add('has-video');
      lightboxVideo.src = item.videoSrc;
      lightboxVideo.play().catch(() => {});
      stopPreviewLoop();
    } else {
      lightboxPlayer.classList.remove('has-video');
      if (lightboxVideo) {
        lightboxVideo.pause();
        lightboxVideo.removeAttribute('src');
      }
      startPreviewLoop();
    }
  }

  function openReelLightbox(index) {
    if (!lightbox) return;
    showReelAt(index);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeReelLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    stopPreviewLoop();
    if (lightboxVideo) lightboxVideo.pause();
    document.body.style.overflow = '';
  }

  if (lightboxPlayToggle && lightboxPlayer) {
    lightboxPlayToggle.addEventListener('click', () => {
      isPaused = !isPaused;
      lightboxPlayer.classList.toggle('paused', isPaused);
      lightboxPlayToggle.textContent = isPaused ? '▶' : '❚❚';
      if (lightboxVideo && lightboxPlayer.classList.contains('has-video')) {
        if (isPaused) lightboxVideo.pause();
        else lightboxVideo.play().catch(() => {});
      }
    });
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeReelLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => showReelAt(currentReelIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => showReelAt(currentReelIndex + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeReelLightbox();
    });
  }

  if (lightboxBookBtn) {
    lightboxBookBtn.addEventListener('click', () => {
      const item = reelItems[currentReelIndex];
      if (bookingNotes && item) {
        bookingNotes.value = `Interested in a shoot similar to: ${item.reel}`;
      }
      closeReelLightbox();
      openModal('bookingModal');
    });
  }

  if (lightboxVideo) {
    lightboxVideo.addEventListener('timeupdate', () => {
      if (lightboxVideo.duration && lightboxProgressFill) {
        lightboxProgressFill.style.width = `${(lightboxVideo.currentTime / lightboxVideo.duration) * 100}%`;
      }
    });
  }

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      closeReelLightbox();
    } else if (lightbox && lightbox.classList.contains('open')) {
      if (e.key === 'ArrowLeft') showReelAt(currentReelIndex - 1);
      if (e.key === 'ArrowRight') showReelAt(currentReelIndex + 1);
    }
  });

  // Form submissions
  function wireForm(formId, wrapId, successId, onSuccess) {
    const form = document.getElementById(formId);
    const wrap = document.getElementById(wrapId);
    const success = document.getElementById(successId);
    if (!form || !wrap || !success) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (onSuccess) onSuccess(new FormData(form));
      wrap.hidden = true;
      success.hidden = false;
      form.reset();
    });
  }

  wireForm('bookingForm', 'bookingFormWrap', 'bookingSuccess', (data) => {
    const text = document.getElementById('bookingSuccessText');
    if (text) {
      text.textContent = `Thanks, ${data.get('name')}! Your ${data.get('package')} request in ${data.get('city')} is confirmed.`;
    }
  });

  wireForm('contactForm', 'contactFormWrap', 'contactSuccess');
  wireForm('partnerForm', 'partnerFormWrap', 'partnerSuccess');
});
