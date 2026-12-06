import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import express from 'express';
import rateLimit from 'express-rate-limit';
import session from 'express-session';
import helmet from 'helmet';
import multer from 'multer';
import {
  createContentItem,
  createDatabase,
  deleteContentItem,
  listContent,
  reorderContentItems,
  restoreAllContent,
  updateContentItem,
  updateSiteContent
} from './database.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(ROOT, '.env'), quiet: true });
const VALID_TYPES = new Set(['projects', 'experiences', 'expertises', 'certificates']);
const VALID_EXPERTISE_ICONS = new Set(['server', 'network', 'terminal', 'activity', 'cpu', 'shield']);
const ID_PATTERN = /^[a-zA-Z0-9_-]{1,100}$/;
const FILE_SIGNATURES = {
  'application/pdf': (buffer) => buffer.subarray(0, 5).toString('ascii') === '%PDF-',
  'image/jpeg': (buffer) => buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
  'image/png': (buffer) => buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
  'image/webp': (buffer) =>
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
};
const MIME_EXTENSIONS = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};

class SQLiteSessionStore extends session.Store {
  constructor(db) {
    super();
    this.db = db;
    this.getStatement = db.prepare(
      'SELECT session, expires_at FROM admin_sessions WHERE sid = ?'
    );
    this.setStatement = db.prepare(
      'INSERT INTO admin_sessions (sid, session, expires_at) VALUES (?, ?, ?) ON CONFLICT(sid) DO UPDATE SET session = excluded.session, expires_at = excluded.expires_at'
    );
    this.touchStatement = db.prepare(
      'UPDATE admin_sessions SET expires_at = ? WHERE sid = ?'
    );
    this.deleteStatement = db.prepare('DELETE FROM admin_sessions WHERE sid = ?');
  }

  get(sid, callback) {
    try {
      const row = this.getStatement.get(sid);
      if (!row || row.expires_at <= Date.now()) {
        this.deleteStatement.run(sid);
        callback(null, null);
        return;
      }
      callback(null, JSON.parse(row.session));
    } catch (error) {
      callback(error);
    }
  }

  set(sid, value, callback = () => {}) {
    try {
      const expiresAt = value.cookie?.expires
        ? new Date(value.cookie.expires).getTime()
        : Date.now() + (value.cookie?.maxAge ?? 24 * 60 * 60 * 1000);
      this.setStatement.run(sid, JSON.stringify(value), expiresAt);
      callback(null);
    } catch (error) {
      callback(error);
    }
  }

  touch(sid, value, callback = () => {}) {
    try {
      const expiresAt = value.cookie?.expires
        ? new Date(value.cookie.expires).getTime()
        : Date.now() + (value.cookie?.maxAge ?? 24 * 60 * 60 * 1000);
      this.touchStatement.run(expiresAt, sid);
      callback(null);
    } catch (error) {
      callback(error);
    }
  }

  destroy(sid, callback = () => {}) {
    try {
      this.deleteStatement.run(sid);
      callback(null);
    } catch (error) {
      callback(error);
    }
  }
}

function requiredText(value, field, maxLength) {
  if (typeof value !== 'string') throw new Error(`${field} is required.`);
  const result = value.trim();
  if (!result || result.length > maxLength) {
    throw new Error(`${field} must contain 1 to ${maxLength} characters.`);
  }
  return result;
}

function optionalText(value, field, maxLength) {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value !== 'string') throw new Error(`${field} must be text.`);
  const result = value.trim();
  if (result.length > maxLength) throw new Error(`${field} must be at most ${maxLength} characters.`);
  return result;
}

function validateUrl(value, field, { required = false } = {}) {
  const result = optionalText(value, field, 2048);
  if (!result && required) throw new Error(`${field} is required.`);
  if (result) {
    let url;
    try {
      url = new URL(result);
    } catch {
      throw new Error(`${field} must be a valid HTTP or HTTPS URL.`);
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      throw new Error(`${field} must use HTTP or HTTPS.`);
    }
  }
  return result;
}

function validateAssetPath(value, field, { required = false } = {}) {
  const result = optionalText(value, field, 2048);
  if (!result && required) throw new Error(`${field} is required.`);
  if (!result) return result;
  if (result.includes('..')) {
    throw new Error(`${field} must point to an uploaded asset or a certificate file.`);
  }
  if (/^\/(?:uploads|certificates)\/[a-zA-Z0-9._-]+$/.test(result)) {
    return result;
  }
  if (/^https?:\/\//i.test(result)) {
    return validateUrl(result, field, { required });
  }
  throw new Error(`${field} must point to an uploaded asset or a certificate file.`);
}

function validateImagePath(value, field, { allowDefaultPortrait = false } = {}) {
  const trimmed = optionalText(value, field, 2048);
  if (allowDefaultPortrait && (trimmed === './profil.webp' || trimmed === '/profil.webp')) {
    return trimmed;
  }
  const result = validateAssetPath(trimmed, field);
  if (
    result &&
    /^\/(?:uploads|certificates)\//.test(result) &&
    !/\.(?:jpe?g|png|webp)$/i.test(result)
  ) {
    throw new Error(`${field} must be a JPEG, PNG, or WebP image.`);
  }
  return result;
}

function stringArray(value, field, maxItems, maxLength) {
  if (!Array.isArray(value) || value.length > maxItems) {
    throw new Error(`${field} must be a list with no more than ${maxItems} entries.`);
  }
  return value.map((item, index) => requiredText(item, `${field} item ${index + 1}`, maxLength));
}

function optionalStringArray(value, field, maxItems, maxLength) {
  if (value === undefined || value === null) return [];
  return stringArray(value, field, maxItems, maxLength);
}

function validateEmailAddress(value, field) {
  const result = requiredText(value, field, 160);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(result)) {
    throw new Error(`${field} must be a valid email address.`);
  }
  return result;
}

function validateSitePayload(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Site content must be a JSON object.');
  }
  const hero = input.hero;
  const about = input.about;
  const headers = input.headers;
  const contact = input.contact;
  if (!hero || typeof hero !== 'object' || Array.isArray(hero)) throw new Error('Hero section is required.');
  if (!about || typeof about !== 'object' || Array.isArray(about)) throw new Error('About section is required.');
  if (!headers || typeof headers !== 'object' || Array.isArray(headers)) throw new Error('Section headers are required.');
  if (!contact || typeof contact !== 'object' || Array.isArray(contact)) throw new Error('Contact settings are required.');

  if (!Array.isArray(about.pillars) || about.pillars.length !== 3) {
    throw new Error('About pillars must contain exactly 3 items.');
  }
  const pillars = about.pillars.map((pillar, index) => {
    if (!pillar || typeof pillar !== 'object' || Array.isArray(pillar)) {
      throw new Error(`About pillar ${index + 1} is invalid.`);
    }
    return {
      labelEn: requiredText(pillar.labelEn, `Pillar ${index + 1} label (EN)`, 80),
      labelId: optionalText(pillar.labelId, `Pillar ${index + 1} label (ID)`, 80),
      titleEn: requiredText(pillar.titleEn, `Pillar ${index + 1} title (EN)`, 120),
      titleId: optionalText(pillar.titleId, `Pillar ${index + 1} title (ID)`, 120),
      descEn: requiredText(pillar.descEn, `Pillar ${index + 1} description (EN)`, 400),
      descId: optionalText(pillar.descId, `Pillar ${index + 1} description (ID)`, 400)
    };
  });

  const digits = requiredText(contact.whatsappDigits, 'WhatsApp digits', 20).replace(/[^0-9]/g, '');
  if (digits.length < 8 || digits.length > 18) {
    throw new Error('WhatsApp number must contain 8 to 18 digits.');
  }

  return {
    hero: {
      fullName: requiredText(hero.fullName, 'Full name', 120),
      locationLabel: requiredText(hero.locationLabel, 'Location (EN)', 160),
      locationLabelId: optionalText(hero.locationLabelId, 'Location (ID)', 160),
      eyebrowEn: requiredText(hero.eyebrowEn, 'Hero eyebrow (EN)', 160),
      eyebrowId: optionalText(hero.eyebrowId, 'Hero eyebrow (ID)', 160),
      titleLine1En: requiredText(hero.titleLine1En, 'Hero title line 1 (EN)', 120),
      titleLine1Id: optionalText(hero.titleLine1Id, 'Hero title line 1 (ID)', 120),
      titleLine2En: requiredText(hero.titleLine2En, 'Hero title line 2 (EN)', 120),
      titleLine2Id: optionalText(hero.titleLine2Id, 'Hero title line 2 (ID)', 120),
      rolesEn: stringArray(hero.rolesEn, 'Roles (EN)', 8, 60),
      rolesId: optionalStringArray(hero.rolesId, 'Roles (ID)', 8, 60),
      bioEn: requiredText(hero.bioEn, 'Hero bio (EN)', 1200),
      bioId: optionalText(hero.bioId, 'Hero bio (ID)', 1200)
    },
    about: {
      headingEn: requiredText(about.headingEn, 'About heading (EN)', 200),
      headingId: optionalText(about.headingId, 'About heading (ID)', 200),
      subtitleEn: requiredText(about.subtitleEn, 'About subtitle (EN)', 400),
      subtitleId: optionalText(about.subtitleId, 'About subtitle (ID)', 400),
      portraitUrl: validateImagePath(about.portraitUrl, 'Portrait image', { allowDefaultPortrait: true }) || './profil.webp',
      paragraphsEn: stringArray(about.paragraphsEn, 'About paragraphs (EN)', 8, 2000),
      paragraphsId: optionalStringArray(about.paragraphsId, 'About paragraphs (ID)', 8, 2000),
      pillars
    },
    headers: {
      projectsHeadingEn: requiredText(headers.projectsHeadingEn, 'Projects heading (EN)', 200),
      projectsHeadingId: optionalText(headers.projectsHeadingId, 'Projects heading (ID)', 200),
      projectsSubtitleEn: requiredText(headers.projectsSubtitleEn, 'Projects subtitle (EN)', 400),
      projectsSubtitleId: optionalText(headers.projectsSubtitleId, 'Projects subtitle (ID)', 400),
      experienceHeadingEn: requiredText(headers.experienceHeadingEn, 'Experience heading (EN)', 200),
      experienceHeadingId: optionalText(headers.experienceHeadingId, 'Experience heading (ID)', 200),
      experienceSubtitleEn: requiredText(headers.experienceSubtitleEn, 'Experience subtitle (EN)', 400),
      experienceSubtitleId: optionalText(headers.experienceSubtitleId, 'Experience subtitle (ID)', 400),
      expertiseHeadingEn: requiredText(headers.expertiseHeadingEn, 'Expertise heading (EN)', 200),
      expertiseHeadingId: optionalText(headers.expertiseHeadingId, 'Expertise heading (ID)', 200),
      expertiseSubtitleEn: requiredText(headers.expertiseSubtitleEn, 'Expertise subtitle (EN)', 400),
      expertiseSubtitleId: optionalText(headers.expertiseSubtitleId, 'Expertise subtitle (ID)', 400),
      certificatesHeadingMainEn: requiredText(headers.certificatesHeadingMainEn, 'Certificates heading (EN)', 200),
      certificatesHeadingMainId: optionalText(headers.certificatesHeadingMainId, 'Certificates heading (ID)', 200),
      certificatesHeadingMutedEn: requiredText(headers.certificatesHeadingMutedEn, 'Certificates sub-heading (EN)', 200),
      certificatesHeadingMutedId: optionalText(headers.certificatesHeadingMutedId, 'Certificates sub-heading (ID)', 200),
      contactHeadingEn: requiredText(headers.contactHeadingEn, 'Contact heading (EN)', 200),
      contactHeadingId: optionalText(headers.contactHeadingId, 'Contact heading (ID)', 200),
      contactSubtitleEn: requiredText(headers.contactSubtitleEn, 'Contact subtitle (EN)', 400),
      contactSubtitleId: optionalText(headers.contactSubtitleId, 'Contact subtitle (ID)', 400)
    },
    contact: {
      email: validateEmailAddress(contact.email, 'Contact email'),
      phoneDisplay: requiredText(contact.phoneDisplay, 'Display phone', 40),
      whatsappDigits: digits,
      whatsappMessageEn: requiredText(contact.whatsappMessageEn, 'WhatsApp message (EN)', 400),
      whatsappMessageId: optionalText(contact.whatsappMessageId, 'WhatsApp message (ID)', 400),
      githubUrl: validateUrl(contact.githubUrl, 'GitHub URL', { required: true }),
      linkedinUrl: validateUrl(contact.linkedinUrl, 'LinkedIn URL', { required: true })
    }
  };
}

function validateRecord(type, input, id) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Content must be a JSON object.');
  }

  if (type === 'projects') {
    if (!Array.isArray(input.links) || input.links.length > 10) {
      throw new Error('Project links must be a list with no more than 10 entries.');
    }
    const links = input.links.map((link, index) => {
      if (!link || typeof link !== 'object' || Array.isArray(link)) {
        throw new Error(`Project link ${index + 1} is invalid.`);
      }
      return {
        label: requiredText(link.label, `Link ${index + 1} label`, 60),
        url: validateUrl(link.url, `Link ${index + 1} URL`, { required: true })
      };
    });
    return {
      id,
      title: requiredText(input.title, 'Project title', 160),
      titleId: optionalText(input.titleId, 'Project title (ID)', 160),
      category: requiredText(input.category, 'Project category', 80),
      categoryId: optionalText(input.categoryId, 'Project category (ID)', 80),
      description: requiredText(input.description, 'Project description', 5000),
      descriptionId: optionalText(input.descriptionId, 'Project description (ID)', 5000),
      tags: stringArray(input.tags, 'Project tags', 30, 50),
      links,
      imageUrl: validateImagePath(input.imageUrl, 'Project image')
    };
  }

  if (type === 'experiences') {
    return {
      id,
      title: requiredText(input.title, 'Role title', 160),
      titleId: optionalText(input.titleId, 'Role title (ID)', 160),
      company: requiredText(input.company, 'Company', 160),
      companyId: optionalText(input.companyId, 'Company (ID)', 160),
      period: requiredText(input.period, 'Period', 100),
      periodId: optionalText(input.periodId, 'Period (ID)', 100),
      bullets: stringArray(input.bullets, 'Experience bullets', 20, 2000),
      bulletsId: optionalStringArray(input.bulletsId, 'Experience bullets (ID)', 20, 2000)
    };
  }

  if (type === 'expertises') {
    const icon = optionalText(input.icon, 'Expertise icon', 30) || 'server';
    return {
      id,
      icon: VALID_EXPERTISE_ICONS.has(icon) ? icon : 'server',
      title: requiredText(input.title, 'Expertise title', 160),
      titleId: optionalText(input.titleId, 'Expertise title (ID)', 160),
      description: requiredText(input.description, 'Expertise description', 2000),
      descriptionId: optionalText(input.descriptionId, 'Expertise description (ID)', 2000),
      tags: stringArray(input.tags, 'Expertise tags', 20, 60)
    };
  }

  return {
    id,
    title: requiredText(input.title, 'Certificate title', 200),
    issuer: requiredText(input.issuer, 'Certificate issuer', 160),
    date: optionalText(input.date, 'Certificate date', 80),
    dateId: optionalText(input.dateId, 'Certificate date (ID)', 80),
    credentialId: optionalText(input.credentialId, 'Credential ID', 160),
    fileType: input.fileType === 'pdf' ? 'pdf' : 'image',
    fileUrl: validateAssetPath(input.fileUrl, 'Certificate file', { required: true }),
    previewUrl: validateImagePath(input.previewUrl, 'Certificate preview'),
    verificationUrl: validateUrl(input.verificationUrl, 'Verification URL'),
    note: optionalText(input.note, 'Certificate note', 1000),
    noteId: optionalText(input.noteId, 'Certificate note (ID)', 1000)
  };
}

function validateRestorePayload(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Backup file must contain a JSON object.');
  }
  const site = validateSitePayload(input.site);
  const restored = { site };
  for (const type of VALID_TYPES) {
    const items = input[type];
    if (!Array.isArray(items) || items.length > 100) {
      throw new Error(`Backup "${type}" must be a list with at most 100 items.`);
    }
    const seenIds = new Set();
    restored[type] = items.map((item) => {
      const rawId = typeof item?.id === 'string' && ID_PATTERN.test(item.id) && !seenIds.has(item.id)
        ? item.id
        : crypto.randomUUID();
      seenIds.add(rawId);
      return validateRecord(type, item, rawId);
    });
  }
  return restored;
}

function isValidCsrfToken(expected, provided) {
  if (typeof expected !== 'string' || typeof provided !== 'string') return false;
  const expectedBuffer = Buffer.from(expected);
  const providedBuffer = Buffer.from(provided);
  return expectedBuffer.length === providedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, providedBuffer);
}

function requireCsrf(req, res, next) {
  if (!isValidCsrfToken(req.session.csrfToken, req.get('x-csrf-token'))) {
    res.status(403).json({ error: 'Your session expired. Reload the page and try again.' });
    return;
  }
  next();
}

function requireAdmin(req, res, next) {
  if (req.session.authenticated !== true) {
    res.status(401).json({ error: 'Please log in to continue.' });
    return;
  }
  next();
}

function validFile(file) {
  const validate = FILE_SIGNATURES[file.mimetype];
  return validate && MIME_EXTENSIONS[file.mimetype] && validate(file.buffer);
}

export function createApp({
  db = createDatabase(),
  uploadsDirectory = path.join(ROOT, 'storage/uploads'),
  staticDirectory = path.join(ROOT, 'dist'),
  env = process.env
} = {}) {
  if (!env.ADMIN_USERNAME || !env.ADMIN_PASSWORD_HASH || !env.SESSION_SECRET) {
    throw new Error('Set ADMIN_USERNAME, ADMIN_PASSWORD_HASH, and SESSION_SECRET before starting the server.');
  }
  if (env.ADMIN_USERNAME.length > 100) {
    throw new Error('ADMIN_USERNAME must be 100 characters or fewer.');
  }
  if (env.SESSION_SECRET.length < 32) {
    throw new Error('SESSION_SECRET must contain at least 32 characters.');
  }
  try {
    if (bcrypt.getRounds(env.ADMIN_PASSWORD_HASH) < 10) throw new Error();
  } catch {
    throw new Error('ADMIN_PASSWORD_HASH must be a bcrypt hash with at least 10 rounds.');
  }
  fs.mkdirSync(uploadsDirectory, { recursive: true, mode: 0o700 });

  const app = express();
  if (env.TRUST_PROXY === '1') app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        baseUri: ["'self'"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        frameSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        objectSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        upgradeInsecureRequests: env.NODE_ENV === 'production' ? [] : null
      }
    },
    crossOriginEmbedderPolicy: false
  }));
  app.use((_req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()');
    next();
  });
  app.use(express.json({ limit: '2mb' }));
  app.use(session({
    name: 'portfolio_admin',
    secret: env.SESSION_SECRET,
    store: new SQLiteSessionStore(db),
    resave: false,
    rolling: true,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
      sameSite: 'strict',
      secure: env.NODE_ENV === 'production'
    }
  }));

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 8,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many login attempts. Please wait 15 minutes and try again.' }
  });
  const adminLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 120,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many admin requests. Please wait a moment and try again.' }
  });
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 20 * 1024 * 1024, files: 1 }
  });

  app.use(['/api/auth', '/api/admin'], (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.use('/api/admin', adminLimiter);

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

  app.get('/api/auth/session', (req, res, next) => {
    if (!req.session.csrfToken) req.session.csrfToken = crypto.randomBytes(32).toString('hex');
    req.session.save((error) => {
      if (error) return next(error);
      res.json({
        authenticated: req.session.authenticated === true,
        csrfToken: req.session.csrfToken
      });
    });
  });

  app.post('/api/auth/login', loginLimiter, requireCsrf, async (req, res, next) => {
    const username = typeof req.body?.username === 'string' ? req.body.username : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const providedUsername = Buffer.from(username.slice(0, 256));
    const configuredUsername = Buffer.from(env.ADMIN_USERNAME);
    const usernameMatches = username.length <= 100 &&
      providedUsername.length === configuredUsername.length &&
      crypto.timingSafeEqual(providedUsername, configuredUsername);
    const passwordMatches = Buffer.byteLength(password) <= 72 &&
      await bcrypt.compare(password, env.ADMIN_PASSWORD_HASH);

    if (!usernameMatches || !passwordMatches) {
      res.status(401).json({ error: 'Incorrect username or password.' });
      return;
    }

    req.session.regenerate((error) => {
      if (error) return next(error);
      req.session.authenticated = true;
      req.session.csrfToken = crypto.randomBytes(32).toString('hex');
      req.session.save((saveError) => {
        if (saveError) return next(saveError);
        res.json({ authenticated: true, csrfToken: req.session.csrfToken });
      });
    });
  });

  app.post('/api/auth/logout', requireAdmin, requireCsrf, (req, res, next) => {
    req.session.destroy((error) => {
      if (error) return next(error);
      res.clearCookie('portfolio_admin', {
        httpOnly: true,
        sameSite: 'strict',
        secure: env.NODE_ENV === 'production'
      });
      res.status(204).end();
    });
  });

  const STATIC_MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8'
  };
  const gzipCache = new Map();
  const sendPublicGzipFile = (req, res, filePath, cacheControl) => {
    const ext = path.extname(filePath).toLowerCase();
    const mime = STATIC_MIME[ext];
    const acceptsGzip = /\bgzip\b/i.test(req.headers['accept-encoding'] || '');
    if (!mime || !acceptsGzip) return false;
    const resolvedRoot = path.resolve(staticDirectory);
    const resolvedFile = path.resolve(filePath);
    if (!resolvedFile.startsWith(`${resolvedRoot}${path.sep}`) && resolvedFile !== resolvedRoot) return false;
    if (!fs.existsSync(resolvedFile) || fs.statSync(resolvedFile).isDirectory()) return false;
    let compressed = gzipCache.get(resolvedFile);
    if (!compressed) {
      compressed = zlib.gzipSync(fs.readFileSync(resolvedFile), { level: 6 });
      gzipCache.set(resolvedFile, compressed);
    }
    res.setHeader('Content-Type', mime);
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('Cache-Control', cacheControl);
    res.send(compressed);
    return true;
  };

  app.get('/api/content', (req, res) => {
    const payload = JSON.stringify(listContent(db));
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    if (/\bgzip\b/i.test(req.headers['accept-encoding'] || '')) {
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.send(zlib.gzipSync(Buffer.from(payload), { level: 6 }));
      return;
    }
    res.send(payload);
  });
  app.get('/api/admin/content', requireAdmin, (_req, res) => res.json(listContent(db)));

  app.get('/api/admin/backup', requireAdmin, (_req, res) => {
    const snapshot = {
      version: 1,
      exportedAt: new Date().toISOString(),
      ...listContent(db)
    };
    const dateStamp = snapshot.exportedAt.slice(0, 10);
    res.setHeader('Content-Disposition', `attachment; filename="portfolio-backup-${dateStamp}.json"`);
    res.json(snapshot);
  });

  app.post('/api/admin/restore', requireAdmin, requireCsrf, (req, res) => {
    try {
      const validated = validateRestorePayload(req.body);
      const restored = restoreAllContent(db, validated);
      res.json(restored);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put('/api/admin/site', requireAdmin, requireCsrf, (req, res) => {
    try {
      const site = validateSitePayload(req.body);
      updateSiteContent(db, site);
      res.json(site);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put('/api/admin/content/:type/reorder', requireAdmin, requireCsrf, (req, res) => {
    const { type } = req.params;
    if (!VALID_TYPES.has(type)) {
      res.status(404).json({ error: 'Content type not found.' });
      return;
    }
    const orderedIds = req.body?.orderedIds;
    if (!Array.isArray(orderedIds) || orderedIds.some((id) => typeof id !== 'string' || !ID_PATTERN.test(id))) {
      res.status(400).json({ error: 'orderedIds must be a valid list of item IDs.' });
      return;
    }
    if (!reorderContentItems(db, type, orderedIds)) {
      res.status(400).json({ error: 'orderedIds must include every item in this section exactly once.' });
      return;
    }
    res.json({ orderedIds });
  });

  app.post('/api/admin/uploads', requireAdmin, requireCsrf, (req, res, next) => {
    upload.single('file')(req, res, (error) => {
      if (error) return next(error);
      if (!req.file || !validFile(req.file)) {
        res.status(400).json({ error: 'Upload a valid PDF, JPEG, PNG, or WebP file.' });
        return;
      }

      const extension = MIME_EXTENSIONS[req.file.mimetype];
      const filename = `${crypto.randomUUID()}${extension}`;
      const destination = path.join(uploadsDirectory, filename);
      fs.writeFile(destination, req.file.buffer, { flag: 'wx', mode: 0o600 }, (writeError) => {
        if (writeError) return next(writeError);
        res.status(201).json({
          url: `/uploads/${filename}`,
          mimeType: req.file.mimetype,
          originalName: path.basename(req.file.originalname).replace(/[\u0000-\u001f]/g, '').slice(0, 180)
        });
      });
    });
  });

  app.post('/api/admin/content/:type', requireAdmin, requireCsrf, (req, res) => {
    const { type } = req.params;
    if (!VALID_TYPES.has(type)) {
      res.status(404).json({ error: 'Content type not found.' });
      return;
    }
    try {
      const record = validateRecord(type, req.body, crypto.randomUUID());
      createContentItem(db, type, record);
      res.status(201).json(record);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put('/api/admin/content/:type/:id', requireAdmin, requireCsrf, (req, res) => {
    const { type, id } = req.params;
    if (!VALID_TYPES.has(type) || !ID_PATTERN.test(id)) {
      res.status(404).json({ error: 'Content item not found.' });
      return;
    }
    try {
      const record = validateRecord(type, req.body, id);
      if (!updateContentItem(db, type, id, record)) {
        res.status(404).json({ error: 'Content item not found.' });
        return;
      }
      res.json(record);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete('/api/admin/content/:type/:id', requireAdmin, requireCsrf, (req, res) => {
    const { type, id } = req.params;
    if (!VALID_TYPES.has(type) || !ID_PATTERN.test(id)) {
      res.status(404).json({ error: 'Content item not found.' });
      return;
    }
    if (!deleteContentItem(db, type, id)) {
      res.status(404).json({ error: 'Content item not found.' });
      return;
    }
    res.status(204).end();
  });

  app.get('/uploads/:filename', (req, res, next) => {
    if (!/^[a-f0-9-]{36}\.(?:pdf|jpg|png|webp)$/.test(req.params.filename)) {
      res.status(404).end();
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self'; object-src 'self'; frame-ancestors 'none'");
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(path.join(uploadsDirectory, req.params.filename), (error) => {
      if (error && !res.headersSent) next(error);
    });
  });

  app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));
  app.use('/assets', (req, res, next) => {
    if (!['GET', 'HEAD'].includes(req.method)) return next();
    const candidate = path.join(staticDirectory, 'assets', req.path);
    if (req.method === 'GET' && sendPublicGzipFile(req, res, candidate, 'public, max-age=31536000, immutable')) {
      return;
    }
    next();
  }, express.static(path.join(staticDirectory, 'assets'), {
    dotfiles: 'deny',
    index: false,
    maxAge: '1y',
    immutable: true
  }));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    const candidate = path.join(staticDirectory, req.path);
    if (sendPublicGzipFile(req, res, candidate, 'public, max-age=3600')) return;
    next();
  }, express.static(staticDirectory, { dotfiles: 'deny', index: false, maxAge: '1h' }));
  app.get('*splat', (req, res, next) => {
    if (!['GET', 'HEAD'].includes(req.method)) {
      next();
      return;
    }
    const indexPath = path.join(staticDirectory, 'index.html');
    if (req.method === 'GET' && sendPublicGzipFile(req, res, indexPath, 'no-cache')) {
      return;
    }
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(indexPath, (error) => {
      if (error && !res.headersSent) next(error);
    });
  });

  app.use((error, _req, res, _next) => {
    if (error instanceof multer.MulterError) {
      const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      res.status(status).json({
        error: error.code === 'LIMIT_FILE_SIZE'
          ? 'File is too large. The maximum size is 20 MB.'
          : 'Upload could not be processed.'
      });
      return;
    }
    console.error('Request failed:', error);
    if (res.headersSent) return;
    res.status(500).json({ error: 'The request could not be completed. Please try again.' });
  });

  return { app, db };
}
