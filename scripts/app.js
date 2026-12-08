import { CURRENCIES, CAUSE_OPTIONS, INITIAL_SUPPORTERS } from './ngoData.js';

const state = {
  currency: 'INR',
  frequency: 'one-time',
  amount: 1500,
  customAmount: '',
  causeId: 'general',
  soundEnabled: false,
  modalOpen: false,
  modalStep: 1,
  supporters: [...INITIAL_SUPPORTERS],
};

let audioCtx = null;

function playDelightChime(level = 1) {
  if (!state.soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    // Warm pentatonic frequencies (C5, D5, E5, G5, A5, C6)
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const baseFreq = scale[Math.min(level, scale.length - 1)];
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  } catch {
    // Ignore audio errors if blocked by browser policy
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

function getGrowthLevelInfo(activeAmount) {
  const milestones = CURRENCIES[state.currency].milestones;
  let unlockedCount = 0;
  milestones.forEach((m) => {
    if (activeAmount >= m.threshold) unlockedCount += 1;
  });

  const labels = [
    'Ready to Spark Growth',
    'Level 1 • Growth Spark',
    'Level 2 • Steady Rise',
    'Level 3 • Skill Accelerator',
    'Level 4 • Success Catalyst',
  ];

  const maxVal = CURRENCIES[state.currency].sliderMax;
  const pct =
    activeAmount <= 0
      ? 0
      : Math.min(100, Math.max(6, Math.round((activeAmount / maxVal) * 100)));

  const unitCost = CURRENCIES[state.currency].unitCost;
  const learnersHelped =
    activeAmount > 0 ? Math.max(1, Math.round(activeAmount / unitCost)) : 0;

  return {
    unlockedCount,
    label: labels[unlockedCount] || labels[labels.length - 1],
    percent: pct,
    learnersHelped,
  };
}

function getImpactCopy() {
  const activeAmount = getActiveAmount();
  const currencyData = CURRENCIES[state.currency];
  const cause = getCauseObj();

  if (!activeAmount || activeAmount <= 0) {
    return 'Enter or slide to any amount to watch your support unlock milestones.';
  }

  const matched = currencyData.amounts.find((t) => t.value === activeAmount);
  if (matched) return matched.impact;

  const base = state.currency === 'INR' ? 1500 : 35;
  if (activeAmount >= base * 4) {
    return `Transforms an entire group of learners with mentorship & career readiness under ${cause.short}.`;
  }
  if (activeAmount >= base * 2) {
    return `Accelerates long-term mentorship & skill readiness for multiple learners under ${cause.short}.`;
  }
  if (activeAmount >= base) {
    return `Provides meaningful structured growth support under ${cause.short}.`;
  }
  return `Every contribution combines with our community pool to uplift learners in ${cause.short}.`;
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
    const size = 6 + Math.floor(Math.random() * 6);
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${12 + Math.random() * 76}%`;
    dot.style.bottom = `${18 + Math.random() * 44}%`;
    dot.style.background = colors[i % colors.length];
    dot.style.animationDelay = `${Math.random() * 0.12}s`;
    layer.appendChild(dot);
    setTimeout(() => dot.remove(), 950);
  }
}

function updatePanelLiveState(panelRoot, { triggerCelebration = false, sourceInput = null } = {}) {
  const currencyData = CURRENCIES[state.currency];
  const activeAmount = getActiveAmount();
  const symbol = currencyData.symbol;
  const levelInfo = getGrowthLevelInfo(activeAmount);

  // Sync preset selection cards
  panelRoot.querySelectorAll('[data-preset-amount]').forEach((card) => {
    const val = Number(card.getAttribute('data-preset-amount'));
    const selected = state.customAmount === '' && state.amount === val;
    card.classList.toggle('is-selected', selected);
    card.setAttribute('aria-pressed', String(selected));
  });

  // Sync input value without breaking active cursor
  const inputEl = panelRoot.querySelector('.custom-amount-input');
  if (inputEl && inputEl !== sourceInput) {
    inputEl.value = activeAmount > 0 ? String(activeAmount) : '';
  }

  // Subtle pop animation on the big amount box
  const bigBox = panelRoot.querySelector('.big-amount-box');
  if (bigBox && triggerCelebration) {
    bigBox.classList.remove('is-pop');
    void bigBox.offsetWidth;
    bigBox.classList.add('is-pop');
    setTimeout(() => bigBox.classList.remove('is-pop'), 180);
  }

  // Sync range slider
  const sliderEl = panelRoot.querySelector('.impact-slider');
  if (sliderEl) {
    sliderEl.value = String(Math.min(activeAmount, currencyData.sliderMax));
  }

  // Sync Learners pill
  const learnersEl = panelRoot.querySelector('.learners-pill');
  if (learnersEl) {
    learnersEl.textContent =
      levelInfo.learnersHelped > 0
        ? `≈ ${levelInfo.learnersHelped} ${
            levelInfo.learnersHelped === 1 ? 'learner' : 'learners'
          } uplifted`
        : 'Pick a value';
  }

  // Sync Growth Level meter + Sun orb glow
  const levelLabelEl = panelRoot.querySelector('.growth-level-text');
  if (levelLabelEl) levelLabelEl.textContent = levelInfo.label;

  const pctTextEl = panelRoot.querySelector('.growth-percent-text');
  if (pctTextEl) {
    pctTextEl.textContent =
      activeAmount > currencyData.sliderMax
        ? '100%+ Max Boost!'
        : `${levelInfo.percent}%`;
  }

  const fillEl = panelRoot.querySelector('.growth-fill');
  if (fillEl) fillEl.style.width = `${levelInfo.percent}%`;

  const sunOrb = panelRoot.querySelector('.sun-orb');
  if (sunOrb) {
    const glow = 3 + levelInfo.unlockedCount * 3;
    sunOrb.style.boxShadow = `0 0 0 ${glow}px rgba(250, 204, 21, 0.35)`;
    sunOrb.style.transform = `scale(${1 + levelInfo.unlockedCount * 0.06})`;
  }

  // Sync Milestone unlock chips
  panelRoot.querySelectorAll('[data-milestone-threshold]').forEach((chip) => {
    const threshold = Number(chip.getAttribute('data-milestone-threshold'));
    chip.classList.toggle('is-unlocked', activeAmount >= threshold);
  });

  // Sync dynamic impact message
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

  // Sync submit button
  const submitBtn = panelRoot.querySelector('[data-proceed-step]');
  if (submitBtn) {
    submitBtn.disabled = !activeAmount || activeAmount <= 0;
    const labelSpan = submitBtn.querySelector('.cta-label-text');
    if (labelSpan) {
      labelSpan.textContent =
        activeAmount > 0
          ? `Pledge ${symbol}${activeAmount.toLocaleString('en-IN')}${
              state.frequency === 'monthly' ? '/month' : ''
            }`
          : 'Choose an Amount';
    }
  }

  if (triggerCelebration) {
    emitSparkles(panelRoot, 6 + levelInfo.unlockedCount * 2);
  }
}

function renderDonationPanel(container, { compact = false, nextStep = 2 } = {}) {
  const currencyData = CURRENCIES[state.currency];
  const activeAmount = getActiveAmount();
  const symbol = currencyData.symbol;
  const levelInfo = getGrowthLevelInfo(activeAmount);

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
          ${tier.popular ? '<span class="popular-tag">Most Chosen</span>' : ''}
          <span class="amount-value">${symbol}${tier.value.toLocaleString('en-IN')}</span>
          <span class="amount-tier-name">${escapeHtml(tier.label)}</span>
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

  const milestonesHtml = currencyData.milestones
    .map(
      (m) => `
      <div
        class="milestone-chip ${activeAmount >= m.threshold ? 'is-unlocked' : ''}"
        data-milestone-threshold="${m.threshold}"
      >
        <span class="milestone-check" aria-hidden="true">✓</span>
        <span>${escapeHtml(m.title)}</span>
      </div>
    `
    )
    .join('');

  const ctaText =
    activeAmount > 0
      ? `Pledge ${symbol}${activeAmount.toLocaleString('en-IN')}${
          state.frequency === 'monthly' ? '/month' : ''
        }`
      : 'Choose an Amount';

  container.innerHTML = `
    <div class="donation-panel ${compact ? 'is-compact' : ''}">
      <div class="dp-header">
        <div>
          <span class="badge badge-blue">Direct Growth Support</span>
          <h3 class="dp-title">${compact ? 'Spark Someone’s Rise Today' : 'Choose Your Impact'}</h3>
        </div>
        <div class="dp-controls-right">
          <button
            type="button"
            class="chime-toggle-btn ${state.soundEnabled ? 'is-on' : ''}"
            data-toggle-chime
            aria-pressed="${state.soundEnabled}"
            title="Toggle gentle harmonic chime when adjusting amount"
          >
            ♪ ${state.soundEnabled ? 'Chime On' : 'Chime'}
          </button>
          <div class="currency-switch" role="group" aria-label="Select currency">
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

      <div class="frequency-tabs" role="tablist" aria-label="Donation frequency">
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
          Monthly Growth Partner
          <span class="freq-pill">2x Impact</span>
        </button>
      </div>

      <div class="dp-section">
        <span class="dp-label">Direct your support to:</span>
        <div class="cause-pills">${causePillsHtml}</div>
      </div>

      <div class="dp-section">
        <span class="dp-label">Pick a tier or shape your own gift:</span>
        <div class="amount-grid">${amountCardsHtml}</div>

        <!-- Tactile, Joyful Value Builder Stage -->
        <div class="value-stage">
          <div class="sparkle-layer" aria-hidden="true"></div>

          <div class="big-amount-box">
            <span class="big-symbol" aria-hidden="true">${symbol}</span>
            <input
              type="text"
              inputmode="numeric"
              class="custom-amount-input"
              placeholder="Enter any amount"
              aria-label="Donation amount in ${state.currency}"
              value="${activeAmount > 0 ? activeAmount : ''}"
            />
            ${
              state.frequency === 'monthly'
                ? '<span class="custom-suffix">/ month</span>'
                : ''
            }
          </div>

          <div class="nudge-row">
            <div class="nudge-group">
              ${nudgesHtml}
            </div>
            <span class="learners-pill">
              ${
                levelInfo.learnersHelped > 0
                  ? `≈ ${levelInfo.learnersHelped} ${
                      levelInfo.learnersHelped === 1 ? 'learner' : 'learners'
                    } uplifted`
                  : 'Pick a value'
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
              aria-label="Slide to adjust your donation impact"
            />
          </div>

          <div class="growth-meter-card">
            <div class="growth-meter-top">
              <span class="growth-level-label">
                <span class="sun-orb" aria-hidden="true"></span>
                <span class="growth-level-text">${escapeHtml(levelInfo.label)}</span>
              </span>
              <span class="growth-percent-text">${levelInfo.percent}%</span>
            </div>
            <div class="growth-track">
              <div class="growth-fill" style="width: ${levelInfo.percent}%"></div>
            </div>
            <div class="milestone-chips">
              ${milestonesHtml}
            </div>
          </div>
        </div>
      </div>

      <div class="impact-preview-box" aria-live="polite">
        <div class="impact-preview-dot" aria-hidden="true"></div>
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

      <p class="dp-reassurance">
        UI Demo Preview • No payment gateway or card required
      </p>
    </div>
  `;

  // Wire panel interactions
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
      const lvl = getGrowthLevelInfo(state.amount).unlockedCount;
      playDelightChime(lvl);
      syncAllLivePanels({ triggerCelebration: true });
    });
  });

  container.querySelectorAll('[data-nudge-val]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.getAttribute('data-nudge-val'));
      const current = getActiveAmount();
      const next = current + delta;
      state.customAmount = String(next);
      state.amount = next;
      const lvl = getGrowthLevelInfo(next).unlockedCount;
      playDelightChime(lvl);
      syncAllLivePanels({ triggerCelebration: true });
    });
  });

  const customInput = container.querySelector('.custom-amount-input');
  if (customInput) {
    customInput.addEventListener('input', (e) => {
      const prevLevel = getGrowthLevelInfo(getActiveAmount()).unlockedCount;
      const cleaned = e.target.value.replace(/[^0-9]/g, '');
      if (e.target.value !== cleaned) {
        e.target.value = cleaned;
      }
      state.customAmount = cleaned;
      if (cleaned !== '') {
        state.amount = Number(cleaned);
      }
      const nextLevel = getGrowthLevelInfo(getActiveAmount()).unlockedCount;
      const crossedMilestone = nextLevel > prevLevel;
      if (crossedMilestone) playDelightChime(nextLevel);

      syncAllLivePanels({
        triggerCelebration: crossedMilestone || cleaned.length > 0,
        sourceInput: e.target,
      });
    });
  }

  const sliderEl = container.querySelector('.impact-slider');
  if (sliderEl) {
    sliderEl.addEventListener('input', (e) => {
      const prevLevel = getGrowthLevelInfo(getActiveAmount()).unlockedCount;
      const val = Number(e.target.value);
      state.customAmount = String(val);
      state.amount = val;
      const nextLevel = getGrowthLevelInfo(val).unlockedCount;
      const crossed = nextLevel > prevLevel;
      if (crossed) playDelightChime(nextLevel);
      syncAllLivePanels({ triggerCelebration: crossed });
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

function getAllPanelContainers() {
  return [
    document.getElementById('hero-donation-mount'),
    document.getElementById('full-donation-mount'),
    document.getElementById('modal-panel-mount'),
  ].filter(Boolean);
}

function syncAllLivePanels({ triggerCelebration = false, sourceInput = null } = {}) {
  getAllPanelContainers().forEach((panelRoot) => {
    updatePanelLiveState(panelRoot, { triggerCelebration, sourceInput });
  });
}

function renderSupportersFeed() {
  const listEl = document.getElementById('supporters-feed');
  if (!listEl) return;

  listEl.innerHTML = state.supporters
    .slice(0, 4)
    .map(
      (sup) => `
      <div class="supporter-item">
        <div class="supporter-avatar" aria-hidden="true">${escapeHtml(
          sup.name.charAt(0).toUpperCase()
        )}</div>
        <div class="supporter-body">
          <div class="supporter-top">
            <strong>${escapeHtml(sup.name)}</strong>
            <span class="supporter-amount">${escapeHtml(sup.amountText)} • ${escapeHtml(
        sup.frequency
      )}</span>
          </div>
          <p class="supporter-note">“${escapeHtml(sup.note)}”</p>
          <small class="supporter-meta">${escapeHtml(sup.cause)} • ${escapeHtml(
        sup.timeAgo
      )}</small>
        </div>
      </div>
    `
    )
    .join('');
}

function syncAllPanels() {
  const heroMount = document.getElementById('hero-donation-mount');
  const fullMount = document.getElementById('full-donation-mount');
  if (heroMount) renderDonationPanel(heroMount, { compact: true, nextStep: 2 });
  if (fullMount) renderDonationPanel(fullMount, { compact: false, nextStep: 2 });

  if (state.modalOpen && state.modalStep === 1) {
    renderModalBody();
  }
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
      compact: false,
      nextStep: 2,
    });
    return;
  }

  if (state.modalStep === 2) {
    body.innerHTML = `
      <form class="modal-step-form" id="pledge-details-form" novalidate>
        <button type="button" class="back-link-btn" id="modal-back-step1">
          ← Change amount (${symbol}${activeAmount.toLocaleString('en-IN')} ${
      state.frequency === 'monthly' ? '/ month' : 'once'
    })
        </button>

        <div class="modal-summary-banner">
          <div>
            <span class="summary-eyebrow">Your Selected Pledge</span>
            <p class="summary-main">
              ${symbol}${activeAmount.toLocaleString('en-IN')}
              <span>(${state.frequency === 'monthly' ? 'Monthly' : 'One-Time'})</span>
            </p>
            <p class="summary-cause">For: ${escapeHtml(cause.title)}</p>
          </div>
          <span class="badge badge-sun">UI Preview</span>
        </div>

        <div class="form-grid">
          <div class="form-field">
            <label for="donor-name">Your Full Name <span class="req">*</span></label>
            <input id="donor-name" type="text" placeholder="e.g., Priya Nair" required />
          </div>
          <div class="form-field">
            <label for="donor-email">Email Address (for UI receipt)</label>
            <input id="donor-email" type="email" placeholder="you@example.com" />
          </div>
          <div class="form-field">
            <label for="donor-phone">Phone Number (optional)</label>
            <input id="donor-phone" type="tel" placeholder="e.g., 98765 43210" />
          </div>
          <div class="form-field">
            <label for="donor-note">Words of Encouragement (optional)</label>
            <input id="donor-note" type="text" placeholder="Wishing learners great success!" />
          </div>
        </div>

        <p class="form-error" id="pledge-error" hidden role="alert"></p>

        <div class="ui-only-notice">
          <span>
            <strong>Frontend UI Only:</strong> No payment gateway is connected.
            Submitting records a simulated pledge preview and adds your message to
            the community board.
          </span>
        </div>

        <button type="submit" class="btn btn-sun btn-lg modal-full-cta">
          Complete Simulated Pledge (${symbol}${activeAmount.toLocaleString('en-IN')})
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
        const noteVal = document.getElementById('donor-note').value.trim();
        const errorEl = document.getElementById('pledge-error');

        if (!nameVal) {
          errorEl.textContent =
            'Please enter your name so we can personalize your pledge preview.';
          errorEl.hidden = false;
          document.getElementById('donor-name').focus();
          return;
        }

        const refId = `US-${Math.floor(100000 + Math.random() * 900000)}`;
        const created = {
          id: refId,
          name: nameVal,
          amountText: `${symbol}${activeAmount.toLocaleString('en-IN')}`,
          frequency: state.frequency === 'monthly' ? 'Monthly' : 'One-time',
          cause: cause.title,
          note: noteVal || 'Supporting growth and success with Uyara Sei.',
          timeAgo: 'Just now',
        };

        state.supporters = [created, ...state.supporters];
        renderSupportersFeed();
        playDelightChime(5);
        state.modalStep = 3;
        renderModalBody(created);
      });
    return;
  }

  if (state.modalStep === 3 && snapshot) {
    body.innerHTML = `
      <div class="pledge-success-view">
        <div class="success-icon-wrap" aria-hidden="true">✓</div>
        <span class="badge badge-sun">Pledge Recorded (UI Preview)</span>
        <h3>Thank You, ${escapeHtml(snapshot.name)}!</h3>
        <p class="success-subtext">
          Your simulated pledge helps <strong>Uyara Sei</strong> continue providing
          support for growth and success.
        </p>

        <div class="pledge-receipt-card">
          <div class="receipt-row">
            <span>Reference ID</span>
            <strong>${escapeHtml(snapshot.id)}</strong>
          </div>
          <div class="receipt-row">
            <span>Pledge Amount</span>
            <strong>${escapeHtml(snapshot.amountText)} (${escapeHtml(
      snapshot.frequency
    )})</strong>
          </div>
          <div class="receipt-row">
            <span>Program Focus</span>
            <strong>${escapeHtml(snapshot.cause)}</strong>
          </div>
          <div class="receipt-row">
            <span>Direct Helpline</span>
            <strong><a href="tel:+919150030069" class="inline-tel-link">91500 30069</a></strong>
          </div>
        </div>

        <div class="success-actions">
          <button type="button" class="btn btn-sun" id="modal-done-btn">Back to Uyara Sei</button>
          <button type="button" class="btn btn-outline-blue" id="modal-another-btn">Preview Another Pledge</button>
        </div>
      </div>
    `;

    document.getElementById('modal-done-btn').addEventListener('click', closeModal);
    document
      .getElementById('modal-another-btn')
      .addEventListener('click', () => {
        state.modalStep = 1;
        renderModalBody();
      });
  }
}

function openModal(step = 1, options = {}) {
  if (options.causeId) {
    state.causeId = options.causeId;
  }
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
  renderSupportersFeed();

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
  let bottomSectionVisible = false;

  const updateDock = () => {
    dock.hidden = window.scrollY <= 420 || bottomSectionVisible;
  };

  if ('IntersectionObserver' in window) {
    const bottomTargets = [
      document.getElementById('donate-section'),
      document.querySelector('.site-footer'),
    ].filter(Boolean);

    const visibleSet = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleSet.add(entry.target);
          else visibleSet.delete(entry.target);
        });
        bottomSectionVisible = visibleSet.size > 0;
        updateDock();
      },
      { threshold: 0.08 }
    );
    bottomTargets.forEach((el) => observer.observe(el));
  }

  window.addEventListener('scroll', updateDock, { passive: true });
  updateDock();
});
