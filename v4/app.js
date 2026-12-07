/* Café Bistro Romain Gary — Interactions V4 « Chakra-Killer » */
(() => {
  'use strict';

  const cfg = window.RG_CFG || {};
  const waNum = cfg.wa || '972546657655';

  // 1. Révélations douces au défilement
  const rvs = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && rvs.length) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }
    }, { threshold: 0.08 });
    for (const el of rvs) io.observe(el);
    setTimeout(() => {
      for (const el of rvs) el.classList.add('in');
    }, 900);
  } else {
    for (const el of rvs) el.classList.add('in');
  }

  // 2. Sélecteur interactif 3 Moments du Jour (Hero + Bento synchronisés)
  const heroTabs = document.querySelectorAll('[data-moment-hero]');
  const menuTabs = document.querySelectorAll('[data-moment-menu]');
  const heroTitle = document.getElementById('hero-m-title');
  const heroSub = document.getElementById('hero-m-sub');
  const heroMainImg = document.getElementById('hero-stage-img');
  const midiBanner = document.getElementById('midi-banner');
  const panels = document.querySelectorAll('.bento-panel');

  function setWithIls(el, txt) {
    el.textContent = '';
    const parts = String(txt || '').split('₪');
    parts.forEach((p, idx) => {
      if (p) el.appendChild(document.createTextNode(p));
      if (idx < parts.length - 1) {
        const s = document.createElement('span');
        s.className = 'ils';
        s.textContent = '₪';
        el.appendChild(s);
      }
    });
  }

  function activateMoment(key, syncHero = true) {
    if (!cfg.moments || !cfg.moments[key]) return;
    const m = cfg.moments[key];

    if (syncHero && heroTitle && heroSub && heroMainImg) {
      heroTabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.momentHero === key)));
      setWithIls(heroTitle, m.title);
      setWithIls(heroSub, m.sub);
      heroMainImg.src = m.stageImg;
      heroMainImg.alt = m.stageAlt;
    }

    menuTabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.momentMenu === key)));
    panels.forEach((p) => {
      p.hidden = p.dataset.panel !== key;
    });
    if (midiBanner) {
      midiBanner.hidden = key !== 'midi';
    }
  }

  heroTabs.forEach((b) => {
    b.addEventListener('click', () => activateMoment(b.dataset.momentHero, true));
  });
  menuTabs.forEach((b) => {
    b.addEventListener('click', () => activateMoment(b.dataset.momentMenu, true));
  });

  // 3. Menu Editorial Chakra-Style (3 onglets : Matin / Bistro & Soir / Café & Boissons)
  const chakraTabs = document.querySelectorAll('[data-chakra-tab]');
  const chakraPanels = document.querySelectorAll('[data-chakra-panel]');
  chakraTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.chakraTab;
      chakraTabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.chakraTab === k)));
      chakraPanels.forEach((p) => {
        p.hidden = p.dataset.chakraPanel !== k;
      });
    });
  });

  // 4. Reels vidéo & Musique 2026 (1 seule piste sonore active à la fois)
  const reelCards = document.querySelectorAll('.reel-card');
  reelCards.forEach((card) => {
    const vid = card.querySelector('video');
    const btn = card.querySelector('.reel-play-btn');
    if (!vid || !btn) return;
    const lblOn = btn.dataset.lblOn || 'Audio';
    const lblOff = btn.dataset.lblOff || 'Mute';

    const syncBtn = () => {
      const playingWithSound = !vid.paused && !vid.muted;
      btn.setAttribute('aria-pressed', String(playingWithSound));
      btn.textContent = playingWithSound ? `🔊 ${lblOff}` : `♪ ${lblOn}`;
    };

    btn.addEventListener('click', () => {
      const wantSound = vid.muted || vid.paused;
      // Mute all other videos first
      reelCards.forEach((other) => {
        const ov = other.querySelector('video');
        const ob = other.querySelector('.reel-play-btn');
        if (ov && ov !== vid) {
          ov.muted = true;
          if (ob) {
            ob.setAttribute('aria-pressed', 'false');
            ob.textContent = `♪ ${ob.dataset.lblOn || 'Audio'}`;
          }
        }
      });
      if (wantSound) {
        vid.muted = false;
        vid.play().catch(() => {});
      } else {
        vid.muted = true;
      }
      syncBtn();
    });

    vid.addEventListener('click', () => {
      if (vid.paused) vid.play().catch(() => {});
      else vid.pause();
    });
  });

  // 5. Galerie horizontale Le Lieu (RTL-compatible)
  const rail = document.getElementById('place-rail');
  const isRtl = document.documentElement.dir === 'rtl';
  document.querySelectorAll('[data-rail-dir]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!rail) return;
      const step = Math.min(440, rail.clientWidth * 0.82);
      const raw = Number(btn.dataset.railDir || 1);
      rail.scrollBy({ left: (isRtl ? -raw : raw) * step, behavior: 'smooth' });
    });
  });

  // 6. Formulaire Réservation WhatsApp (sans paiement en ligne)
  const form = document.getElementById('resa-form');
  if (form) {
    const dIn = document.getElementById('r-date');
    const tIn = document.getElementById('r-time');
    if (dIn && !dIn.value) {
      const now = new Date();
      dIn.min = now.toISOString().slice(0, 10);
      dIn.value = dIn.min;
    }
    if (tIn && !tIn.value) tIn.value = '13:00';

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      let valid = true;
      const reqIds = ['r-date', 'r-time', 'r-people', 'r-name', 'r-phone'];
      for (const id of reqIds) {
        const el = document.getElementById(id);
        const err = document.getElementById('e-' + id);
        if (!el || !err) continue;
        const val = el.value.trim();
        let msg = '';
        if (!val) msg = cfg.errReq || 'Required';
        else if (id === 'r-phone' && val.replace(/\D/g, '').length < 7) msg = cfg.errPhone || 'Invalid phone';
        err.textContent = msg;
        el.setAttribute('aria-invalid', String(Boolean(msg)));
        if (msg && valid) {
          valid = false;
          el.focus();
        }
      }
      if (!valid) return;

      const pplNum = Number(document.getElementById('r-people').value.trim()) || 1;
      const pplPhrase = pplNum === 1
        ? (cfg.peopleOne || '1')
        : (cfg.peopleMany || '{n}').replace('{n}', String(pplNum));
      const noteVal = (document.getElementById('r-note')?.value || '').trim();
      const noteLine = noteVal ? `\n${cfg.notePrefix || 'Note: '}${noteVal}` : '';
      const text = (cfg.waTpl || '')
        .replace('{people_phrase}', pplPhrase)
        .replace('{date}', document.getElementById('r-date').value.trim())
        .replace('{time}', document.getElementById('r-time').value.trim())
        .replace('{name}', document.getElementById('r-name').value.trim())
        .replace('{phone}', document.getElementById('r-phone').value.trim())
        .replace('{note}', noteLine);

      const url = `https://wa.me/${waNum}?text=${encodeURIComponent(text)}`;
      const okBox = document.getElementById('resa-ok');
      const okMsg = document.getElementById('ok-msg');
      const okLink = document.getElementById('ok-link');
      if (okMsg) okMsg.textContent = text;
      if (okLink) okLink.href = url;
      if (okBox) {
        okBox.hidden = false;
        okBox.focus();
      }
      window.open(url, '_blank', 'noopener');
    });
  }

  // 7. Porte QR flyers (#rg-gate)
  const gate = document.getElementById('rg-gate');
  if (gate) {
    const qrMenu = document.getElementById('qr-menu');
    const qrPromo = document.getElementById('qr-promo');
    const enterBtn = document.getElementById('qr-enter');
    const promoBtn = document.getElementById('qr-promo-btn');
    const promoBack = document.getElementById('qr-promo-back');

    const params = new URLSearchParams(location.search);
    const hasUtm = [...params.keys()].some((k) => k.startsWith('utm_'));
    const forceQr = params.get('qr') === '1';
    const isBareRoot = cfg.isRoot === true && (location.pathname === '/' || location.pathname === '/index.html') && !hasUtm && !location.hash;

    if (forceQr || isBareRoot) {
      gate.hidden = false;
      document.body.style.overflow = 'hidden';
    }

    function closeGate() {
      gate.hidden = true;
      document.body.style.overflow = '';
    }

    if (enterBtn) {
      enterBtn.addEventListener('click', (e) => {
        e.preventDefault();
        closeGate();
      });
    }
    if (promoBtn && qrMenu && qrPromo) {
      promoBtn.addEventListener('click', () => {
        qrMenu.hidden = true;
        qrPromo.hidden = false;
      });
    }
    if (promoBack && qrMenu && qrPromo) {
      promoBack.addEventListener('click', () => {
        qrPromo.hidden = true;
        qrMenu.hidden = false;
      });
    }
    document.querySelectorAll('#rg-gate a[href="#reserver"]').forEach((a) => {
      a.addEventListener('click', () => closeGate());
    });
  }
})();
