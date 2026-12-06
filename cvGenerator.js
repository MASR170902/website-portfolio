import { jsPDF } from 'jspdf';
import { getProtectedEmail, getProtectedPhone } from './contactDetails.js';

/**
 * Extracts portfolio content from the DOM and builds an A4 PDF resume.
 * Every line is placed manually with one line-height rule, so spacing is
 * predictable and does not depend on jsPDF's lineHeightFactor.
 */
export async function generateAndDownloadCV({ content = null, lang = null } = {}) {
  const site = content?.site || null;
  const resolvedLang = lang || (document.documentElement.lang === 'id' ? 'id' : 'en');
  const isIndonesian = resolvedLang === 'id';
  const rawFullName = (site?.hero?.fullName || '').replace(/[\r\n]+/g, ' ').trim();
  const fullName = rawFullName
    || document.querySelector('#about-portrait-img, #about img[alt^="Portrait of"]')?.alt.replace(/^Portrait of\s+/i, '').trim()
    || 'Muhammad Abdul Rasyid';
  const safeFileSlug = fullName.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'Portfolio';

  const headers = site?.headers || {};
  const pickHeader = (enKey, idKey, fallback) => {
    const raw = isIndonesian ? (headers[idKey] || headers[enKey]) : headers[enKey];
    const normalized = typeof raw === 'string' ? raw.replace(/[\r\n]+/g, ' ').trim() : '';
    return normalized || fallback;
  };

  const cvText = isIndonesian
    ? {
        summaryHeading: 'Ringkasan Profesional',
        summaryFallback: 'Systems engineer dengan keahlian di mikrokontroler embedded, virtualisasi Proxmox VE, routing multi-subnet MikroTik, dan infrastruktur Linux.',
        experienceHeading: pickHeader('experienceHeadingEn', 'experienceHeadingId', 'Pengalaman Profesional'),
        projectsHeading: pickHeader('projectsHeadingEn', 'projectsHeadingId', 'Proyek Rekayasa Pilihan'),
        expertiseHeading: pickHeader('expertiseHeadingEn', 'expertiseHeadingId', 'Keahlian Teknis Utama'),
        certificatesHeading: pickHeader('certificatesHeadingMainEn', 'certificatesHeadingMainId', 'Sertifikat & Pelatihan'),
        credentialLabel: 'Nomor Sertifikat',
        viewCertificate: 'Lihat sertifikat',
        verifyOnline: 'Verifikasi online',
        pageOf: (page, total) => `Halaman ${page} dari ${total}`,
        fileName: `CV_${safeFileSlug}_ID.pdf`
      }
    : {
        summaryHeading: 'Professional Summary',
        summaryFallback: 'Systems engineer with expertise across embedded microcontrollers, Proxmox VE virtualization, multi-subnet MikroTik routing, and Linux infrastructure.',
        experienceHeading: pickHeader('experienceHeadingEn', 'experienceHeadingId', 'Professional Experience'),
        projectsHeading: pickHeader('projectsHeadingEn', 'projectsHeadingId', 'Featured Technical Projects'),
        expertiseHeading: pickHeader('expertiseHeadingEn', 'expertiseHeadingId', 'Core Technical Proficiencies'),
        certificatesHeading: pickHeader('certificatesHeadingMainEn', 'certificatesHeadingMainId', 'Certificates & Course Completions'),
        credentialLabel: 'Credential ID',
        viewCertificate: 'View certificate',
        verifyOnline: 'Verify online',
        pageOf: (page, total) => `Page ${page} of ${total}`,
        fileName: `CV_${safeFileSlug}.pdf`
      };

  const doc = new jsPDF({ format: 'a4', unit: 'mm', orientation: 'portrait' });

  // ── Page geometry ───────────────────────────────────────────────────────────
  const PAGE_W = 210;
  const PAGE_H = 297;
  const MARGIN_X = 16;
  const MARGIN_TOP = 18;
  const MARGIN_BOTTOM = 17; // room for footer
  const CONTENT_W = PAGE_W - MARGIN_X * 2; // 178mm
  const RIGHT_X = MARGIN_X + CONTENT_W;

  // ── Spacing scale (mm). Use ONLY these numbers for gaps ─────────────────────
  const GAP = {
    xs: 1.2,       // between bullets
    sm: 2.5,       // title -> content
    md: 5,         // between items (projects, roles)
    lg: 9          // before a section header
  };

  // ── Typography ──────────────────────────────────────────────────────────────
  const PT = 0.3528;     // 1pt in mm
  const LH_FACTOR = 1.45;
  const lh = (size) => size * PT * LH_FACTOR; // line height in mm for a font size

  const SIZE = {
    name: 19,
    role: 9.5,
    meta: 8,
    section: 10.5,
    itemTitle: 9.5,
    sub: 8.5,
    body: 8.5,
    tag: 7.5
  };

  // ── Colors ──────────────────────────────────────────────────────────────────
  const NAVY = [32, 51, 79];
  const BLUE = [38, 118, 243];
  const BODY = [52, 71, 97];
  const MUTED = [102, 117, 138];
  const LINE = [215, 222, 232];

  let y = MARGIN_TOP;

  // ── Helpers ─────────────────────────────────────────────────────────────────
  /** Strip characters Helvetica (WinAnsi) cannot draw, so widths stay correct. */
  const clean = (t = '') =>
    String(t)
      .replace(/\u2192|\u21D2/g, '->')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\u2014/g, ' - ')
      .replace(/\u2013/g, '-')
      .replace(/\u2026/g, '...')
      .replace(/[\u00A0\u2009\u202F]/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/[^\u0020-\u007E\u00A0-\u00FF\u2022]/g, '')
      .trim();

  const font = (style, size, color) => {
    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    doc.setTextColor(...color);
  };

  /** Starts a new page if `needed` mm does not fit. */
  const ensureSpace = (needed) => {
    if (y + needed > PAGE_H - MARGIN_BOTTOM) {
      doc.addPage();
      y = MARGIN_TOP;
      return true;
    }
    return false;
  };

  /** Draws one line; text baseline sits at y + ascent so blocks stack evenly. */
  const drawLine = (text, x, opts = {}) => {
    doc.text(text, x, y, opts);
  };

  /**
   * Draws a wrapped paragraph. Lines are placed one by one at lh(size).
   * Justified lines are spread word by word. The last line stays left-aligned,
   * and a line is left alone if justifying would open large gaps.
   */
  const paragraph = (text, { x = MARGIN_X, width = CONTENT_W, size = SIZE.body, style = 'normal', color = BODY, justify = true } = {}) => {
    const str = clean(text);
    if (!str) return;
    font(style, size, color);
    const lines = doc.splitTextToSize(str, width);
    const step = lh(size);

    lines.forEach((line, i) => {
      ensureSpace(step);
      font(style, size, color);
      y += step;

      const isLast = i === lines.length - 1;
      const words = line.split(' ');
      if (justify && !isLast && words.length > 1) {
        const wordsW = words.reduce((sum, w) => sum + doc.getTextWidth(w), 0);
        const gap = (width - wordsW) / (words.length - 1);
        const normalGap = doc.getTextWidth(' ');
        if (gap <= normalGap * 2.2) {
          let cx = x;
          words.forEach((w) => {
            doc.text(w, cx, y);
            cx += doc.getTextWidth(w) + gap;
          });
          return;
        }
      }
      doc.text(line, x, y);
    });
  };

  const sectionHeader = (title) => {
    font('bold', SIZE.section, NAVY);
    const titleLines = doc.splitTextToSize(clean(title).toUpperCase(), CONTENT_W);
    ensureSpace(GAP.lg + titleLines.length * lh(SIZE.section) + GAP.sm + 20); // keep header with its content
    y += GAP.lg;
    titleLines.forEach((line) => {
      y += lh(SIZE.section);
      drawLine(line, MARGIN_X);
    });
    y += 1.8;
    doc.setDrawColor(...BLUE);
    doc.setLineWidth(0.6);
    doc.line(MARGIN_X, y, RIGHT_X, y);
    y += GAP.sm;
  };

  const loadImageAsBase64 = (url) =>
    new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext('2d').drawImage(img, 0, 0);
        resolve({ data: canvas.toDataURL('image/jpeg', 0.92), w: img.naturalWidth, h: img.naturalHeight });
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });

  // ── 1. Header ───────────────────────────────────────────────────────────────
  const PHOTO_W = 26;
  const PHOTO_H = 34; // 3:4 portrait, matches the ID-style photo
  const headerTop = y;

  let photo = null;
  const imgEl = document.querySelector('#about-portrait-img, #about img');
  const portraitSrc = imgEl?.currentSrc || imgEl?.src || site?.about?.portraitUrl || '';
  if (portraitSrc) photo = await loadImageAsBase64(portraitSrc);
  if (!photo) photo = await loadImageAsBase64('./profil.webp');

  if (photo) {
    // Center-crop to the target ratio via a canvas so the photo is never stretched
    const target = PHOTO_W / PHOTO_H;
    const srcRatio = photo.w / photo.h;
    const tmp = await new Promise((resolve) => {
      const im = new Image();
      im.onload = () => {
        let sw = im.naturalWidth, sh = im.naturalHeight, sx = 0, sy = 0;
        if (srcRatio > target) { sw = sh * target; sx = (im.naturalWidth - sw) / 2; }
        else { sh = sw / target; sy = 0; }
        const c = document.createElement('canvas');
        c.width = Math.round(sw);
        c.height = Math.round(sh);
        c.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.92));
      };
      im.onerror = () => resolve(null);
      im.src = photo.data;
    });
    if (tmp) {
      doc.addImage(tmp, 'JPEG', RIGHT_X - PHOTO_W, headerTop, PHOTO_W, PHOTO_H);
      doc.setDrawColor(...LINE);
      doc.setLineWidth(0.3);
      doc.rect(RIGHT_X - PHOTO_W, headerTop, PHOTO_W, PHOTO_H);
    }
  }

  const profileRoles = Array.from(document.querySelectorAll('#profile-roles span'))
    .map((role) => clean(role.textContent))
    .filter(Boolean);
  const roleTitle = profileRoles.join('  |  ');
  const roleLines = doc.splitTextToSize(roleTitle, CONTENT_W - PHOTO_W - 6);

  font('bold', SIZE.name, NAVY);
  y += lh(SIZE.name);
  drawLine(clean(fullName), MARGIN_X);

  font('bold', SIZE.role, BLUE);
  roleLines.forEach((line) => {
    y += GAP.xs + lh(SIZE.role);
    drawLine(line, MARGIN_X);
  });

  y += GAP.sm;
  font('normal', SIZE.meta, MUTED);
  const location = clean(document.querySelector('[data-cv-location]')?.dataset.cvLocation)
    || clean(isIndonesian ? (site?.hero?.locationLabelId || site?.hero?.locationLabel) : site?.hero?.locationLabel);
  const email = clean(site?.contact?.email) || getProtectedEmail();
  const phone = clean(site?.contact?.phoneDisplay) || getProtectedPhone();
  const configuredSocials = [site?.contact?.githubUrl, site?.contact?.linkedinUrl]
    .filter((url) => typeof url === 'string' && /^https?:\/\//i.test(url))
    .map((url) => clean(url.replace(/^https?:\/\//i, '').replace(/\/$/, '')));
  const domSocialLinks = Array.from(document.querySelectorAll('#hero a[href^="https://"]'))
    .map((link) => clean(link.href.replace(/^https:\/\//, '').replace(/\/$/, '')))
    .filter(Boolean);
  const socialLinks = configuredSocials.length ? configuredSocials : domSocialLinks;
  [
    location,
    [email, phone].filter(Boolean).join('  |  '),
    socialLinks.join('  |  ')
  ].filter(Boolean).forEach((txt) => {
    y += lh(SIZE.meta);
    const lines = doc.splitTextToSize(clean(txt), CONTENT_W - PHOTO_W - 6);
    lines.forEach((line, index) => {
      if (index > 0) y += lh(SIZE.meta);
      drawLine(line, MARGIN_X);
    });
  });

  y = Math.max(y, headerTop + PHOTO_H) + GAP.md;
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.3);
  doc.line(MARGIN_X, y, RIGHT_X, y);

  // ── 2. Professional Summary ─────────────────────────────────────────────────
  sectionHeader(cvText.summaryHeading);

  const aboutParagraphs = Array.from(document.querySelectorAll('#about .about-copy p'))
    .map((p) => p.textContent.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const summary = aboutParagraphs.length
    ? [
        clean(document.querySelector('#hero .prose-copy')?.textContent),
        ...aboutParagraphs
      ].filter(Boolean).join(' ')
    : cvText.summaryFallback;

  paragraph(summary);

  // ── 3. Professional Experience ──────────────────────────────────────────────
  sectionHeader(cvText.experienceHeading);

  const roles = Array.from(document.querySelectorAll('#experience article'));
  roles.forEach((article, idx) => {
    const title = clean(article.querySelector('.role-title')?.textContent) || 'Engineer';
    const period = clean(article.querySelector('.role-period')?.textContent);
    const company = clean(article.querySelector('.role-company')?.textContent);
    const bullets = Array.from(article.querySelectorAll('ul li')).map((li) =>
      clean(li.textContent.replace(/^[\u2022\s-]+/, ''))
    );

    if (idx > 0) y += GAP.md;
    ensureSpace(lh(SIZE.itemTitle) + lh(SIZE.sub) + lh(SIZE.body) * 3);

    font('bold', SIZE.itemTitle, NAVY);
    y += lh(SIZE.itemTitle);
    drawLine(title, MARGIN_X);
    font('bold', SIZE.meta, BLUE);
    drawLine(period, RIGHT_X, { align: 'right' });

    if (company) {
      font('italic', SIZE.sub, MUTED);
      y += lh(SIZE.sub);
      drawLine(company, MARGIN_X);
    }
    y += GAP.xs;

    bullets.forEach((b, bi) => {
      if (bi > 0) y += GAP.xs;
      ensureSpace(lh(SIZE.body) * 2);
      const bulletY = y + lh(SIZE.body);
      font('bold', SIZE.body, BLUE);
      doc.text('-', MARGIN_X + 1, bulletY);
      paragraph(b, { x: MARGIN_X + 5, width: CONTENT_W - 5 });
    });
  });

  // ── 4. Featured Projects ────────────────────────────────────────────────────
  sectionHeader(cvText.projectsHeading);

  const projects = Array.from(document.querySelectorAll('#projects article'));
  projects.forEach((article, idx) => {
    const title = clean(article.querySelector('h3')?.textContent) || 'Project';
    const titleLines = doc.splitTextToSize(title, CONTENT_W);
    const raw = clean(article.querySelector('.project-description')?.textContent || article.querySelector('p.mt-2\\.5')?.textContent);
    const desc = raw;
    const category = clean(article.querySelector('.project-category, .p-6 div > span.rounded-full')?.textContent);
    const projectLinks = Array.from(article.querySelectorAll('a[href^="https://"]'))
      .map((link) => ({
        label: clean(link.textContent.replace(/[\u2197\u2192]/g, '').trim()) || 'Project link',
        url: link.href
      }));
    const tags = Array.from(article.querySelectorAll('.border-t span.rounded-full'))
      .map((s) => clean(s.textContent))
      .filter(Boolean);
    const tagLines = tags.length
      ? doc.splitTextToSize(tags.join('  |  '), CONTENT_W)
      : [];

    if (idx > 0) y += GAP.md;
    ensureSpace(
      lh(SIZE.itemTitle) * titleLines.length +
      (category ? lh(SIZE.tag) : 0) +
      projectLinks.length * lh(SIZE.tag) +
      lh(SIZE.tag) * Math.min(tagLines.length, 2) +
      lh(SIZE.body) * 2 + GAP.sm
    );

    font('bold', SIZE.itemTitle, NAVY);
    titleLines.forEach((line) => {
      y += lh(SIZE.itemTitle);
      drawLine(line, MARGIN_X);
    });

    if (category) {
      y += GAP.xs;
      font('bold', SIZE.tag, BLUE);
      y += lh(SIZE.tag);
      drawLine(category, MARGIN_X);
    }

    projectLinks.forEach(({ label, url }) => {
      y += GAP.xs;
      font('normal', SIZE.tag, BLUE);
      const linkLines = doc.splitTextToSize(`${label}: ${url}`, CONTENT_W);
      linkLines.forEach((line) => {
        y += lh(SIZE.tag);
        doc.text(line, MARGIN_X, y, { url });
      });
    });

    if (tagLines.length) {
      y += GAP.xs;
      font('normal', SIZE.tag, BLUE);
      tagLines.forEach((t) => {
        y += lh(SIZE.tag);
        drawLine(t, MARGIN_X);
      });
    }

    y += GAP.xs;
    paragraph(desc);
  });

  // ── 5. Expertise ────────────────────────────────────────────────────────────
  sectionHeader(cvText.expertiseHeading);

  const cards = Array.from(document.querySelectorAll('#expertise-list .expertise-card, #expertise .rounded-2xl'))
    .map((card) => ({
      name: clean(card.querySelector('.expertise-title, h3')?.textContent),
      skills: Array.from(card.querySelectorAll('span.rounded-full')).map((s) => clean(s.textContent)).filter(Boolean)
    }))
    .filter((c) => c.name);

  if (cards.length) {
    // One shared label column keeps every skill list on the same left edge
    font('bold', SIZE.body, NAVY);
    const labelW = Math.max(...cards.map((c) => doc.getTextWidth(`${c.name}:`))) + 3;
    const skillsW = CONTENT_W - labelW;

    cards.forEach((c, i) => {
      if (i > 0) y += GAP.xs + 0.8;
      font('normal', SIZE.body, BODY);
      const lines = doc.splitTextToSize(c.skills.join('  \u2022  '), skillsW);
      ensureSpace(lh(SIZE.body) * lines.length);

      font('bold', SIZE.body, NAVY);
      doc.text(`${c.name}:`, MARGIN_X, y + lh(SIZE.body));

      font('normal', SIZE.body, BODY);
      lines.forEach((ln) => {
        y += lh(SIZE.body);
        doc.text(ln, MARGIN_X + labelW, y);
      });
    });
  }

  // ── 6. Certificates ─────────────────────────────────────────────────────────
  sectionHeader(cvText.certificatesHeading);

  const certificates = Array.from(document.querySelectorAll('#certificate-list .certificate-item'))
    .map((article) => ({
      title: clean(article.querySelector('.certificate-title')?.textContent),
      issuer: clean(article.querySelector('.certificate-issuer')?.textContent),
      date: clean(article.querySelector('.certificate-date')?.textContent),
      credentialId: clean(article.querySelector('.certificate-id')?.textContent),
      note: clean(article.querySelector('.certificate-note')?.textContent),
      fileUrl: article.querySelector('.certificate-file-link')?.href,
      verificationUrl: article.querySelector('.certificate-verify-link')?.href
    }))
    .filter((certificate) => certificate.title);

  certificates.forEach((certificate, index) => {
    const titleLines = doc.splitTextToSize(clean(certificate.title), CONTENT_W);
    const details = [
      certificate.issuer,
      certificate.date,
      certificate.credentialId ? `${cvText.credentialLabel}: ${certificate.credentialId}` : ''
    ].filter(Boolean).join('  |  ');
    const detailLines = doc.splitTextToSize(clean(details), CONTENT_W);
    const noteLines = certificate.note ? doc.splitTextToSize(clean(certificate.note), CONTENT_W) : [];
    const blockHeight =
      titleLines.length * lh(SIZE.itemTitle) +
      detailLines.length * lh(SIZE.sub) +
      noteLines.length * lh(SIZE.body) +
      lh(SIZE.tag) +
      GAP.xs * (certificate.note ? 2 : 1);

    if (index > 0) y += GAP.sm;
    ensureSpace(blockHeight);

    font('bold', SIZE.itemTitle, NAVY);
    titleLines.forEach((line) => {
      y += lh(SIZE.itemTitle);
      drawLine(line, MARGIN_X);
    });

    font('normal', SIZE.sub, MUTED);
    detailLines.forEach((line) => {
      y += lh(SIZE.sub);
      drawLine(line, MARGIN_X);
    });

    if (noteLines.length) {
      y += GAP.xs;
      noteLines.forEach((line) => {
        y += lh(SIZE.body);
        font('normal', SIZE.body, BODY);
        drawLine(line, MARGIN_X);
      });
    }

    y += GAP.xs;
    font('bold', SIZE.tag, BLUE);
    y += lh(SIZE.tag);
    if (certificate.fileUrl) {
      doc.text(cvText.viewCertificate, MARGIN_X, y, { url: certificate.fileUrl });
    }
    if (certificate.verificationUrl) {
      const verifyLabel = cvText.verifyOnline;
      const linkX = MARGIN_X + doc.getTextWidth(cvText.viewCertificate) + 6;
      doc.text(verifyLabel, linkX, y, { url: certificate.verificationUrl });
    }
  });

  const footerSiteUrl =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      ? 'https://abdulrasyid.my.id/'
      : `${window.location.origin}/`;

  // ── 7. Footer on every page ─────────────────────────────────────────────────
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.2);
    doc.line(MARGIN_X, PAGE_H - 12, RIGHT_X, PAGE_H - 12);
    font('normal', 7.5, MUTED);
    doc.text(`${clean(fullName)}  |  Curriculum Vitae  |  ${footerSiteUrl}`, MARGIN_X, PAGE_H - 8);
    doc.text(cvText.pageOf(i, total), RIGHT_X, PAGE_H - 8, { align: 'right' });
  }

  doc.save(cvText.fileName);
}
