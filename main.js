import './style.css';
import { getProtectedEmail, getProtectedWaUrl } from './contactDetails.js';
import {
  getByPath,
  getCopy,
  getSavedLanguage,
  localizeCertificate,
  localizeExperience,
  localizeExpertise,
  localizeProject,
  saveLanguage
} from './i18n.js';

if (location.pathname === '/admin' || location.pathname === '/admin/') {
  import('./admin-panel.js')
    .then(({ renderAdminPage }) => renderAdminPage())
    .catch((error) => {
      console.error('Unable to render the admin page:', error);
      document.body.textContent = 'The admin page could not be loaded. Please reload and try again.';
    });
} else {

const navToggle = document.querySelector('#nav-toggle');
const navMenu = document.querySelector('#nav-menu');
const navIconOpen = document.querySelector('#nav-icon-open');
const navIconClose = document.querySelector('#nav-icon-close');
const navLinks = document.querySelectorAll('nav a');
const siteHeader = document.querySelector('#site-header');
const yearTarget = document.querySelector('#year');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let currentLang = getSavedLanguage();
let loadedContent = null;
let hasContentError = false;
let activeCertificateIndex = 0;
let isCertificateRotationPaused = false;

if (!prefersReducedMotion) {
  document.documentElement.classList.add('js-motion');
}

// Dynamic Copyright Year
if (yearTarget) {
  yearTarget.textContent = new Date().getFullYear();
}

// Subtle Header Elevation on Scroll
if (siteHeader) {
  const updateHeaderShadow = () => {
    siteHeader.classList.toggle('shadow-sm', window.scrollY > 12);
  };
  updateHeaderShadow();
  window.addEventListener('scroll', updateHeaderShadow, { passive: true });
}

// Hero Entrance (runs once on load)
const heroEnterNodes = document.querySelectorAll('.hero-enter-item, .hero-enter-media');
if (heroEnterNodes.length) {
  if (prefersReducedMotion) {
    heroEnterNodes.forEach((node) => node.classList.add('is-entered'));
  } else {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        heroEnterNodes.forEach((node) => node.classList.add('is-entered'));
      });
    });
    setTimeout(() => {
      heroEnterNodes.forEach((node) => node.classList.add('is-entered'));
    }, 900);
  }
}

// Diagram Motion Pause/Play Toggles (Hero Architecture + Core Stack)
function bindMotionToggle({
  cardSelector,
  toggleSelector,
  pauseIconSelector,
  playIconSelector,
  pausedClass,
  pauseLabel,
  resumeLabel,
  onToggle
}) {
  const card = document.querySelector(cardSelector);
  const toggle = document.querySelector(toggleSelector);
  const pauseIcon = document.querySelector(pauseIconSelector);
  const playIcon = document.querySelector(playIconSelector);
  if (!card || !toggle) return () => {};

  let currentPauseLabel = pauseLabel;
  let currentResumeLabel = resumeLabel;

  const setPaused = (paused) => {
    card.classList.toggle(pausedClass, paused);
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.setAttribute('aria-label', paused ? currentResumeLabel : currentPauseLabel);
    toggle.title = paused ? currentResumeLabel : currentPauseLabel;
    if (pauseIcon && playIcon) {
      pauseIcon.classList.toggle('hidden', paused);
      playIcon.classList.toggle('hidden', !paused);
    }
    if (onToggle) onToggle(paused);
  };

  if (prefersReducedMotion) setPaused(true);
  toggle.addEventListener('click', () => setPaused(!card.classList.contains(pausedClass)));

  return (nextPauseLabel, nextResumeLabel) => {
    currentPauseLabel = nextPauseLabel;
    currentResumeLabel = nextResumeLabel;
    setPaused(card.classList.contains(pausedClass));
  };
}

const diagramStatusText = document.querySelector('#diagram-status-text');
const syncHeroDiagramLanguage = bindMotionToggle({
  cardSelector: '#hero-diagram-card',
  toggleSelector: '#diagram-motion-toggle',
  pauseIconSelector: '#diagram-icon-pause',
  playIconSelector: '#diagram-icon-play',
  pausedClass: 'diagram-paused',
  pauseLabel: getCopy(currentLang).hero.diagramPauseLabel,
  resumeLabel: getCopy(currentLang).hero.diagramResumeLabel,
  onToggle: (paused) => {
    const copy = getCopy(currentLang);
    if (diagramStatusText) {
      diagramStatusText.textContent = paused ? copy.hero.diagramPaused : copy.hero.diagramActive;
      diagramStatusText.setAttribute('fill', paused ? '#58667A' : '#1D64D8');
    }
  }
});

const syncStackDiagramLanguage = bindMotionToggle({
  cardSelector: '#core-stack-card',
  toggleSelector: '#stack-diagram-toggle',
  pauseIconSelector: '#stack-icon-pause',
  playIconSelector: '#stack-icon-play',
  pausedClass: 'stack-paused',
  pauseLabel: getCopy(currentLang).experience.stackPauseLabel,
  resumeLabel: getCopy(currentLang).experience.stackResumeLabel
});

const projectList = document.querySelector('#project-list');
const experienceList = document.querySelector('#experience-list');
const expertiseList = document.querySelector('#expertise-list');
const certificateList = document.querySelector('#certificate-list');
const certificatePreview = document.querySelector('#certificate-preview');
const certificateStage = document.querySelector('#certificate-stage');
let cleanupCertificateRotation = null;

// Preserve rich static engineering mockups keyed by project ID before API hydration
const staticProjectVisuals = new Map();
if (projectList) {
  projectList.querySelectorAll('article[data-project-id]').forEach((article) => {
    const visual = article.querySelector('[data-project-visual]');
    if (visual) {
      staticProjectVisuals.set(article.dataset.projectId, visual.cloneNode(true));
    }
  });
}

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

function createExternalLink(link, className) {
  const anchor = document.createElement('a');
  anchor.href = link.url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.className = className;
  anchor.textContent = link.label;
  return anchor;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const lightboxDialog = document.querySelector('#project-lightbox');
const lightboxTitle = document.querySelector('#lightbox-title');
const lightboxCategory = document.querySelector('#lightbox-category');
const lightboxCloseBtn = document.querySelector('#lightbox-close');
const lightboxStage = document.querySelector('#lightbox-stage');
let lastLightboxTrigger = null;

function createExpandIcon() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'h-4 w-4');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  [
    ['polyline', { points: '15 3 21 3 21 9' }],
    ['polyline', { points: '9 21 3 21 3 15' }],
    ['line', { x1: '21', y1: '3', x2: '14', y2: '10' }],
    ['line', { x1: '3', y1: '21', x2: '10', y2: '14' }]
  ].forEach(([tag, attrs]) => {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    svg.append(node);
  });
  return svg;
}

function closeProjectLightbox() {
  if (!lightboxDialog) return;
  if (lightboxDialog.open) {
    lightboxDialog.close();
  }
}

function openProjectLightbox({ src, title, category, trigger }) {
  if (!lightboxDialog || !lightboxStage || !src) return;
  lastLightboxTrigger = trigger || null;
  const copy = getCopy(currentLang);
  if (lightboxTitle) lightboxTitle.textContent = title || '';
  if (lightboxCategory) {
    lightboxCategory.textContent = category || '';
    lightboxCategory.classList.toggle('hidden', !category);
  }
  if (lightboxCloseBtn) {
    lightboxCloseBtn.setAttribute('aria-label', copy.projects.closePreview);
  }

  const fullImage = document.createElement('img');
  fullImage.src = src;
  fullImage.alt = title || 'Project screenshot';
  fullImage.className = 'max-h-[calc(90vh-7.5rem)] w-auto max-w-full rounded-lg border border-slate-200 bg-white object-contain shadow-sm';
  fullImage.decoding = 'async';
  lightboxStage.replaceChildren(fullImage);

  document.body.classList.add('overflow-hidden');
  if (typeof lightboxDialog.showModal === 'function') {
    lightboxDialog.showModal();
  }
  lightboxCloseBtn?.focus();
}

if (lightboxDialog) {
  lightboxCloseBtn?.addEventListener('click', closeProjectLightbox);
  lightboxDialog.addEventListener('click', (e) => {
    if (e.target === lightboxDialog) {
      closeProjectLightbox();
    }
  });
  lightboxDialog.addEventListener('close', () => {
    document.body.classList.remove('overflow-hidden');
    lightboxStage?.replaceChildren();
    lastLightboxTrigger?.focus();
    lastLightboxTrigger = null;
  });
}

function renderProjects(projects) {
  const copy = getCopy(currentLang);
  const cards = projects.map((rawProject) => {
    const project = localizeProject(rawProject, currentLang);
    const article = document.createElement('article');
    article.className = 'group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-blue sm:rounded-[26px]';

    const topWrapper = document.createElement('div');
    const savedVisual = staticProjectVisuals.get(project.id);

    if (project.imageUrl) {
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'group/thumb relative block aspect-video w-full cursor-zoom-in overflow-hidden border-b border-slate-200 bg-slate-100 p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue';
      trigger.setAttribute('aria-label', `${copy.projects.previewImage}: ${project.title}`);

      const image = document.createElement('img');
      image.src = project.imageUrl;
      image.alt = project.title;
      image.width = 1280;
      image.height = 720;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.className = 'h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-105';

      const zoomBadge = document.createElement('span');
      zoomBadge.className = 'pointer-events-none absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/90 bg-white/95 text-navy opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible/thumb:opacity-100';
      zoomBadge.setAttribute('aria-hidden', 'true');
      zoomBadge.append(createExpandIcon());

      trigger.addEventListener('click', () => {
        openProjectLightbox({
          src: project.imageUrl,
          title: project.title,
          category: project.category,
          trigger
        });
      });

      trigger.append(image, zoomBadge);
      topWrapper.append(trigger);
    } else if (savedVisual) {
      topWrapper.append(savedVisual.cloneNode(true));
    } else {
      const visual = document.createElement('div');
      visual.className = 'flex aspect-video min-h-[10.5rem] flex-col justify-between border-b border-slate-200 bg-[#101827] p-4 font-mono text-white';
      const headerBar = document.createElement('div');
      headerBar.className = 'flex items-center justify-between gap-2';
      headerBar.append(
        createTextElement('span', 'text-[10px] font-semibold tracking-wide text-slate-300', project.id || 'system-module'),
        createTextElement('span', 'rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-sky-300', project.category || 'SYSTEM')
      );

      const bodySpec = document.createElement('div');
      bodySpec.className = 'my-auto space-y-1.5 rounded-lg bg-[#0D1420] p-2.5 text-[11px] text-slate-300';
      bodySpec.append(
        createTextElement('p', 'text-sky-300', `$ inspect --module "${project.id || 'build'}"`),
        createTextElement('p', 'text-slate-400 truncate', `Stack: ${(project.tags || []).slice(0, 3).join(' · ') || 'Production System'}`)
      );

      const footerStatus = document.createElement('div');
      footerStatus.className = 'flex items-center justify-between text-[9px] text-slate-400';
      footerStatus.append(
        createTextElement('span', '', 'ENV: PRODUCTION'),
        createTextElement('span', 'text-slate-300 font-semibold', copy.projects.activeDeployment)
      );

      visual.append(headerBar, bodySpec, footerStatus);
      topWrapper.append(visual);
    }

    const details = document.createElement('div');
    details.className = 'p-5';
    const headingRow = document.createElement('div');
    headingRow.className = 'flex flex-wrap items-center justify-between gap-3';
    headingRow.append(createTextElement(
      'span',
      'project-category rounded-full bg-blue/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-blue',
      project.category
    ));
    if (Array.isArray(project.links) && project.links.length > 0) {
      const links = document.createElement('div');
      links.className = 'flex flex-wrap gap-x-3 gap-y-1';
      project.links.forEach((link) => {
        links.append(createExternalLink(
          { ...link, label: `${link.label} ↗` },
          'shrink-0 rounded text-xs font-semibold uppercase tracking-[0.12em] text-blue transition-colors duration-200 hover:text-blueHover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue'
        ));
      });
      headingRow.append(links);
    } else {
      headingRow.append(createTextElement('span', 'shrink-0 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.18em] text-muted', copy.projects.selfHostedLab));
    }
    details.append(
      headingRow,
      createTextElement('h3', 'mt-2.5 text-lg font-bold text-navy', project.title),
      createTextElement('p', 'project-description prose-copy text-justify leading-relaxed mt-2 text-xs text-navySoft sm:text-[13px]', project.description)
    );
    topWrapper.append(details);

    const footer = document.createElement('div');
    footer.className = 'mt-auto border-t border-border/60 bg-slate-50/50 px-5 py-3.5';
    const tags = document.createElement('div');
    tags.className = 'flex flex-wrap gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-navySoft sm:gap-2';
    project.tags.forEach((tag) => {
      tags.append(createTextElement('span', 'rounded-full border border-border bg-white px-2.5 py-1', tag));
    });
    footer.append(tags);
    article.append(topWrapper, footer);
    return article;
  });
  projectList.replaceChildren(...cards);
  projectList.classList.remove('hidden');
}

function renderExperience(experiences) {
  const articles = experiences.map((rawExperience, index) => {
    const experience = localizeExperience(rawExperience, currentLang);
    const article = document.createElement('article');
    article.className = 'relative';

    const marker = document.createElement('span');
    marker.className = `absolute -left-[1.55rem] top-1 h-3.5 w-3.5 rounded-full border-4 border-white shadow-soft sm:-left-[1.8rem] ${index === 0 ? 'bg-blue' : 'bg-navySoft'}`;

    const period = createTextElement(
      'p',
      `role-period text-xs font-semibold uppercase tracking-[0.22em] ${index === 0 ? 'text-blue' : 'text-muted'}`,
      experience.period
    );
    const title = createTextElement('h3', 'role-title mt-1 text-xl font-bold text-navy sm:text-2xl', experience.title);
    const company = createTextElement('p', 'role-company mt-0.5 text-sm font-medium text-navySoft sm:text-base', experience.company);
    const bullets = document.createElement('ul');
    bullets.className = 'prose-copy text-justify leading-relaxed mt-4 space-y-4 text-sm text-navySoft sm:text-base';
    experience.bullets.forEach((bullet) => bullets.append(createTextElement('li', '', `• ${bullet}`)));
    article.append(marker, period, title, company, bullets);
    return article;
  });
  experienceList.replaceChildren(...articles);
  experienceList.classList.remove('hidden');
}

const EXPERTISE_ICON_DEFS = {
  server: [
    ['rect', { x: '2', y: '3', width: '20', height: '7', rx: '2' }],
    ['rect', { x: '2', y: '14', width: '20', height: '7', rx: '2' }],
    ['line', { x1: '6', y1: '6.5', x2: '6.01', y2: '6.5' }],
    ['line', { x1: '6', y1: '17.5', x2: '6.01', y2: '17.5' }]
  ],
  network: [
    ['rect', { x: '9', y: '2', width: '6', height: '5', rx: '1' }],
    ['rect', { x: '2', y: '17', width: '6', height: '5', rx: '1' }],
    ['rect', { x: '16', y: '17', width: '6', height: '5', rx: '1' }],
    ['path', { d: 'M12 7v5M5 17v-3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3' }]
  ],
  terminal: [
    ['rect', { x: '2', y: '4', width: '20', height: '16', rx: '2.5' }],
    ['polyline', { points: '7 10 10 13 7 16' }],
    ['line', { x1: '13', y1: '16', x2: '17', y2: '16' }]
  ],
  activity: [
    ['polyline', { points: '22 12 18 12 15 21 9 3 6 12 2 12' }]
  ],
  cpu: [
    ['rect', { x: '4', y: '4', width: '16', height: '16', rx: '2' }],
    ['rect', { x: '9', y: '9', width: '6', height: '6' }],
    ['line', { x1: '9', y1: '1', x2: '9', y2: '4' }],
    ['line', { x1: '15', y1: '1', x2: '15', y2: '4' }],
    ['line', { x1: '9', y1: '20', x2: '9', y2: '23' }],
    ['line', { x1: '15', y1: '20', x2: '15', y2: '23' }],
    ['line', { x1: '20', y1: '9', x2: '23', y2: '9' }],
    ['line', { x1: '20', y1: '14', x2: '23', y2: '14' }],
    ['line', { x1: '1', y1: '9', x2: '4', y2: '9' }],
    ['line', { x1: '1', y1: '14', x2: '4', y2: '14' }]
  ],
  shield: [
    ['path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' }],
    ['polyline', { points: '9 12 11.5 14.5 15.5 10.5' }]
  ]
};

function createExpertiseSvg(iconName) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'h-5 w-5');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.85');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const shapes = EXPERTISE_ICON_DEFS[iconName] || EXPERTISE_ICON_DEFS.server;
  shapes.forEach(([tag, attrs]) => {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    svg.append(node);
  });
  return svg;
}

function renderExpertises(rawExpertises) {
  if (!expertiseList || !Array.isArray(rawExpertises) || !rawExpertises.length) return;
  const cards = rawExpertises.map((rawItem) => {
    const item = localizeExpertise(rawItem, currentLang);
    const card = document.createElement('div');
    card.className = 'expertise-card group flex h-full flex-col rounded-2xl border border-border bg-white p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-blue sm:rounded-[24px]';

    const top = document.createElement('div');
    const headingRow = document.createElement('div');
    headingRow.className = 'flex min-h-[2.75rem] items-center gap-2.5';

    const iconBadge = document.createElement('span');
    iconBadge.className = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue/10 text-blue transition-colors duration-200 group-hover:bg-blue group-hover:text-white';
    iconBadge.append(createExpertiseSvg(item.icon));

    const title = createTextElement('h3', 'expertise-title text-base font-bold text-navy sm:text-lg', item.title);
    headingRow.append(iconBadge, title);

    const desc = createTextElement('p', 'prose-copy text-justify leading-relaxed mt-2.5 text-xs text-navySoft sm:text-[13px]', item.description);
    top.append(headingRow, desc);

    const tags = document.createElement('div');
    tags.className = 'mt-auto flex flex-wrap gap-1.5 pt-3.5 text-[11px] font-medium uppercase tracking-[0.12em] text-navySoft sm:gap-2';
    (item.tags || []).forEach((tag) => {
      tags.append(createTextElement('span', 'rounded-full border border-border bg-slate-50 px-2.5 py-1', tag));
    });

    card.append(top, tags);
    return card;
  });
  expertiseList.replaceChildren(...cards);
}

function createCertificatePreviewContent(certificate) {
  const copy = getCopy(currentLang);
  const slot = document.createElement('div');
  slot.className = 'certificate-preview-enter';

  const hasImagePreview = certificate.fileType === 'image' || Boolean(certificate.previewUrl);
  if (hasImagePreview) {
    const wrapper = certificate.fileUrl ? document.createElement('a') : document.createElement('div');
    if (certificate.fileUrl) {
      wrapper.href = certificate.fileUrl;
      wrapper.target = '_blank';
      wrapper.rel = 'noopener noreferrer';
      wrapper.setAttribute('aria-label', `${copy.certificates.viewCertificate}: ${certificate.title}`);
    }
    wrapper.className = 'group flex h-[260px] w-full items-center justify-center overflow-hidden rounded-xl bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue sm:h-[340px] lg:h-[410px]';

    const image = document.createElement('img');
    image.src = certificate.previewUrl || certificate.fileUrl;
    image.alt = `${copy.certificates.eyebrow}: ${certificate.title}`;
    image.width = image.src.includes('huawei') ? 495 : 700;
    image.height = image.src.includes('huawei') ? 700 : 520;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.className = 'h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.015]';
    wrapper.append(image);
    slot.append(wrapper);
  } else {
    const fallback = document.createElement('div');
    fallback.className = 'flex h-[260px] flex-col items-center justify-center gap-4 rounded-xl border border-border/70 bg-slate-50/70 p-6 text-center sm:h-[340px] lg:h-[410px]';
    fallback.append(
      createTextElement(
        'span',
        'rounded-xl border border-blue/20 bg-blue/10 px-5 py-2.5 text-lg font-black tracking-widest text-blue',
        'PDF'
      ),
      createTextElement('p', 'max-w-sm text-sm font-bold text-navy', certificate.title),
      createTextElement('p', 'text-xs font-medium text-muted', certificate.issuer)
    );
    if (certificate.fileUrl) {
      fallback.append(createExternalLink(
        { label: copy.certificates.openPdf, url: certificate.fileUrl },
        'btn-motion inline-flex items-center rounded-xl bg-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blueHover'
      ));
    }
    slot.append(fallback);
  }

  return slot;
}

function renderCertificates(rawCertificates) {
  if (!certificateList) return;
  if (cleanupCertificateRotation) {
    cleanupCertificateRotation();
    cleanupCertificateRotation = null;
  }

  const copy = getCopy(currentLang);
  const certificates = rawCertificates.map((item) => localizeCertificate(item, currentLang));
  const toggleBtn = document.querySelector('#certificate-rotation-toggle');

  if (!certificates.length) {
    toggleBtn?.classList.add('hidden');
    toggleBtn?.classList.remove('inline-flex');
    certificatePreview?.classList.add('hidden');
    certificateList.replaceChildren(createTextElement(
      'p',
      'py-6 text-sm text-muted',
      copy.certificates.empty
    ));
    return;
  }

  let preloadObserver = null;
  let hasPreloadedCerts = false;
  const triggerCertPreload = () => {
    if (hasPreloadedCerts) return;
    hasPreloadedCerts = true;
    certificates.forEach((certificate) => {
      const src = certificate.previewUrl || (certificate.fileType === 'image' ? certificate.fileUrl : '');
      if (src) {
        const preload = new Image();
        preload.src = src;
      }
    });
  };
  if ('IntersectionObserver' in window && (certificateStage || certificateList)) {
    preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          triggerCertPreload();
          preloadObserver?.disconnect();
          preloadObserver = null;
        }
      },
      { rootMargin: '250px 0px' }
    );
    preloadObserver.observe(certificateStage || certificateList);
  }

  if (activeCertificateIndex >= certificates.length) {
    activeCertificateIndex = 0;
  }
  const rows = [];
  const canAutoRotate = certificates.length > 1;
  const ROTATE_INTERVAL_MS = 4000;

  if (toggleBtn) {
    toggleBtn.classList.toggle('hidden', !canAutoRotate);
    toggleBtn.classList.toggle('inline-flex', canAutoRotate);
  }

  let previewBody = null;
  let progressBar = null;
  if (certificatePreview) {
    certificatePreview.classList.remove('hidden');
    const cardEl = document.createElement('div');
    cardEl.className = 'relative overflow-hidden rounded-2xl border border-border bg-white p-4 shadow-soft sm:rounded-[24px] sm:p-6';
    previewBody = document.createElement('div');
    cardEl.append(previewBody);
    if (canAutoRotate) {
      const progressTrack = document.createElement('div');
      progressTrack.className = 'pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-transparent';
      progressTrack.setAttribute('aria-hidden', 'true');
      progressBar = document.createElement('div');
      progressBar.className = 'certificate-progress-bar h-full w-full bg-blue/65';
      progressBar.style.setProperty('--cert-duration', `${ROTATE_INTERVAL_MS}ms`);
      progressTrack.append(progressBar);
      cardEl.append(progressTrack);
    }
    certificatePreview.replaceChildren(cardEl);
  }

  const restartProgressBar = (paused) => {
    if (!progressBar) return;
    progressBar.classList.remove('certificate-progress-bar');
    void progressBar.offsetWidth;
    progressBar.classList.add('certificate-progress-bar');
    progressBar.classList.toggle('is-paused', paused);
  };

  const updateActiveState = (nextIndex, { scrollPreview = false } = {}) => {
    activeCertificateIndex = nextIndex;
    rows.forEach(({ selectBtn, dot, titleEl }, idx) => {
      const isActive = idx === activeCertificateIndex;
      selectBtn.setAttribute('aria-pressed', String(isActive));
      dot.classList.toggle('opacity-100', isActive);
      dot.classList.toggle('scale-100', isActive);
      dot.classList.toggle('opacity-0', !isActive);
      dot.classList.toggle('scale-0', !isActive);
      titleEl.classList.toggle('text-blue', isActive);
      titleEl.classList.toggle('text-navy', !isActive);
    });
    if (previewBody && certificates[activeCertificateIndex]) {
      previewBody.replaceChildren(createCertificatePreviewContent(certificates[activeCertificateIndex]));
    }

    if (scrollPreview && certificatePreview && window.innerWidth < 1024) {
      const rect = certificatePreview.getBoundingClientRect();
      if (rect.top < 72 || rect.bottom > window.innerHeight) {
        certificatePreview.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      }
    }
  };

  let isInViewport = true;
  let rotationTimer = null;

  const syncToggleUI = () => {
    if (!toggleBtn) return;
    const activeCopy = getCopy(currentLang);
    const pauseIcon = toggleBtn.querySelector('.cert-icon-pause');
    const playIcon = toggleBtn.querySelector('.cert-icon-play');
    const toggleLabel = toggleBtn.querySelector('.cert-toggle-label');
    const stateText = isCertificateRotationPaused ? activeCopy.certificates.paused : activeCopy.certificates.autoPlay;
    const actionText = isCertificateRotationPaused ? activeCopy.certificates.resumeAria : activeCopy.certificates.pauseAria;
    const accessibleLabel = `${stateText} — ${actionText}`;
    toggleBtn.setAttribute('aria-pressed', String(isCertificateRotationPaused));
    toggleBtn.setAttribute('aria-label', accessibleLabel);
    toggleBtn.title = accessibleLabel;
    pauseIcon?.classList.toggle('hidden', isCertificateRotationPaused);
    playIcon?.classList.toggle('hidden', !isCertificateRotationPaused);
    if (toggleLabel) toggleLabel.textContent = stateText;
  };

  const stopTimer = () => {
    if (rotationTimer) {
      clearInterval(rotationTimer);
      rotationTimer = null;
    }
  };

  const syncRotationTimer = ({ reset = false } = {}) => {
    if (reset) stopTimer();
    const shouldRun = canAutoRotate && !isCertificateRotationPaused && isInViewport && !document.hidden;
    if (progressBar) {
      if (reset) {
        restartProgressBar(!shouldRun);
      } else {
        progressBar.classList.toggle('is-paused', !shouldRun);
      }
    }
    if (!shouldRun) {
      stopTimer();
      return;
    }
    if (!rotationTimer) {
      rotationTimer = setInterval(() => {
        updateActiveState((activeCertificateIndex + 1) % certificates.length);
        restartProgressBar(false);
      }, ROTATE_INTERVAL_MS);
    }
  };

  const items = certificates.map((certificate, index) => {
    const article = document.createElement('article');
    article.className = 'certificate-item group py-4 transition-colors duration-150 first:pt-1 sm:py-5';

    const selectBtn = document.createElement('button');
    selectBtn.type = 'button';
    selectBtn.className = 'certificate-select-btn block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue';
    selectBtn.setAttribute('aria-pressed', String(index === activeCertificateIndex));

    const headerRow = document.createElement('div');
    headerRow.className = 'flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'min-w-0 flex-1';
    const titleEl = createTextElement(
      'h3',
      `certificate-title inline text-[15px] font-bold leading-snug transition-colors duration-150 group-hover:text-blue sm:text-base ${
        index === activeCertificateIndex ? 'text-blue' : 'text-navy'
      }`,
      certificate.title
    );
    const dot = document.createElement('span');
    dot.className = `certificate-active-dot ml-2 inline-block h-2 w-2 rounded-full bg-blue align-middle transition-all duration-200 ${
      index === activeCertificateIndex ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
    }`;
    dot.setAttribute('aria-hidden', 'true');
    titleWrap.append(titleEl, dot);

    const issuerEl = createTextElement(
      'p',
      'certificate-issuer shrink-0 text-xs font-medium text-navySoft sm:text-right sm:text-sm',
      certificate.issuer
    );
    headerRow.append(titleWrap, issuerEl);
    selectBtn.append(headerRow);

    if (certificate.date || certificate.credentialId) {
      const metaRow = document.createElement('div');
      metaRow.className = 'mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted';
      if (certificate.date) {
        metaRow.append(createTextElement('span', 'certificate-date', certificate.date));
      }
      if (certificate.credentialId) {
        metaRow.append(createTextElement('span', 'certificate-id font-mono text-[11px] tracking-tight text-muted', certificate.credentialId));
      }
      selectBtn.append(metaRow);
    }

    if (certificate.note) {
      selectBtn.append(createTextElement(
        'p',
        'certificate-note mt-2 max-w-md text-xs leading-relaxed text-muted',
        certificate.note
      ));
    }

    selectBtn.addEventListener('click', () => {
      updateActiveState(index, { scrollPreview: true });
      syncRotationTimer({ reset: true });
    });

    selectBtn.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      const offset = event.key === 'ArrowDown' ? 1 : -1;
      const targetIndex = (index + offset + certificates.length) % certificates.length;
      updateActiveState(targetIndex);
      rows[targetIndex]?.selectBtn.focus();
      syncRotationTimer({ reset: true });
    });

    const actions = document.createElement('div');
    actions.className = 'mt-2.5 flex flex-wrap items-center gap-5 text-xs font-semibold sm:text-[13px]';
    if (certificate.fileUrl) {
      const viewLink = createExternalLink(
        { label: copy.certificates.viewCertificate, url: certificate.fileUrl },
        'certificate-file-link text-blue underline decoration-blue/40 underline-offset-4 transition-colors hover:text-blueHover hover:decoration-blue'
      );
      actions.append(viewLink);
    }
    if (certificate.verificationUrl) {
      actions.append(createExternalLink(
        { label: copy.certificates.verifyOnline, url: certificate.verificationUrl },
        'certificate-verify-link text-blue underline decoration-blue/40 underline-offset-4 transition-colors hover:text-blueHover hover:decoration-blue'
      ));
    }

    article.addEventListener('click', (event) => {
      if (event.target.closest('a, button')) return;
      updateActiveState(index, { scrollPreview: true });
      syncRotationTimer({ reset: true });
    });

    article.append(selectBtn, actions);
    rows.push({ selectBtn, dot, titleEl });
    return article;
  });

  certificateList.replaceChildren(...items);
  updateActiveState(activeCertificateIndex);
  syncToggleUI();

  if (canAutoRotate) {
    const stageTarget = certificateStage || certificateList;
    const onVisibilityChange = () => syncRotationTimer();
    const onToggleClick = () => {
      isCertificateRotationPaused = !isCertificateRotationPaused;
      syncToggleUI();
      syncRotationTimer({ reset: !isCertificateRotationPaused });
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    toggleBtn?.addEventListener('click', onToggleClick);

    let stageObserver = null;
    if ('IntersectionObserver' in window) {
      stageObserver = new IntersectionObserver(
        (entries) => {
          isInViewport = entries.some((entry) => entry.isIntersecting);
          syncRotationTimer();
        },
        { threshold: 0.01 }
      );
      stageObserver.observe(stageTarget);
    }

    syncRotationTimer({ reset: true });

    cleanupCertificateRotation = () => {
      stopTimer();
      stageObserver?.disconnect();
      preloadObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      toggleBtn?.removeEventListener('click', onToggleClick);
    };
  } else if (preloadObserver) {
    cleanupCertificateRotation = () => {
      preloadObserver?.disconnect();
    };
  }
}

function showContentError(message) {
  certificatePreview?.classList.add('hidden');
  [projectList, experienceList, certificateList].filter(Boolean).forEach((list) => {
    list.classList.remove('hidden');
    list.replaceChildren(createTextElement(
      'p',
      'col-span-full rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800',
      message
    ));
  });
}

const langSwitchButtons = [...document.querySelectorAll('.lang-switch-btn')];
const cvLocationTarget = document.querySelector('[data-cv-location]');

function setTextByI18n(key, value) {
  if (!value) return;
  document.querySelectorAll(`[data-i18n="${key}"]`).forEach((element) => {
    element.textContent = value;
  });
}

function pickLangValue(enValue, idValue, lang) {
  return lang === 'id' ? (idValue || enValue || '') : (enValue || '');
}

function isSafeHttpUrl(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url);
}

function applySiteContent(site, lang) {
  if (!site || typeof site !== 'object') return;
  const hero = site.hero || {};
  const about = site.about || {};
  const headers = site.headers || {};
  const contact = site.contact || {};

  if (hero.fullName) {
    document.title = lang === 'id'
      ? `${hero.fullName} | Portofolio Systems Engineer & Infrastruktur`
      : `${hero.fullName} | Systems & Infrastructure Engineering Portfolio`;
    const footerOwner = document.querySelector('#footer-owner-name');
    if (footerOwner) footerOwner.textContent = hero.fullName;
  }

  const locLabel = pickLangValue(hero.locationLabel, hero.locationLabelId, lang);
  if (cvLocationTarget && locLabel) {
    cvLocationTarget.dataset.cvLocation = locLabel;
  }

  setTextByI18n('hero.locationStatus', pickLangValue(hero.eyebrowEn, hero.eyebrowId, lang));
  setTextByI18n('hero.titleLine1', pickLangValue(hero.titleLine1En, hero.titleLine1Id, lang));
  setTextByI18n('hero.titleLine2', pickLangValue(hero.titleLine2En, hero.titleLine2Id, lang));
  setTextByI18n('hero.bio', pickLangValue(hero.bioEn, hero.bioId, lang));

  const rolesContainer = document.querySelector('#profile-roles');
  const activeRoles = lang === 'id'
    ? (Array.isArray(hero.rolesId) && hero.rolesId.length ? hero.rolesId : hero.rolesEn)
    : hero.rolesEn;
  if (rolesContainer && Array.isArray(activeRoles) && activeRoles.length) {
    rolesContainer.replaceChildren(
      ...activeRoles.map((roleText) => createTextElement(
        'span',
        'rounded-full border border-blue/25 bg-blue/5 px-3 py-1.5 sm:py-2',
        roleText
      ))
    );
  }

  setTextByI18n('about.heading', pickLangValue(about.headingEn, about.headingId, lang));
  setTextByI18n('about.subtitle', pickLangValue(about.subtitleEn, about.subtitleId, lang));

  const portraitImg = document.querySelector('#about-portrait-img');
  if (portraitImg) {
    if (about.portraitUrl) {
      portraitImg.src = about.portraitUrl;
    }
    if (hero.fullName) {
      portraitImg.alt = `Portrait of ${hero.fullName}`;
    }
  }

  const paragraphsContainer = document.querySelector('#about-paragraphs');
  const activeParagraphs = lang === 'id'
    ? (Array.isArray(about.paragraphsId) && about.paragraphsId.length ? about.paragraphsId : about.paragraphsEn)
    : about.paragraphsEn;
  if (paragraphsContainer && Array.isArray(activeParagraphs) && activeParagraphs.length) {
    paragraphsContainer.replaceChildren(
      ...activeParagraphs.map((paragraphText, index) => createTextElement(
        'p',
        index === 0 ? 'text-justify leading-relaxed text-base font-semibold text-navy sm:text-lg' : 'text-justify leading-relaxed',
        paragraphText
      ))
    );
  }

  const pillarsContainer = document.querySelector('#about-pillars');
  if (pillarsContainer && Array.isArray(about.pillars) && about.pillars.length) {
    pillarsContainer.replaceChildren(
      ...about.pillars.map((pillar) => {
        const card = document.createElement('div');
        card.className = 'flex h-full flex-col rounded-xl border border-border bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue/60 hover:shadow-soft';
        card.append(
          createTextElement('span', 'text-xs font-bold uppercase tracking-wider text-blue', pickLangValue(pillar.labelEn, pillar.labelId, lang)),
          createTextElement('p', 'mt-1 text-xs text-navy font-semibold', pickLangValue(pillar.titleEn, pillar.titleId, lang)),
          createTextElement('p', 'prose-copy text-justify leading-relaxed mt-auto pt-2 text-[11px]', pickLangValue(pillar.descEn, pillar.descId, lang))
        );
        return card;
      })
    );
  }

  setTextByI18n('projects.heading', pickLangValue(headers.projectsHeadingEn, headers.projectsHeadingId, lang));
  setTextByI18n('projects.subtitle', pickLangValue(headers.projectsSubtitleEn, headers.projectsSubtitleId, lang));
  setTextByI18n('experience.heading', pickLangValue(headers.experienceHeadingEn, headers.experienceHeadingId, lang));
  setTextByI18n('experience.subtitle', pickLangValue(headers.experienceSubtitleEn, headers.experienceSubtitleId, lang));
  setTextByI18n('expertise.heading', pickLangValue(headers.expertiseHeadingEn, headers.expertiseHeadingId, lang));
  setTextByI18n('expertise.subtitle', pickLangValue(headers.expertiseSubtitleEn, headers.expertiseSubtitleId, lang));
  setTextByI18n('certificates.headingMain', pickLangValue(headers.certificatesHeadingMainEn, headers.certificatesHeadingMainId, lang));
  setTextByI18n('certificates.headingMuted', pickLangValue(headers.certificatesHeadingMutedEn, headers.certificatesHeadingMutedId, lang));
  setTextByI18n('contact.heading', pickLangValue(headers.contactHeadingEn, headers.contactHeadingId, lang));
  setTextByI18n('contact.subtitle', pickLangValue(headers.contactSubtitleEn, headers.contactSubtitleId, lang));

  if (isSafeHttpUrl(contact.githubUrl)) {
    ['#hero-github-link', '#contact-github-card', '#footer-github-link'].forEach((selector) => {
      const el = document.querySelector(selector);
      if (el) el.href = contact.githubUrl;
    });
  }
  if (isSafeHttpUrl(contact.linkedinUrl)) {
    ['#hero-linkedin-link', '#contact-linkedin-card'].forEach((selector) => {
      const el = document.querySelector(selector);
      if (el) el.href = contact.linkedinUrl;
    });
  }
}

function getLiveEmail() {
  return loadedContent?.site?.contact?.email || getProtectedEmail();
}

function getLiveWaUrl() {
  const contact = loadedContent?.site?.contact;
  const digits = typeof contact?.whatsappDigits === 'string' ? contact.whatsappDigits.replace(/\D+/g, '') : '';
  if (!digits) return getProtectedWaUrl();
  const message = pickLangValue(contact.whatsappMessageEn, contact.whatsappMessageId, currentLang);
  return message ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : `https://wa.me/${digits}`;
}

function syncLanguageButtons(lang) {
  langSwitchButtons.forEach((btn) => {
    const isActive = btn.dataset.langBtn === lang;
    btn.setAttribute('aria-pressed', String(isActive));
    btn.classList.toggle('bg-white', isActive);
    btn.classList.toggle('text-navy', isActive);
    btn.classList.toggle('shadow-sm', isActive);
    btn.classList.toggle('text-muted', !isActive);
    btn.classList.toggle('hover:text-navy', !isActive);
  });
}

function applyLanguage(lang, { persist = true, rerenderContent = true } = {}) {
  currentLang = lang === 'id' ? 'id' : 'en';
  if (persist) saveLanguage(currentLang);

  const copy = getCopy(currentLang);
  document.documentElement.lang = currentLang;
  document.title = copy.pageTitle;

  if (cvLocationTarget) {
    cvLocationTarget.dataset.cvLocation =
      currentLang === 'id' ? 'Purbalingga, Jawa Tengah, Indonesia' : 'Purbalingga, Central Java, Indonesia';
  }

  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const value = getByPath(copy, element.dataset.i18n);
    if (typeof value === 'string') {
      element.textContent = value;
    }
  });

  syncLanguageButtons(currentLang);
  syncHeroDiagramLanguage(copy.hero.diagramPauseLabel, copy.hero.diagramResumeLabel);
  syncStackDiagramLanguage(copy.experience.stackPauseLabel, copy.experience.stackResumeLabel);

  if (navToggle && navMenu) {
    const isOpen = !navMenu.classList.contains('hidden');
    navToggle.setAttribute('aria-label', isOpen ? copy.nav.menuClose : copy.nav.menuOpen);
  }
  lightboxCloseBtn?.setAttribute('aria-label', copy.projects.closePreview);

  if (rerenderContent) {
    if (loadedContent) {
      applySiteContent(loadedContent.site, currentLang);
      renderProjects(loadedContent.projects);
      renderExperience(loadedContent.experiences);
      renderExpertises(loadedContent.expertises);
      renderCertificates(loadedContent.certificates);
    } else if (hasContentError) {
      showContentError(copy.status.loadError);
    }
  }
}

langSwitchButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const nextLang = btn.dataset.langBtn;
    if (nextLang && nextLang !== currentLang) {
      applyLanguage(nextLang);
    }
  });
});

applyLanguage(currentLang, { persist: false, rerenderContent: false });

const contentReady = fetch('/api/content')
  .then(async (response) => {
    if (!response.ok) throw new Error(`Content request failed (${response.status}).`);
    const content = await response.json();
    if (!Array.isArray(content.projects) || !Array.isArray(content.experiences) || !Array.isArray(content.certificates)) {
      throw new Error('The content API returned an invalid response.');
    }
    loadedContent = content;
    hasContentError = false;
    applySiteContent(content.site, currentLang);
    renderProjects(content.projects);
    renderExperience(content.experiences);
    renderExpertises(content.expertises);
    renderCertificates(content.certificates);
    return content;
  })
  .catch((error) => {
    console.error('Unable to load portfolio content:', error);
    hasContentError = true;
    showContentError(getCopy(currentLang).status.loadError);
    return null;
  });

// Mobile Menu Toggle & Behavior
if (navToggle && navMenu) {
  const setMenuState = (isOpen) => {
    const copy = getCopy(currentLang);
    navMenu.classList.toggle('hidden', !isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? copy.nav.menuClose : copy.nav.menuOpen);
    if (navIconOpen && navIconClose) {
      navIconOpen.classList.toggle('hidden', isOpen);
      navIconClose.classList.toggle('hidden', !isOpen);
    }
  };

  navToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = navMenu.classList.contains('hidden');
    setMenuState(willOpen);
  });

  // Close when clicking any nav link
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth < 1024) {
        setMenuState(false);
      }
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
      setMenuState(false);
    }
  });

  // Close on Escape key for keyboard accessibility
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !navMenu.classList.contains('hidden')) {
      setMenuState(false);
      navToggle.focus();
    }
  });

  // Reset on window resize
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024) {
      setMenuState(false);
    }
  });
}

// Obfuscated Contact Actions (Anti-Scrape Protection)
const contactEmailBtn = document.querySelector('#btn-contact-email');
const copyEmailBtn = document.querySelector('#btn-copy-email');
const contactWaBtn = document.querySelector('#btn-contact-wa');

if (contactEmailBtn) {
  contactEmailBtn.addEventListener('click', (e) => {
    e.preventDefault();
    window.location.href = `mailto:${getLiveEmail()}`;
  });
}

if (copyEmailBtn) {
  copyEmailBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(getLiveEmail());
      const label = copyEmailBtn.querySelector('.copy-label');
      if (label) {
        label.textContent = getCopy(currentLang).contact.copiedBtn;
        copyEmailBtn.classList.add('bg-blue', 'text-white', 'border-blue');
        setTimeout(() => {
          label.textContent = getCopy(currentLang).contact.copyBtn;
          copyEmailBtn.classList.remove('bg-blue', 'text-white', 'border-blue');
        }, 2200);
      }
    } catch {
      window.location.href = `mailto:${getLiveEmail()}`;
    }
  });
}

if (contactWaBtn) {
  contactWaBtn.addEventListener('click', (e) => {
    e.preventDefault();
    window.open(getLiveWaUrl(), '_blank', 'noopener,noreferrer');
  });
}

// ── Scroll Spy with Bottom-Threshold Support ────────────────────────────────
const sections = [...document.querySelectorAll('section[id]')];
const allNavLinks = [...document.querySelectorAll('nav a[href^="#"]')];

const setActiveNavLink = (currentId) => {
  allNavLinks.forEach((link) => {
    const isActive = link.getAttribute('href') === `#${currentId}`;
    link.classList.toggle('text-blue', isActive);
    link.classList.toggle('is-active', isActive && !link.classList.contains('mobile-nav-link'));
    if (isActive) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
    if (!link.classList.contains('mobile-nav-link')) {
      link.classList.toggle('text-navySoft', !isActive);
    }
  });
};

if (sections.length && allNavLinks.length) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      // If we are at the bottom of the page, let the scroll listener lock to #contact
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 70;
      if (atBottom) {
        setActiveNavLink('contact');
        return;
      }

      const visibleEntries = entries.filter((entry) => entry.isIntersecting);
      if (!visibleEntries.length) return;

      const currentId = visibleEntries[0].target.id;
      setActiveNavLink(currentId);
    },
    {
      rootMargin: '-20% 0px -55% 0px',
      threshold: [0.15, 0.35, 0.55]
    }
  );

  sections.forEach((section) => navObserver.observe(section));

  // Explicit window scroll listener to fix bottom section (Contact) highlight bug
  window.addEventListener(
    'scroll',
    () => {
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 70;
      if (atBottom) {
        setActiveNavLink('contact');
      }
    },
    { passive: true }
  );
}

// ── Dynamic CV PDF Generation ───────────────────────────────────────────────
const cvButtons = document.querySelectorAll('.btn-download-cv');
cvButtons.forEach((btn) => {
  btn.addEventListener('click', async (e) => {
    e.preventDefault();
    const label = btn.querySelector('.btn-cv-text') || btn;
    const key = label.dataset?.i18n || 'nav.downloadCv';

    try {
      label.textContent = getCopy(currentLang).status.generatingPdf;
      btn.disabled = true;

      const [content, { generateAndDownloadCV }] = await Promise.all([
        contentReady,
        import('./cvGenerator.js')
      ]);
      if (!content) throw new Error('Portfolio content is unavailable.');

      // Allow UI update tick before synchronous canvas/pdf work
      await new Promise((resolve) => setTimeout(resolve, 60));

      await generateAndDownloadCV({ content, lang: currentLang });

      label.textContent = getCopy(currentLang).status.downloadedPdf;
      setTimeout(() => {
        label.textContent = getByPath(getCopy(currentLang), key) || getCopy(currentLang).nav.downloadCv;
        btn.disabled = false;
      }, 2000);
    } catch (err) {
      console.error('Error generating CV PDF:', err);
      label.textContent = getCopy(currentLang).status.downloadFailed;
      setTimeout(() => {
        label.textContent = getByPath(getCopy(currentLang), key) || getCopy(currentLang).nav.downloadCv;
        btn.disabled = false;
      }, 2500);
    }
  });
});
}
