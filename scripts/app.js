import { CURRENCIES, CAUSE_OPTIONS } from './ngoData.js';

const state = {
  currency: 'INR',
  frequency: 'one-time',
  amount: 1500,
  customAmount: '',
  causeId: 'general',
  soundEnabled: false,
  modalOpen: false,
  modalStep: 1,
};

let audioCtx = null;

function playDelightChime(step = 1) {
  if (!state.soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const baseFreq = scale[Math.min(step, scale.length - 1)];
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  } catch {
    // Ignore audio errors
  }
}

function getActiveAmount() {
  if (state.customAmount !== '') {
    const parsed = Number(state.customAmount);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return state.amount;
}

function getCauseObj() {
  return CAUSE_OPTIONS.find((c) => c.id === state.causeId) || CAUSE_OPTIONS[0];
}

function getGrowthLevel(activeAmount) {
  const milestones = CURRENCIES[state.currency].amounts;
  let lvl = 0;
  milestones.forEach((m) => {
    if (activeAmount >= m.value) lvl += 1;
  });
  const maxVal = CURRENCIES[state.currency].sliderMax;
  const percent =
    activeAmount <= 0
      ? 0
      : Math.min(100, Math.max(6, Math.round((activeAmount / maxVal) * 100)));
  const unitCost = CURRENCIES[state.currency].unitCost;
  const learners =
    activeAmount > 0 ? Math.max(1, Math.round(activeAmount / unitCost)) : 0;

  return { lvl, percent, learners };
}

function getImpactCopy() {
  const activeAmount = getActiveAmount();
  const currencyData = CURRENCIES[state.currency];
  const cause = getCauseObj();

  if (!activeAmount || activeAmount <= 0) {
    return 'Enter or slide to pick your gift.';
  }
  const matched = currencyData.amounts.find((t) => t.value === activeAmount);
  if (matched) return matched.impact;

  const base = state.currency === 'INR' ? 1500 : 35;
  if (activeAmount >= base * 2) {
    return `Supports multiple learners in ${cause.title}.`;
  }
  if (activeAmount >= base) {
    return `Supports structured growth in ${cause.title}.`;
  }
  return `Supports learners in ${cause.title}.`;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function emitSparkles(panelEl, count = 7) {
  if (!panelEl) return;
  const stage = panelEl.querySelector('.value-stage');
  const layer = panelEl.querySelector('.sparkle-layer');
  if (!stage || !layer) return;

  stage.classList.remove('is-celebrating');
  void stage.offsetWidth;
  stage.classList.add('is-celebrating');

  const colors = ['#FACC15', '#0EA5E9', '#0B0F14', '#FDE047'];
  for (let i = 0; i < count; i += 1) {
    const dot = document.createElement('span');
    dot.className = 'sparkle-dot';
    const size = 6 + Math.floor(Math.random() * 5);
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${12 + Math.random() * 76}%`;
    dot.style.bottom = `${18 + Math.random() * 44}%`;
    dot.style.background = colors[i % colors.length];
    dot.style.animationDelay = `${Math.random() * 0.1}s`;
    layer.appendChild(dot);
    setTimeout(() => dot.remove(), 900);
  }
}

function updatePanelLiveState(panelRoot, { triggerCelebration = false, sourceInput = null } = {}) {
  const currencyData = CURRENCIES[state.currency];
  const activeAmount = getActiveAmount();
  const symbol = currencyData.symbol;
  const info = getGrowthLevel(activeAmount);

  panelRoot.querySelectorAll('[data-preset-amount]').forEach((card) => {
    const val = Number(card.getAttribute('data-preset-amount'));
    const selected = state.customAmount === '' && state.amount === val;
    card.classList.toggle('is-selected', selected);
    card.setAttribute('aria-pressed', String(selected));
  });

  const inputEl = panelRoot.querySelector('.custom-amount-input');
  if (inputEl && inputEl !== sourceInput) {
    inputEl.value = activeAmount > 0 ? String(activeAmount) : '';
  }

  const bigBox = panelRoot.querySelector('.big-amount-box');
  if (bigBox && triggerCelebration) {
    bigBox.classList.remove('is-pop');
    void bigBox.offsetWidth;
    bigBox.classList.add('is-pop');
    setTimeout(() => bigBox.classList.remove('is-pop'), 180);
  }

  const sliderEl = panelRoot.querySelector('.impact-slider');
  if (sliderEl) {
    sliderEl.value = String(Math.min(activeAmount, currencyData.sliderMax));
  }

  const learnersEl = panelRoot.querySelector('.learners-pill');
  if (learnersEl) {
    learnersEl.textContent =
      info.learners > 0
        ? `≈ ${info.learners} ${info.learners === 1 ? 'learner' : 'learners'}`
        : 'Pick amount';
  }

  const impactEl = panelRoot.querySelector('.impact-preview-text');
  if (impactEl) {
    impactEl.innerHTML = `<strong>${
      activeAmount > 0
        ? `${symbol}${activeAmount.toLocaleString('en-IN')}${
            state.frequency === 'monthly' ? '/mo' : ''
          }: `
        : ''
    }</strong>${escapeHtml(getImpactCopy())}`;
  }

  const submitBtn = panelRoot.querySelector('[data-proceed-step]');
  if (submitBtn) {
    submitBtn.disabled = !activeAmount || activeAmount <= 0;
    const labelSpan = submitBtn.querySelector('.cta-label-text');
    if (labelSpan) {
      labelSpan.textContent =
        activeAmount > 0
          ? `Pledge ${symbol}${activeAmount.toLocaleString('en-IN')}${
              state.frequency === 'monthly' ? '/mo' : ''
            }`
          : 'Choose Amount';
    }
  }

  if (triggerCelebration) {
    emitSparkles(panelRoot, 5 + info.lvl * 2);
  }
}

function renderDonationPanel(container, { nextStep = 2 } = {}) {
  const currencyData = CURRENCIES[state.currency];
  const activeAmount = getActiveAmount();
  const symbol = currencyData.symbol;
  const info = getGrowthLevel(activeAmount);

  const amountCardsHtml = currencyData.amounts
    .map((tier) => {
      const selected = state.customAmount === '' && state.amount === tier.value;
      return `
        <button
          type="button"
          class="amount-card ${selected ? 'is-selected' : ''} ${tier.popular ? 'is-popular' : ''}"
          data-preset-amount="${tier.value}"
          aria-pressed="${selected}"
        >
          ${tier.popular ? '<span class="popular-tag">Popular</span>' : ''}
          <span class="amount-value">${symbol}${tier.value.toLocaleString('en-IN')}</span>
        </button>
      `;
    })
    .join('');

  const causePillsHtml = CAUSE_OPTIONS.map(
    (c) => `
      <button
        type="button"
        class="cause-pill ${state.causeId === c.id ? 'is-active' : ''}"
        data-cause-id="${c.id}"
      >
        ${escapeHtml(c.short)}
      </button>
    `
  ).join('');

  const nudgesHtml = currencyData.nudges
    .map(
      (stepVal) => `
      <button type="button" class="nudge-btn" data-nudge-val="${stepVal}">
        +${symbol}${stepVal.toLocaleString('en-IN')}
      </button>
    `
    )
    .join('');

  const ctaText =
    activeAmount > 0
      ? `Pledge ${symbol}${activeAmount.toLocaleString('en-IN')}${
          state.frequency === 'monthly' ? '/mo' : ''
        }`
      : 'Choose Amount';

  container.innerHTML = `
    <div class="donation-panel">
      <div class="dp-header">
        <h3 class="dp-title">Make a Pledge</h3>
        <div class="dp-controls-right">
          <button
            type="button"
            class="chime-toggle-btn ${state.soundEnabled ? 'is-on' : ''}"
            data-toggle-chime
            aria-pressed="${state.soundEnabled}"
            title="Toggle soft chime"
          >
            ♪ ${state.soundEnabled ? 'On' : 'Chime'}
          </button>
          <div class="currency-switch" role="group" aria-label="Currency">
            ${Object.keys(CURRENCIES)
              .map(
                (code) => `
              <button
                type="button"
                class="currency-btn ${state.currency === code ? 'is-active' : ''}"
                data-currency="${code}"
              >
                ${CURRENCIES[code].symbol} ${code}
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="frequency-tabs" role="tablist" aria-label="Frequency">
        <button
          type="button"
          role="tab"
          aria-selected="${state.frequency === 'one-time'}"
          class="freq-tab ${state.frequency === 'one-time' ? 'is-active' : ''}"
          data-frequency="one-time"
        >
          Give Once
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="${state.frequency === 'monthly'}"
          class="freq-tab ${state.frequency === 'monthly' ? 'is-active' : ''}"
          data-frequency="monthly"
        >
          Monthly
        </button>
      </div>

      <div class="cause-pills">${causePillsHtml}</div>

      <div class="amount-grid">${amountCardsHtml}</div>

      <!-- Tactile, Pleasurable Value Stage -->
      <div class="value-stage">
        <div class="sparkle-layer" aria-hidden="true"></div>

        <div class="big-amount-box">
          <span class="big-symbol" aria-hidden="true">${symbol}</span>
          <input
            type="text"
            inputmode="numeric"
            class="custom-amount-input"
            placeholder="Amount"
            aria-label="Donation amount in ${state.currency}"
            value="${activeAmount > 0 ? activeAmount : ''}"
          />
          ${
            state.frequency === 'monthly'
              ? '<span class="custom-suffix">/mo</span>'
              : ''
          }
        </div>

        <div class="nudge-row">
          <div class="nudge-group">${nudgesHtml}</div>
          <span class="learners-pill">
            ${
              info.learners > 0
                ? `≈ ${info.learners} ${info.learners === 1 ? 'learner' : 'learners'}`
                : 'Pick amount'
            }
          </span>
        </div>

        <div class="slider-wrap">
          <input
            type="range"
            class="impact-slider"
            min="0"
            max="${currencyData.sliderMax}"
            step="${currencyData.sliderStep}"
            value="${Math.min(activeAmount, currencyData.sliderMax)}"
            aria-label="Adjust donation amount"
          />
        </div>
      </div>

      <div class="impact-preview-box" aria-live="polite">
        <p class="impact-preview-text">
          <strong>${
            activeAmount > 0
              ? `${symbol}${activeAmount.toLocaleString('en-IN')}${
                  state.frequency === 'monthly' ? '/mo' : ''
                }: `
              : ''
          }</strong>${escapeHtml(getImpactCopy())}
        </p>
      </div>

      <button
        type="button"
        class="btn btn-sun btn-lg dp-submit-btn"
        data-proceed-step="${nextStep}"
        ${!activeAmount || activeAmount <= 0 ? 'disabled' : ''}
      >
        <span class="cta-label-text">${escapeHtml(ctaText)}</span>
        <span aria-hidden="true">→</span>
      </button>

      <p class="dp-reassurance">UI Preview • No card required</p>
    </div>
  `;

  const chimeBtn = container.querySelector('[data-toggle-chime]');
  if (chimeBtn) {
    chimeBtn.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      if (state.soundEnabled) playDelightChime(2);
      syncAllPanels();
    });
  }

  container.querySelectorAll('[data-currency]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-currency');
      state.currency = code;
      state.customAmount = '';
      const popular = CURRENCIES[code].amounts.find((a) => a.popular);
      state.amount = popular ? popular.value : CURRENCIES[code].amounts[1].value;
      playDelightChime(2);
      syncAllPanels();
    });
  });

  container.querySelectorAll('[data-frequency]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.frequency = btn.getAttribute('data-frequency');
      playDelightChime(state.frequency === 'monthly' ? 3 : 1);
      syncAllPanels();
    });
  });

  container.querySelectorAll('[data-cause-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.causeId = btn.getAttribute('data-cause-id');
      playDelightChime(1);
      syncAllPanels();
    });
  });

  container.querySelectorAll('[data-preset-amount]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.customAmount = '';
      state.amount = Number(btn.getAttribute('data-preset-amount'));
      playDelightChime(getGrowthLevel(state.amount).lvl);
      syncAllLivePanels({ triggerCelebration: true });
    });
  });

  container.querySelectorAll('[data-nudge-val]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.getAttribute('data-nudge-val'));
      const next = getActiveAmount() + delta;
      state.customAmount = String(next);
      state.amount = next;
      playDelightChime(getGrowthLevel(next).lvl);
      syncAllLivePanels({ triggerCelebration: true });
    });
  });

  const customInput = container.querySelector('.custom-amount-input');
  if (customInput) {
    customInput.addEventListener('input', (e) => {
      const prevLvl = getGrowthLevel(getActiveAmount()).lvl;
      const cleaned = e.target.value.replace(/[^0-9]/g, '');
      if (e.target.value !== cleaned) e.target.value = cleaned;
      state.customAmount = cleaned;
      if (cleaned !== '') state.amount = Number(cleaned);
      const nextLvl = getGrowthLevel(getActiveAmount()).lvl;
      if (nextLvl > prevLvl) playDelightChime(nextLvl);

      syncAllLivePanels({
        triggerCelebration: nextLvl > prevLvl || cleaned.length > 0,
        sourceInput: e.target,
      });
    });
  }

  const sliderEl = container.querySelector('.impact-slider');
  if (sliderEl) {
    sliderEl.addEventListener('input', (e) => {
      const prevLvl = getGrowthLevel(getActiveAmount()).lvl;
      const val = Number(e.target.value);
      state.customAmount = String(val);
      state.amount = val;
      const nextLvl = getGrowthLevel(val).lvl;
      if (nextLvl > prevLvl) playDelightChime(nextLvl);
      syncAllLivePanels({ triggerCelebration: nextLvl > prevLvl });
    });
  }

  const proceedBtn = container.querySelector('[data-proceed-step]');
  if (proceedBtn) {
    proceedBtn.addEventListener('click', () => {
      if (!getActiveAmount()) return;
      playDelightChime(4);
      openModal(Number(proceedBtn.getAttribute('data-proceed-step')));
    });
  }
}

function syncAllLivePanels({ triggerCelebration = false, sourceInput = null } = {}) {
  [
    document.getElementById('hero-donation-mount'),
    document.getElementById('modal-panel-mount'),
  ]
    .filter(Boolean)
    .forEach((root) => {
      updatePanelLiveState(root, { triggerCelebration, sourceInput });
    });
}

function syncAllPanels() {
  const heroMount = document.getElementById('hero-donation-mount');
  if (heroMount) renderDonationPanel(heroMount, { nextStep: 2 });
  if (state.modalOpen && state.modalStep === 1) renderModalBody();
}

function updateModalStepPills() {
  document.querySelectorAll('[data-step-pill]').forEach((el) => {
    const stepNum = Number(el.getAttribute('data-step-pill'));
    el.classList.toggle('is-done', state.modalStep >= stepNum);
  });
}

function renderModalBody(snapshot = null) {
  const body = document.getElementById('modal-body');
  if (!body) return;
  updateModalStepPills();

  const activeAmount = getActiveAmount();
  const symbol = CURRENCIES[state.currency].symbol;
  const cause = getCauseObj();

  if (state.modalStep === 1) {
    body.innerHTML = '<div id="modal-panel-mount"></div>';
    renderDonationPanel(document.getElementById('modal-panel-mount'), {
      nextStep: 2,
    });
    return;
  }

  if (state.modalStep === 2) {
    body.innerHTML = `
      <form class="modal-step-form" id="pledge-details-form" novalidate>
        <button type="button" class="back-link-btn" id="modal-back-step1">
          ← Edit (${symbol}${activeAmount.toLocaleString('en-IN')})
        </button>

        <div class="modal-summary-banner">
          <div>
            <p class="summary-main">
              ${symbol}${activeAmount.toLocaleString('en-IN')}
              <span>(${state.frequency === 'monthly' ? 'Monthly' : 'One-Time'})</span>
            </p>
            <p class="summary-cause">${escapeHtml(cause.title)}</p>
          </div>
          <span class="badge badge-sun">UI Preview</span>
        </div>

        <div class="form-grid">
          <div class="form-field">
            <label for="donor-name">Name <span class="req">*</span></label>
            <input id="donor-name" type="text" placeholder="Your name" required />
          </div>
          <div class="form-field">
            <label for="donor-email">Email (optional)</label>
            <input id="donor-email" type="email" placeholder="you@example.com" />
          </div>
        </div>

        <p class="form-error" id="pledge-error" hidden role="alert"></p>

        <button type="submit" class="btn btn-sun btn-lg modal-full-cta">
          Confirm Pledge (${symbol}${activeAmount.toLocaleString('en-IN')})
        </button>
      </form>
    `;

    document.getElementById('modal-back-step1').addEventListener('click', () => {
      state.modalStep = 1;
      renderModalBody();
    });

    document
      .getElementById('pledge-details-form')
      .addEventListener('submit', (e) => {
        e.preventDefault();
        const nameVal = document.getElementById('donor-name').value.trim();
        const errorEl = document.getElementById('pledge-error');

        if (!nameVal) {
          errorEl.textContent = 'Please enter your name.';
          errorEl.hidden = false;
          document.getElementById('donor-name').focus();
          return;
        }

        const refId = `US-${Math.floor(100000 + Math.random() * 900000)}`;
        playDelightChime(5);
        state.modalStep = 3;
        renderModalBody({
          id: refId,
          name: nameVal,
          amountText: `${symbol}${activeAmount.toLocaleString('en-IN')}`,
          frequency: state.frequency === 'monthly' ? 'Monthly' : 'One-time',
          cause: cause.title,
        });
      });
    return;
  }

  if (state.modalStep === 3 && snapshot) {
    body.innerHTML = `
      <div class="pledge-success-view">
        <div class="success-icon-wrap" aria-hidden="true">✓</div>
        <h3>Thank You, ${escapeHtml(snapshot.name)}!</h3>
        <p class="success-subtext">Simulated pledge recorded for Uyara Sei.</p>

        <div class="pledge-receipt-card">
          <div class="receipt-row">
            <span>Reference</span>
            <strong>${escapeHtml(snapshot.id)}</strong>
          </div>
          <div class="receipt-row">
            <span>Pledge</span>
            <strong>${escapeHtml(snapshot.amountText)} (${escapeHtml(snapshot.frequency)})</strong>
          </div>
          <div class="receipt-row">
            <span>Focus</span>
            <strong>${escapeHtml(snapshot.cause)}</strong>
          </div>
          <div class="receipt-row">
            <span>Helpline</span>
            <strong><a href="tel:+919150030069" class="inline-tel-link">91500 30069</a></strong>
          </div>
        </div>

        <button type="button" class="btn btn-sun modal-full-cta" id="modal-done-btn">Done</button>
      </div>
    `;

    document.getElementById('modal-done-btn').addEventListener('click', closeModal);
  }
}

function openModal(step = 1, options = {}) {
  if (options.causeId) state.causeId = options.causeId;
  if (options.suggestedINR && state.currency === 'INR') {
    state.customAmount = '';
    state.amount = options.suggestedINR;
  }
  state.modalStep = step;
  state.modalOpen = true;
  syncAllPanels();

  const backdrop = document.getElementById('donate-modal');
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  renderModalBody();
}

function closeModal() {
  state.modalOpen = false;
  const backdrop = document.getElementById('donate-modal');
  backdrop.hidden = true;
  document.body.style.overflow = '';
}

document.addEventListener('DOMContentLoaded', () => {
  syncAllPanels();

  document.querySelectorAll('[data-open-donate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const causeId = btn.getAttribute('data-cause');
      const suggestedINR = Number(btn.getAttribute('data-amount-inr')) || undefined;
      openModal(1, { causeId, suggestedINR });
    });
  });

  const modalBackdrop = document.getElementById('donate-modal');
  document
    .getElementById('modal-close-btn')
    .addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.modalOpen) closeModal();
  });

  const menuBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  menuBtn.addEventListener('click', () => {
    const isOpen = !drawer.hidden;
    drawer.hidden = isOpen;
    menuBtn.setAttribute('aria-expanded', String(!isOpen));
  });
  drawer.querySelectorAll('a, button').forEach((el) => {
    el.addEventListener('click', () => {
      drawer.hidden = true;
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  const dock = document.getElementById('floating-dock');
  let footerVisible = false;

  const updateDock = () => {
    dock.hidden = window.scrollY <= 380 || footerVisible;
  };

  if ('IntersectionObserver' in window) {
    const footerEl = document.querySelector('.site-footer');
    if (footerEl) {
      const observer = new IntersectionObserver(
        (entries) => {
          footerVisible = entries[0]?.isIntersecting || false;
          updateDock();
        },
        { threshold: 0.08 }
      );
      observer.observe(footerEl);
    }
  }

  window.addEventListener('scroll', updateDock, { passive: true });
  updateDock();
});
