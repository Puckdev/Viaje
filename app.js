(() => {
  const config = window.GAME_CONFIG || {};
  const app = document.getElementById('app');
  const state = {
    screen: 'cover',
    chapter: 0,
    openedTimeline: new Set(),
    openedMemories: new Set(),
    quizAnswers: {},
    openedMessages: new Set(),
    openedPlaces: new Set(),
    openedDomino: new Set(),
    secretPhraseOpened: false,
    chosenMessage: '',
    toastTimer: null
  };

  const STORAGE_KEY = 'el-viaje-que-nos-debemos:v1';
  const MUTE_KEY = 'el-viaje-que-nos-debemos:muted';

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        screen: state.screen,
        chapter: state.chapter,
        openedTimeline: [...state.openedTimeline],
        openedMemories: [...state.openedMemories],
        quizAnswers: state.quizAnswers,
        openedMessages: [...state.openedMessages],
        openedPlaces: [...state.openedPlaces],
        openedDomino: [...state.openedDomino],
        secretPhraseOpened: state.secretPhraseOpened,
        chosenMessage: state.chosenMessage
      }));
    } catch (error) { /* sin almacenamiento: el juego sigue funcionando */ }
  }

  function readSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      return data && data.screen === 'game' ? data : null;
    } catch (error) { return null; }
  }

  function restoreSaved(data) {
    state.screen = 'game';
    state.chapter = Math.min(Math.max(Number(data.chapter) || 0, 0), 4);
    state.openedTimeline = new Set(data.openedTimeline || []);
    state.openedMemories = new Set(data.openedMemories || []);
    state.quizAnswers = data.quizAnswers || {};
    state.openedMessages = new Set(data.openedMessages || []);
    state.openedPlaces = new Set(data.openedPlaces || []);
    state.openedDomino = new Set(data.openedDomino || []);
    state.secretPhraseOpened = Boolean(data.secretPhraseOpened);
    state.chosenMessage = data.chosenMessage || '';
  }

  function resetProgress() {
    state.screen = 'cover';
    state.chapter = 0;
    state.openedTimeline.clear();
    state.openedMemories.clear();
    state.quizAnswers = {};
    state.openedMessages.clear();
    state.openedPlaces.clear();
    state.openedDomino.clear();
    state.secretPhraseOpened = false;
    state.chosenMessage = '';
    try { localStorage.removeItem(STORAGE_KEY); } catch (error) { /* nada */ }
  }

  /* Música opcional: solo aparece si config.music tiene una ruta válida. */
  const music = { audio: null, ok: false, muted: false };
  try { music.muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (error) { /* nada */ }

  function setupMusic() {
    if (!config.music || music.audio) return;
    const audio = new Audio(config.music);
    audio.loop = true;
    audio.volume = 0.35;
    audio.addEventListener('canplaythrough', () => { music.ok = true; updateMusicButton(); }, { once: true });
    audio.addEventListener('error', () => { music.ok = false; updateMusicButton(); });
    music.audio = audio;
  }

  function playMusic() {
    if (!music.audio || music.muted) return;
    const attempt = music.audio.play();
    if (attempt && attempt.catch) attempt.catch(() => { /* el navegador pidió otro gesto */ });
  }

  function toggleMusic() {
    music.muted = !music.muted;
    try { localStorage.setItem(MUTE_KEY, music.muted ? '1' : '0'); } catch (error) { /* nada */ }
    if (music.muted) music.audio.pause(); else playMusic();
    updateMusicButton();
  }

  function updateMusicButton() {
    let button = document.getElementById('music-toggle');
    if (!config.music || !music.audio || music.audio.error) { if (button) button.remove(); return; }
    if (!button) {
      button = document.createElement('button');
      button.id = 'music-toggle';
      button.className = 'music-toggle';
      button.type = 'button';
      button.addEventListener('click', toggleMusic);
      document.body.appendChild(button);
    }
    button.textContent = music.muted ? '♪̸' : '♪';
    button.setAttribute('aria-label', music.muted ? 'Activar la música' : 'Silenciar la música');
    button.setAttribute('aria-pressed', String(!music.muted));
  }

  const chapters = [
    { kicker: 'Capítulo 1 · El comienzo', title: 'Antes de ser nosotros' },
    { kicker: 'Capítulo 2 · Alonso Rojas', title: 'Quince días, por fin juntos' },
    { kicker: 'Capítulo 3 · Los caminos', title: 'Nunca fue un camino de un solo sentido' },
    { kicker: 'Capítulo 4 · A pesar de la distancia', title: 'Seguir eligiéndonos' },
    { kicker: 'Capítulo 5 · Nuestro próximo destino', title: 'El viaje que todavía nos debemos' }
  ];

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));

  function routeIllustration() {
    return `
      <svg class="route-art" viewBox="0 0 600 190" role="img" aria-label="Un camino ilustrado une los dos hogares">
        <defs>
          <linearGradient id="pathGradient" x1="0" x2="1"><stop offset="0" stop-color="#d5ac75"/><stop offset="1" stop-color="#d9a5a8"/></linearGradient>
          <filter id="softGlow"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <path d="M76 111 C164 12 232 182 316 94 S454 16 524 105" fill="none" stroke="url(#pathGradient)" stroke-width="2.5" stroke-dasharray="5 9" stroke-linecap="round" opacity=".95"/>
        <path d="M76 111 C164 12 232 182 316 94 S454 16 524 105" fill="none" stroke="#e9c58a" stroke-width="14" opacity=".06" filter="url(#softGlow)"/>
        <g transform="translate(76 111)">
          <circle r="25" fill="#e9c58a" opacity=".12"/><circle r="15" fill="#171b2d" stroke="#e9c58a" stroke-width="1.5"/>
          <path d="M-7 3h14v-7h-14zM-5 -6h10v2H-5zM-9 3v3h18V3" fill="none" stroke="#e9c58a" stroke-width="1.5" stroke-linejoin="round"/>
          <circle cx="-5" cy="6" r="1.6" fill="#e9c58a"/><circle cx="5" cy="6" r="1.6" fill="#e9c58a"/>
        </g>
        <g transform="translate(524 105)">
          <circle r="25" fill="#dca2a6" opacity=".12"/><circle r="15" fill="#171b2d" stroke="#dca2a6" stroke-width="1.5"/>
          <path d="M-9 1l9-8 9 8v8h-18zM-3 9V3h6v6" fill="none" stroke="#dca2a6" stroke-width="1.5" stroke-linejoin="round"/>
        </g>
        <g fill="#f4dfbc" opacity=".8"><circle cx="170" cy="46" r="2"/><circle cx="276" cy="142" r="1.7"/><circle cx="418" cy="50" r="2"/><path d="M365 19l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M222 21l1.5 3.5L227 26l-3.5 1.5L222 31l-1.5-3.5L217 26l3.5-1.5z"/></g>
        <g transform="translate(297 89)"><circle r="17" fill="#dca2a6" opacity=".13"/><path d="M0 9s-10-6-10-12a5 5 0 019-3 5 5 0 019 3C8 3 0 9 0 9z" fill="#dca2a6"/></g>
      </svg>`;
  }

  function renderCover() {
    const saved = readSaved();
    app.innerHTML = `
      <section class="hero-screen" aria-label="Portada del juego">
        <div class="hero-card">
          <div class="eyebrow">Una historia en dos lugares</div>
          <h1 class="hero-title">El viaje que<br><em>todavía nos debemos</em></h1>
          <p class="hero-copy">Bebé, preparé este pequeño viaje para que volvamos a recorrer algunos de nuestros recuerdos. No importa cuántos kilómetros haya entre nosotros: por un ratito, vamos a estar cerquita.</p>
          ${routeIllustration()}
          <div class="route-caption">
            <span><strong>Cartagena</strong>Mi hogar</span>
            <span><strong>Alonso Rojas</strong>Tu hogar</span>
          </div>
          ${saved
            ? `<div class="cover-actions"><button class="primary-btn" id="resume-game">Continuar donde lo dejamos <span aria-hidden="true">→</span></button><button class="quiet-btn" id="start-game">Empezar de nuevo</button></div>`
            : `<button class="primary-btn" id="start-game">Comenzar el viaje <span aria-hidden="true">→</span></button>`}
          <div class="byline">Hecho con cariño por ${esc(config.author || 'Karlen')}, para ti.</div>
        </div>
      </section>
      <div class="footer-note">Hecho para recorrerlo sin prisa · Sin temporizadores ni penalizaciones</div>`;
    document.getElementById('start-game').addEventListener('click', () => {
      resetProgress();
      state.screen = 'game';
      setupMusic();
      playMusic();
      updateMusicButton();
      renderChapter();
    });
    const resume = document.getElementById('resume-game');
    if (resume) resume.addEventListener('click', () => {
      restoreSaved(saved);
      setupMusic();
      playMusic();
      updateMusicButton();
      renderChapter();
    });
  }

  function renderHeader() {
    const total = chapters.length;
    const current = state.chapter + 1;
    return `
      <header class="game-header">
        <div class="brand-mark"><span class="brand-icon">✦</span><span>EL VIAJE QUE TODAVÍA NOS DEBEMOS</span></div>
        <div class="header-actions">
          <span class="chapter-count">${current} / ${total}</span>
          <div class="progress-track" aria-label="Progreso del juego"><div class="progress-fill" style="width:${(current / total) * 100}%"></div></div>
        </div>
      </header>`;
  }

  function renderJourneyProgress() {
    const stops = [
      { x: 42, y: 66, label: 'Cartagena' },
      { x: 180, y: 51, label: 'Primer encuentro' },
      { x: 360, y: 66, label: 'Alonso Rojas' },
      { x: 540, y: 51, label: 'Ida y vuelta' },
      { x: 678, y: 60, label: 'Próximo abrazo' }
    ];
    const captions = [
      'Todo empezó con una amistad, mucho antes de hacer el primer viaje.',
      'El primer viaje: por fin pude estar frente a ti.',
      'Aprendimos a recorrer el camino en ambos sentidos para encontrarnos.',
      'Aunque ahora el camino sea más difícil, seguimos cerca cada día.',
      'Llegamos al destino que todavía nos debemos: volver a abrazarnos.'
    ];
    const active = state.chapter;
    const marker = stops[active];
    const progress = (active / (stops.length - 1)) * 100;
    const path = 'M42 66 C82 13 125 13 180 51 S270 101 360 66 S470 13 540 51 S630 100 678 60';
    const journeySegments = [
      '',
      'M42 66 C82 13 125 13 180 51',
      'M180 51 C235 89 270 101 360 66',
      'M360 66 C450 31 470 13 540 51',
      'M540 51 C610 89 630 100 678 60'
    ];
    const busGraphic = `
      <circle class="bus-halo" r="19"></circle>
      <g transform="translate(-11 -9)">
        <rect x="0" y="2" width="22" height="14" rx="4" fill="#efd09d" stroke="#4b3c3d" stroke-width="1"></rect>
        <rect x="3" y="4" width="6" height="5" rx="1" fill="#555064"></rect>
        <rect x="11" y="4" width="7" height="5" rx="1" fill="#555064"></rect>
        <path d="M2 12h18" stroke="#bd9560" stroke-width="1.5"></path>
        <circle cx="5" cy="17" r="2.5" fill="#f7f2e9" stroke="#4b3c3d" stroke-width="1"></circle>
        <circle cx="17" cy="17" r="2.5" fill="#f7f2e9" stroke="#4b3c3d" stroke-width="1"></circle>
      </g>`;
    const busMarkup = active === 0
      ? `<g class="journey-bus" transform="translate(${marker.x} ${marker.y})" aria-hidden="true">${busGraphic}</g>`
      : `<g class="journey-bus" aria-hidden="true"><animateMotion dur="1.15s" begin="0s" fill="freeze" calcMode="spline" keySplines=".2 .8 .2 1" path="${journeySegments[active]}"></animateMotion>${busGraphic}</g>`;
    const stopMarkup = stops.map((stop, index) => `
      <g class="journey-stop ${index < active ? 'is-complete' : ''} ${index === active ? 'is-current' : ''}" transform="translate(${stop.x} ${stop.y})">
        <circle class="stop-halo" r="13"></circle>
        <circle class="stop-dot" r="5.5"></circle>
      </g>`).join('');
    const labelMarkup = stops.map((stop, index) => `
      <span class="journey-stop-label ${index < active ? 'is-complete' : ''} ${index === active ? 'is-current' : ''}" ${index === active ? 'aria-current="step"' : ''}>${stop.label}</span>`).join('');

    return `
      <section class="journey-progress" aria-label="Recorrido de nuestra historia">
        <div class="journey-progress-heading">
          <span>EL CAMINO ENTRE NOSOTROS</span>
          <strong>Etapa ${active + 1} de ${stops.length}</strong>
        </div>
        <svg class="journey-map" viewBox="0 0 720 112" role="img" aria-label="El recorrido avanza desde Cartagena hasta nuestro próximo abrazo">
          <defs>
            <linearGradient id="journeyGradient" x1="0" x2="1">
              <stop offset="0" stop-color="#e9c58a"></stop>
              <stop offset="1" stop-color="#dca2a6"></stop>
            </linearGradient>
            <filter id="journeyGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3.5" result="blur"></feGaussianBlur>
              <feMerge><feMergeNode in="blur"></feMergeNode><feMergeNode in="SourceGraphic"></feMergeNode></feMerge>
            </filter>
          </defs>
          <path d="${path}" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="9" stroke-linecap="round"></path>
          <path d="${path}" fill="none" stroke="rgba(233,197,138,.20)" stroke-width="2" stroke-dasharray="3 8" stroke-linecap="round"></path>
          <path d="${path}" pathLength="100" fill="none" stroke="url(#journeyGradient)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${Math.max(progress, 0.1)} 100" filter="url(#journeyGlow)"></path>
          ${stopMarkup}
          ${busMarkup}
        </svg>
        <div class="journey-stop-labels">${labelMarkup}</div>
        <p class="journey-caption" aria-live="polite">${captions[active]}</p>
      </section>`;
  }

  function renderNav(hint = 'Tómate tu tiempo.') {
    const isLast = state.chapter === chapters.length - 1;
    return `
      <nav class="bottom-nav" aria-label="Navegación del capítulo">
        <span class="nav-hint">${hint}</span>
        <div style="display:flex;gap:8px;align-items:center">
          ${state.chapter > 0 ? '<button class="quiet-btn" id="prev-chapter">← Anterior</button>' : ''}
          ${!isLast ? `<button class="primary-btn" id="next-chapter">Continuar <span aria-hidden="true">→</span></button>` : '<button class="secondary-btn" id="restart-game">Volver al comienzo ↺</button>'}
        </div>
      </nav>`;
  }

  function wrapChapter(content, hint) {
    const chapter = chapters[state.chapter];
    app.innerHTML = `${renderHeader()}
      ${renderJourneyProgress()}
      <section class="game-panel" aria-labelledby="chapter-heading">
        <div class="chapter-kicker">${chapter.kicker}</div>
        <h1 class="chapter-title" id="chapter-heading">${chapter.title}</h1>
        ${content}
        ${renderNav(hint)}
      </section>
      <div class="footer-note">Una aventura de ${esc(config.author || 'Karlen')} para ${esc(config.recipient || 'Malena')}</div>
      <div class="toast" id="toast" role="status" aria-live="polite"></div>`;
    bindNavigation();
  }

  function goToChapter(index) {
    state.chapter = index;
    renderChapter();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const heading = document.getElementById('chapter-heading');
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
  }

  function bindNavigation() {
    const next = document.getElementById('next-chapter');
    const previous = document.getElementById('prev-chapter');
    const restart = document.getElementById('restart-game');
    if (next) next.addEventListener('click', () => {
      if (!canContinue()) {
        showToast('Descubre primero todos los recuerdos de este capítulo.');
        return;
      }
      goToChapter(Math.min(state.chapter + 1, chapters.length - 1));
    });
    if (previous) previous.addEventListener('click', () => {
      goToChapter(Math.max(0, state.chapter - 1));
    });
    if (restart) restart.addEventListener('click', () => {
      resetProgress();
      renderCover();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function canContinue() {
    switch (state.chapter) {
      case 0: return state.openedTimeline.size === 3 && state.secretPhraseOpened;
      case 1: return state.openedMemories.size === 4 && state.openedDomino.size === 3;
      case 2: return state.openedPlaces.size === 2 && Boolean(state.quizAnswers.q1 && state.quizAnswers.q2);
      case 3: return state.openedMessages.size === 3 && Boolean(state.chosenMessage);
      default: return true;
    }
  }

  function refreshNextState() {
    const next = document.getElementById('next-chapter');
    if (next) {
      const locked = !canContinue();
      next.classList.toggle('is-locked', locked);
      next.setAttribute('aria-disabled', String(locked));
    }
    save();
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  function renderChapterOne() {
    const content = `
      <p class="chapter-intro">Bebé, lo nuestro empezó mucho antes de aquel primer abrazo. Primero fuimos amigos durante años, compartiendo conversaciones y momentos a través de una pantalla. Poco a poco, algo cambió entre nosotros… y un día decidimos averiguar qué pasaría si nos atrevíamos a dar el paso.</p>
      <div class="chapter-callout"><span class="callout-spark">✦</span><span><strong>Volvamos al principio</strong><small>Abre los tres recuerdos. Cada uno guarda una parte de nuestra historia.</small></span></div>
      <div class="section-label">Tres momentos que nos trajeron hasta aquí</div>
      <div class="timeline">
        <button class="timeline-card ${state.openedTimeline.has('friends') ? 'is-open' : ''}" data-timeline="friends" aria-expanded="${state.openedTimeline.has('friends')}">
          <span class="timeline-icon">☏</span><span class="timeline-date">Al principio</span>
          <span class="timeline-title">Primero fuimos amigos</span>
          <span class="timeline-desc">Nos fuimos conociendo conversación a conversación.</span>
          <span class="reveal-text">Antes de llamarte mi novia, ya eras alguien importante para mí. Pasamos años siendo amigos, hablando de nuestras cosas y creando una confianza que, sin saberlo, estaba preparando el camino para algo más.</span>
          <span class="card-tap-hint">Toca para recordar <b>＋</b></span>
        </button>
        <button class="timeline-card ${state.openedTimeline.has('feelings') ? 'is-open' : ''}" data-timeline="feelings" aria-expanded="${state.openedTimeline.has('feelings')}">
          <span class="timeline-icon">♡</span><span class="timeline-date">Con el tiempo</span>
          <span class="timeline-title">Algo empezó a cambiar</span>
          <span class="timeline-desc">La amistad comenzó a sentirse diferente.</span>
          <span class="reveal-text">En algún momento empecé a mirarte de otra manera. Lo que sentíamos fue creciendo hasta que tuvimos que preguntarnos si valía la pena intentarlo. Y vaya que valía la pena, bebé.</span>
          <span class="card-tap-hint">Toca para recordar <b>＋</b></span>
        </button>
        <button class="timeline-card ${state.openedTimeline.has('meeting') ? 'is-open' : ''}" data-timeline="meeting" aria-expanded="${state.openedTimeline.has('meeting')}">
          <span class="timeline-icon">✦</span><span class="timeline-date">${esc(config.firstMeetingDate)}</span>
          <span class="timeline-title">Por fin, frente a frente</span>
          <span class="timeline-desc">Nervios, emoción y un día entero hablando.</span>
          <span class="reveal-text">El ${esc(config.firstMeetingDate)} fui a verte. Después de tantos años hablando detrás de una pantalla, por fin te tenía delante. Estuvimos hablando todo el día, con esos nervios y esa emoción que todavía guardo en el recuerdo. Ese día entendí que quería luchar por nosotros.</span>
          <span class="card-tap-hint">Toca para recordar <b>＋</b></span>
        </button>
      </div>
      <div class="secret-reveal ${state.secretPhraseOpened ? 'is-visible' : ''}" id="secret-reveal">
        <div class="secret-stars">✦　♡　✦</div>
        <p>Y hay algo que no quería dejar fuera de nuestra historia…</p>
        <strong>«Bebé, eres taan linda»</strong>
        <small>Una frase pequeña, pero muy nuestra.</small>
      </div>
      <div class="secret-action-wrap ${state.openedTimeline.size === 3 ? 'is-ready' : ''}" id="secret-action-wrap">
        <button class="secret-action" id="open-secret" ${state.secretPhraseOpened ? 'disabled' : ''}>${state.secretPhraseOpened ? '♡ Mensaje descubierto' : 'Abrir mi pequeño mensaje secreto ♡'}</button>
      </div>
      <p class="photo-note"><span aria-hidden="true">✧</span> No hay prisa. Quédate un momento en cada recuerdo.</p>`;
    wrapChapter(content, 'Abre nuestros tres recuerdos y descubre el mensaje secreto.');
    document.querySelectorAll('[data-timeline]').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.timeline;
        const opening = !button.classList.contains('is-open');
        button.classList.toggle('is-open', opening);
        button.setAttribute('aria-expanded', String(opening));
        if (opening) state.openedTimeline.add(id);
        const action = document.getElementById('secret-action-wrap');
        if (action) action.classList.toggle('is-ready', state.openedTimeline.size === 3);
        refreshNextState();
      });
    });
    const secretButton = document.getElementById('open-secret');
    if (secretButton) secretButton.addEventListener('click', () => {
      if (state.openedTimeline.size < 3) {
        showToast('Primero abre los tres recuerdos, bebé.');
        return;
      }
      state.secretPhraseOpened = true;
      document.getElementById('secret-reveal').classList.add('is-visible');
      secretButton.textContent = '♡ Mensaje descubierto';
      secretButton.disabled = true;
      refreshNextState();
    });
    refreshNextState();
  }

  function photoOrArt(key, emoji, alt = '') {
    const path = config.photos && config.photos[key];
    if (path) return `<div class="memory-art has-photo"><img src="${esc(path)}" alt="${esc(alt)}" loading="lazy" onerror="this.parentNode.classList.remove('has-photo');this.remove()"><span class="memory-emoji" aria-hidden="true">${emoji}</span></div>`;
    return `<div class="memory-art"><span class="memory-emoji" aria-hidden="true">${emoji}</span></div>`;
  }

  const pipPositions = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'];
  const pipPatterns = {
    1: ['e'],
    2: ['a', 'i'],
    3: ['a', 'e', 'i'],
    4: ['a', 'c', 'g', 'i'],
    5: ['a', 'c', 'e', 'g', 'i'],
    6: ['a', 'c', 'd', 'f', 'g', 'i']
  };

  function renderDominoHalf(value) {
    const activePips = pipPatterns[value] || [];
    return `<span class="domino-half" aria-label="${value} puntos"><span class="pip-layout" aria-hidden="true">${pipPositions.map((position) => `<i class="pip ${activePips.includes(position) ? 'is-on' : ''}"></i>`).join('')}</span></span>`;
  }

  function renderChapterTwo() {
    const memories = [
      { id: 'town', key: 'firstDays', emoji: '⌂', title: 'Pasear por tu pueblo', subtitle: 'Alonso Rojas, sin demasiados planes', detail: 'Me acuerdo de recorrer contigo las calles de tu pueblo. No necesitábamos tener un destino ni preparar una gran salida: caminar a tu lado ya era suficiente para que aquel día valiera la pena.' },
      { id: 'canal', key: 'canal', emoji: '≈', title: 'Nuestra escapada al canal', subtitle: 'Ese lugar donde todos se bañaban como en un río', detail: 'Fuimos a aquel canal donde la gente se bañaba como si fuera un río. Puede parecer un recuerdo sencillo, pero para mí forma parte de esos primeros días en los que por fin podía compartir contigo cosas de la vida real.' },
      { id: 'domino', key: 'domino', emoji: '▦', title: 'Las tardes de dominó', subtitle: 'Una partida detrás de la otra', detail: 'También estaban nuestras tardes de dominó. Me gusta pensar en nosotros allí, jugando y pasando el rato, sin necesitar nada más que unas fichas y tenernos cerca.' },
      { id: 'talk', key: 'together', emoji: '☾', title: 'Hablar de cualquier cosa', subtitle: 'Como siempre, pero esta vez juntitos', detail: 'Hablábamos de cualquier cosa durante horas. Ya nos conocíamos de tantas conversaciones, pero qué diferente era poder hacerlo estando uno al lado del otro. No recuerdo cada palabra; sí recuerdo lo bien que se sentía.' }
    ];
    const cards = memories.map((memory) => `
      <button class="memory-btn ${state.openedMemories.has(memory.id) ? 'is-open' : ''}" data-memory="${memory.id}" aria-expanded="${state.openedMemories.has(memory.id)}">
        ${photoOrArt(memory.key, memory.emoji, memory.title)}
        <span class="memory-copy"><strong>${memory.title}</strong><small>${memory.subtitle}</small><span class="memory-detail">${memory.detail}</span><span class="memory-open-hint">${state.openedMemories.has(memory.id) ? 'Recuerdo abierto ✓' : 'Descubrir recuerdo ↗'}</span></span>
      </button>`).join('');
    const dominoes = [
      { id: 'd1', left: 2, right: 5, reveal: 'Un paseo sin prisa, contigo.' },
      { id: 'd2', left: 5, right: 1, reveal: 'Una tarde de dominó que todavía recuerdo.' },
      { id: 'd3', left: 1, right: 6, reveal: 'Quince días que guardo con muchísimo cariño.' }
    ];
    const dominoHtml = dominoes.map((tile) => `
      <button class="domino-tile ${state.openedDomino.has(tile.id) ? 'is-flipped' : ''}" data-domino="${tile.id}" aria-label="Ficha de dominó con ${tile.left} y ${tile.right} puntos">
        <span class="domino-face">${renderDominoHalf(tile.left)}<i class="domino-divider"></i>${renderDominoHalf(tile.right)}</span>
        <span class="domino-reveal">${tile.reveal}</span>
      </button>`).join('');
    const content = `
      <p class="chapter-intro">El ${esc(config.firstMeetingDate)} fui a tu casa y, como vivíamos tan lejos, me quedé contigo durante ${esc(config.firstVisitLength)}. Quince días para descubrir cómo era compartir la rutina, los paseos y hasta los ratos en los que no hacíamos nada especial. Quiero volver a esos días contigo.</p>
      <div class="memory-counter"><span>Álbum de nuestros primeros días</span><strong id="memory-count">${state.openedMemories.size} / 4 recuerdos</strong></div>
      <div class="memory-grid">${cards}</div>
      <div class="domino-scene">
        <div class="domino-heading"><span class="domino-icon">▦</span><span><strong>Una tarde de dominó</strong><small>Y un pequeño secreto escondido en las fichas…</small></span></div>
        <p>Toca las tres fichas para darles la vuelta. Cada una guarda una parte de aquellos quince días.</p>
        <div class="domino-row">${dominoHtml}</div>
        <div class="domino-progress" id="domino-progress">${state.openedDomino.size} de 3 fichas descubiertas</div>
      </div>`;
    wrapChapter(content, 'Abre los cuatro recuerdos y las tres fichas de dominó.');
    document.querySelectorAll('[data-memory]').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.memory;
        const opening = !button.classList.contains('is-open');
        button.classList.toggle('is-open', opening);
        button.setAttribute('aria-expanded', String(opening));
        if (opening) state.openedMemories.add(id);
        const hint = button.querySelector('.memory-open-hint');
        if (hint && opening) hint.textContent = 'Recuerdo abierto ✓';
        const count = document.getElementById('memory-count');
        if (count) count.textContent = `${state.openedMemories.size} / 4 recuerdos`;
        refreshNextState();
      });
    });
    document.querySelectorAll('[data-domino]').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.domino;
        if (!state.openedDomino.has(id)) state.openedDomino.add(id);
        button.classList.add('is-flipped');
        const progress = document.getElementById('domino-progress');
        if (progress) progress.textContent = `${state.openedDomino.size} de 3 fichas descubiertas`;
        refreshNextState();
      });
    });
    refreshNextState();
  }

  function quizSpecs() {
    return {
      q1: {
        question: '¿Qué día fui a verte por primera vez en persona?',
        answers: [
          { value: '31-julio', label: esc(config.firstMeetingDate) },
          { value: '1-agosto', label: '1 de agosto de 2023' },
          { value: 'otro', label: 'Una fecha diferente' }
        ],
        correct: '31-julio',
        feedback: { '31-julio': `¡Sí! El ${esc(config.firstMeetingDate)}. Ese día por fin estuvimos frente a frente.` },
        retry: 'Casi, bebé. Prueba otra vez; este viaje no tiene prisa.'
      },
      q2: {
        question: '¿Quién hacía los viajes para que pudiéramos vernos?',
        answers: [
          { value: 'karlen', label: 'Casi siempre yo' },
          { value: 'malena', label: 'Casi siempre tú' },
          { value: 'ambos', label: 'Los dos, nos turnábamos' }
        ],
        correct: 'ambos',
        acceptAny: true,
        feedback: {
          ambos: 'Exactamente, bebé. A veces iba yo y otras veces venías tú. Siempre buscábamos la manera.',
          karlen: 'Es verdad que muchas veces fui yo, pero tú también venías a verme. Nos turnábamos, bebé: siempre buscábamos la manera.',
          malena: 'Es verdad que muchas veces viniste tú, pero yo también fui a verte. Nos turnábamos, bebé: siempre buscábamos la manera.'
        }
      }
    };
  }

  function renderQuizQuestion(id) {
    const spec = quizSpecs()[id];
    const selected = state.quizAnswers[id];
    return `
      <div class="quiz-box" data-quiz="${id}">
        <p class="quiz-question">${spec.question}</p>
        <div class="choice-list">
          ${spec.answers.map((answer) => `<button class="choice-btn ${selected === answer.value ? 'correct' : ''}" data-answer="${esc(answer.value)}" ${selected ? 'disabled' : ''}>${answer.label}</button>`).join('')}
        </div>
        <div class="quiz-feedback" aria-live="polite">${selected ? spec.feedback[selected] : 'Elige la respuesta que recuerdes.'}</div>
      </div>`;
  }

  function renderGallery() {
    const items = Array.isArray(config.gallery) ? config.gallery.filter((item) => item && item.src) : [];
    if (!items.length) return '';
    const figures = items.map((item) => `
        <figure class="gallery-item">
          <img src="${esc(item.src)}" alt="${esc(item.alt || item.caption || 'Una foto de nosotros')}" loading="lazy" onerror="this.parentNode.remove()">
          ${item.caption ? `<figcaption>${esc(item.caption)}</figcaption>` : ''}
        </figure>`).join('');
    return `
      <div class="section-label">Algunos de nuestros encuentros</div>
      <div class="gallery" role="list" aria-label="Fotos de nuestros encuentros">${figures}</div>`;
  }

  function renderChapterThree() {
    const allAnswered = Boolean(state.quizAnswers.q1 && state.quizAnswers.q2);
    const content = `
      <p class="chapter-intro">Después de aquellos primeros quince días, no dejamos que la distancia decidiera por nosotros. Cada dos o tres meses buscábamos la forma de encontrarnos: a veces viajaba yo a verte y otras veces venías tú. Y cuando llegaban las vacaciones largas de julio y agosto, podíamos regalarnos una o dos semanas… o incluso uno o dos meses juntos.</p>
      <div class="section-label">Dos hogares, un mismo deseo de encontrarnos</div>
      <div class="route-card interactive-route">
        <div class="route-points">
          <button class="route-point route-point-button ${state.openedPlaces.has('cartagena') ? 'is-selected' : ''}" data-place="cartagena" aria-expanded="${state.openedPlaces.has('cartagena')}">
            <span class="route-pin">⌂</span><strong>Cartagena</strong><small>Municipio Rodas<br>Cienfuegos</small><em>${state.openedPlaces.has('cartagena') ? 'Nuestro punto en el mapa ✓' : 'Toca para descubrir'}</em>
            <span class="place-reveal">Mi casa, mi lugar de partida. Desde aquí salía para ir a verte y también aquí te recibía cuando eras tú quien venía.</span>
          </button>
          <div class="route-line" aria-hidden="true"><span class="route-traveller">♥</span></div>
          <button class="route-point route-point-button ${state.openedPlaces.has('alonso') ? 'is-selected' : ''}" data-place="alonso" aria-expanded="${state.openedPlaces.has('alonso')}">
            <span class="route-pin">⌂</span><strong>Alonso Rojas</strong><small>Consolación del Sur<br>Pinar del Río</small><em>${state.openedPlaces.has('alonso') ? 'Tu punto en el mapa ✓' : 'Toca para descubrir'}</em>
            <span class="place-reveal">Tu hogar, bebé. Allí viví aquellos primeros quince días contigo y guardo algunos de los recuerdos más bonitos de nuestro comienzo.</span>
          </button>
        </div>
        <div class="route-caption-note">No importaba quién hiciera el viaje. Lo importante era llegar a donde estaba el otro.</div>
      </div>
      <div class="journey-facts">
        <div class="fact-pill"><strong>2–3 meses</strong><span>Más o menos, lo que pasaba entre nuestros encuentros.</span></div>
        <div class="fact-pill"><strong>1–2 semanas</strong><span>El tiempo que solíamos regalarnos cuando nos veíamos.</span></div>
        <div class="fact-pill"><strong>Julio / agosto</strong><span>Nuestras vacaciones largas, a veces de uno o dos meses juntos.</span></div>
      </div>
      ${renderGallery()}
      <div class="section-label">Ahora demuéstrame que recuerdas nuestro camino</div>
      ${renderQuizQuestion('q1')}
      ${renderQuizQuestion('q2')}
      <div class="ticket ${allAnswered ? 'show' : ''}" id="memory-ticket" aria-live="polite">
        <div class="ticket-top"><span class="ticket-brand">VIAJE PARA DOS · RECUERDO</span><span class="ticket-status">Un viaje pendiente</span></div>
        <div class="ticket-main">
          <div><span class="ticket-label">Desde</span><span class="ticket-value">Cartagena</span></div>
          <div><span class="ticket-label">Hacia</span><span class="ticket-value">Alonso Rojas</span></div>
          <div><span class="ticket-label">Pasajeros</span><span class="ticket-value">${esc(config.author)} + ${esc(config.recipient)}</span></div>
          <div><span class="ticket-label">Fecha</span><span class="ticket-value">Cuando volvamos a vernos</span></div>
        </div>
        <div class="ticket-bottom">Este boleto no caduca, bebé. Lo guardamos para el día en que podamos volver a abrazarnos.</div>
      </div>`;
    wrapChapter(content, 'Visita los dos hogares y consigue vuestro boleto.');
    document.querySelectorAll('[data-place]').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.place;
        state.openedPlaces.add(id);
        button.classList.add('is-selected');
        button.setAttribute('aria-expanded', 'true');
        const hint = button.querySelector('em');
        if (hint) hint.textContent = id === 'cartagena' ? 'Mi hogar ✓' : 'Tu hogar ✓';
        refreshNextState();
      });
    });
    const specs = quizSpecs();
    document.querySelectorAll('[data-quiz]').forEach((box) => {
      const id = box.dataset.quiz;
      const spec = specs[id];
      box.querySelectorAll('[data-answer]').forEach((button) => {
        button.addEventListener('click', () => {
          const value = button.dataset.answer;
          if (value !== spec.correct && !spec.acceptAny) {
            button.classList.add('wrong');
            showToast(spec.retry);
            setTimeout(() => button.classList.remove('wrong'), 700);
            return;
          }
          state.quizAnswers[id] = value;
          box.querySelectorAll('[data-answer]').forEach((choice) => {
            choice.disabled = true;
          });
          button.classList.add('correct');
          box.querySelector('.quiz-feedback').textContent = spec.feedback[value];
          if (state.quizAnswers.q1 && state.quizAnswers.q2) {
            document.getElementById('memory-ticket').classList.add('show');
          }
          refreshNextState();
        });
      });
    });
    refreshNextState();
  }

  function renderChapterFour() {
    const messages = [
      { id: 'whatsapp', icon: '✉', title: 'Nuestros mensajes de cada día', body: 'Aunque no pueda verte en persona, sigo encontrándome contigo en WhatsApp. Nos contamos cómo va el día, hablamos de cualquier cosa y seguimos estando presentes.', extra: 'Hay días en los que un mensaje tuyo me alegra el momento. No es lo mismo que tenerte al lado, pero me recuerda que seguimos compartiendo nuestra vida, incluso desde lejos.' },
      { id: 'video', icon: '◉', title: 'Nuestras videollamadas', body: 'A veces nos vemos a través de una pantalla. Ojalá pudiera cruzarla y darte un abrazo, pero mientras tanto me conformo con verte y escucharte un rato.', extra: 'Me gusta que sigamos buscando esos momentos para estar un poquito más cerca. La pantalla no sustituye estar juntos, pero por ahora nos ayuda a acortar la distancia.' },
      { id: 'hope', icon: '♡', title: 'Lo que seguimos esperando', body: 'Desde ${esc(config.distanceSince)} no hemos podido repetir nuestros viajes. Aun así, seguimos esperando que las cosas mejoren y cuidando esto que tenemos.', extra: 'Yo también creo que hay que luchar por lo que vale la pena tener. Y quiero que sepas que sigo teniendo ganas de todos esos días que todavía nos quedan por vivir juntos.' }
    ];
    const cards = messages.map((message) => `
      <button class="message-card ${state.openedMessages.has(message.id) ? 'is-open' : ''}" data-message="${message.id}" aria-expanded="${state.openedMessages.has(message.id)}">
        <div class="message-topline"><span>${message.icon}</span>${message.title}<b class="message-plus">＋</b></div>
        <p>${message.body}</p>
        <div class="message-extra">${message.extra}</div>
      </button>`).join('');
    const choices = [
      { value: 'te-extrano', label: 'Te extraño mucho, bebé.' },
      { value: 'gracias', label: 'Gracias por seguir aquí conmigo.' },
      { value: 'quiero-verte', label: 'Ya quiero que nos volvamos a ver.' }
    ];
    const selectedLabel = choices.find((choice) => choice.value === state.chosenMessage)?.label || '';
    const content = `
      <p class="chapter-intro">Desde ${esc(config.distanceSince)} las cosas cambiaron y los viajes se hicieron difíciles. Claro que extraño tenerte cerca, salir contigo y compartir esos días que antes dábamos por sentado. Pero nuestra historia no se quedó en la última despedida: seguimos hablando todos los días, con mensajes, videollamadas y la esperanza de que pronto podamos volver a encontrarnos.</p>
      <div class="distance-visual">
        <div class="distance-orbit"><span class="orbit-dot orbit-left">${esc((config.author || 'K').charAt(0).toUpperCase())}</span><span class="orbit-heart">♡</span><span class="orbit-dot orbit-right">${esc((config.recipient || 'M').charAt(0).toUpperCase())}</span></div>
        <strong>Lejos en el mapa. Presentes cada día.</strong>
        <small>Una llamada, un mensaje, una forma de seguir eligiéndonos.</small>
        ${config.photos && config.photos.call ? `<figure class="photo-slot"><img src="${esc(config.photos.call)}" alt="Nosotros en una videollamada" loading="lazy" onerror="this.parentNode.remove()"></figure>` : ''}
      </div>
      <div class="section-label">Tres cosas que siguen acercándome a ti</div>
      <div class="message-stack">${cards}</div>
      <div class="message-choice-panel">
        <span class="choice-overline">UN MENSAJITO PARA MÍ</span>
        <h2>Si pudieras decirme algo ahora mismo, ¿qué elegirías?</h2>
        <p>No tienes que escribir nada. Elige la frase que más se parezca a lo que sientes.</p>
        <div class="message-choice-list">
          ${choices.map((choice) => `<button class="message-choice ${state.chosenMessage === choice.value ? 'is-chosen' : ''}" data-message-choice="${choice.value}">${choice.label}</button>`).join('')}
        </div>
        <div class="chat-preview ${selectedLabel ? 'is-visible' : ''}" id="chat-preview" aria-live="polite">
          <div class="chat-date">HOY · NUESTRO CHAT</div>
          <div class="chat-bubble her-bubble" id="chosen-message">${esc(selectedLabel)}</div>
          <div class="chat-bubble my-bubble">Yo también, bebé. Aquí sigo, esperando ese próximo abrazo. ♡</div>
        </div>
      </div>
      <p class="photo-note"><span aria-hidden="true">✧</span> Abre los tres recuerdos y deja también tu mensajito.</p>`;
    wrapChapter(content, 'Abre los tres recuerdos y elige tu mensaje.');
    document.querySelectorAll('[data-message]').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.message;
        const opening = !button.classList.contains('is-open');
        button.classList.toggle('is-open', opening);
        button.setAttribute('aria-expanded', String(opening));
        const plus = button.querySelector('.message-plus');
        if (plus) plus.textContent = opening ? '−' : '＋';
        if (opening) state.openedMessages.add(id);
        refreshNextState();
      });
    });
    document.querySelectorAll('[data-message-choice]').forEach((button) => {
      button.addEventListener('click', () => {
        state.chosenMessage = button.dataset.messageChoice;
        document.querySelectorAll('[data-message-choice]').forEach((choice) => choice.classList.toggle('is-chosen', choice === button));
        const label = choices.find((choice) => choice.value === state.chosenMessage)?.label || '';
        const bubble = document.getElementById('chosen-message');
        if (bubble) bubble.textContent = label;
        const preview = document.getElementById('chat-preview');
        if (preview) preview.classList.add('is-visible');
        refreshNextState();
      });
    });
    refreshNextState();
  }

  function renderChapterFive() {
    const letter = esc(config.finalLetter || '').replace(/\n/g, '<br>');
    const content = `
      <p class="final-intro">Llegaste hasta aquí, bebé. Este recorrido era una forma de volver a pasar por algunos de nuestros momentos. Ahora quiero dejarte algo más personal: léelo con calma, como si estuviera ahí contigo.</p>
      <article class="letter-card">
        <div class="letter-meta">Una carta para guardar · ${esc(config.recipient)}</div>
        <h2 class="letter-title">Para mi ${esc(config.nickname)}</h2>
        <div class="letter-body">${letter}</div>
      </article>
      <div class="future-ticket">
        <span class="big-heart">♡</span>
        <strong>El próximo destino: volver a abrazarnos</strong>
        <p>Pasajeros: ${esc(config.author)} y ${esc(config.recipient)}<br>Fecha: la que todavía está por escribir<br>Estado: pendiente de cumplir</p>
      </div>
      <p class="closing-line">${esc(config.closingLine || 'Todavía nos queda mucho camino por recorrer.')}</p>
      <div class="print-row" style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:22px">
        <button class="secondary-btn" id="print-letter">Imprimir o guardar la carta</button>
      </div>`;
    wrapChapter(content, 'Guarda este último recuerdo.');
    const printButton = document.getElementById('print-letter');
    if (printButton) printButton.addEventListener('click', () => window.print());
  }

  function renderChapter() {
    save();
    switch (state.chapter) {
      case 0: renderChapterOne(); break;
      case 1: renderChapterTwo(); break;
      case 2: renderChapterThree(); break;
      case 3: renderChapterFour(); break;
      case 4: renderChapterFive(); break;
      default: renderCover();
    }
  }

  renderCover();
})();
