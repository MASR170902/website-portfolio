import { DYNAMIC_ID_TRANSLATIONS } from './i18n.js';

const LIST_TYPES = {
  projects: 'Proyek',
  experiences: 'Pengalaman',
  expertises: 'Keahlian',
  certificates: 'Sertifikat'
};

const SITE_TABS = {
  hero: 'Profil & Hero',
  about: 'Tentang & Foto',
  contact: 'Kontak & Judul'
};

const ALL_TABS = { ...LIST_TYPES, ...SITE_TABS };

const EXPERTISE_ICON_OPTIONS = [
  ['server', 'Server / Virtualisasi'],
  ['network', 'Jaringan / Routing'],
  ['terminal', 'Terminal / Linux'],
  ['activity', 'Monitoring / Grafik'],
  ['cpu', 'Mikrokontroler / IoT'],
  ['shield', 'Keamanan / Standar']
];

const text = (tagName, className, value) => {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = value;
  return element;
};

const linesToArray = (value) =>
  String(value || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

const arrayToLines = (items) => (Array.isArray(items) ? items.join('\n') : '');

export async function renderAdminPage() {
  document.title = 'Admin Portfolio | Muhammad Abdul Rasyid';
  document.body.className = 'min-h-screen bg-slatebg text-navy antialiased';
  document.body.replaceChildren();

  let csrfToken = '';
  let activeTab = 'projects';
  let activeId = '';
  let keepAliveTimer = null;
  let content = { projects: [], experiences: [], expertises: [], certificates: [], site: null };

  const shell = document.createElement('main');
  shell.className = 'mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8';

  const toastRegion = document.createElement('div');
  toastRegion.className = 'pointer-events-none fixed right-4 bottom-4 z-50 flex w-[min(92vw,380px)] flex-col gap-2';
  toastRegion.setAttribute('aria-live', 'polite');

  document.body.append(shell, toastRegion);

  const showToast = (message, variant = 'success') => {
    if (!message) return;
    const palette =
      variant === 'error'
        ? 'border-red-200 bg-red-50 text-red-900'
        : variant === 'info'
          ? 'border-blue/25 bg-white text-navy'
          : 'border-emerald-200 bg-emerald-50 text-emerald-950';

    const toast = document.createElement('div');
    toast.className = `pointer-events-auto flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${palette}`;
    toast.setAttribute('role', variant === 'error' ? 'alert' : 'status');

    const msg = text('p', 'min-w-0 flex-1 leading-snug', message);
    const closeBtn = text(
      'button',
      'shrink-0 rounded-md px-1.5 py-0.5 text-xs font-bold opacity-70 transition-opacity hover:opacity-100',
      '×'
    );
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Tutup notifikasi');

    const removeToast = () => toast.remove();
    closeBtn.addEventListener('click', removeToast);
    toast.append(msg, closeBtn);
    toastRegion.append(toast);

    setTimeout(removeToast, variant === 'error' ? 6500 : 4200);
  };

  const stopKeepAlive = () => {
    if (keepAliveTimer) {
      clearInterval(keepAliveTimer);
      keepAliveTimer = null;
    }
  };

  const request = async (url, options = {}) => {
    const headers = new Headers(options.headers || {});
    if (csrfToken && options.method && options.method !== 'GET') {
      headers.set('x-csrf-token', csrfToken);
    }
    if (options.body && !(options.body instanceof FormData)) {
      headers.set('content-type', 'application/json');
    }
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'same-origin'
    });
    if (response.status === 204) return null;
    let body = {};
    try {
      body = await response.json();
    } catch {
      body = {};
    }
    if (!response.ok) {
      const error = new Error(body.error || `Permintaan gagal (${response.status}).`);
      error.status = response.status;
      throw error;
    }
    return body;
  };

  const startKeepAlive = () => {
    stopKeepAlive();
    keepAliveTimer = setInterval(async () => {
      try {
        const auth = await request('/api/auth/session');
        if (auth.csrfToken) csrfToken = auth.csrfToken;
        if (!auth.authenticated) {
          stopKeepAlive();
          showToast('Sesi login telah berakhir. Simpan salinan perubahan Anda lalu masuk kembali.', 'error');
        }
      } catch {
        // Ignore transient network hiccups during background keep-alive
      }
    }, 10 * 60 * 1000);
  };

  const pageHeader = ({ authenticated = false } = {}) => {
    const header = document.createElement('header');
    header.className = 'mb-8 flex flex-wrap items-center justify-between gap-4';
    const titleGroup = document.createElement('div');
    titleGroup.append(
      text('p', 'text-xs font-bold uppercase tracking-[0.25em] text-blue', 'Portfolio CMS'),
      text('h1', 'mt-2 text-2xl font-black tracking-tight text-navy sm:text-3xl', 'Kelola seluruh konten website')
    );

    const actions = document.createElement('div');
    actions.className = 'flex flex-wrap items-center gap-2';

    if (authenticated) {
      const exportBtn = text(
        'button',
        'rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-semibold text-navy transition-colors hover:border-blue hover:text-blue disabled:opacity-60 sm:text-sm',
        'Export Backup (JSON)'
      );
      exportBtn.type = 'button';
      exportBtn.addEventListener('click', async () => {
        exportBtn.disabled = true;
        exportBtn.textContent = 'Mengunduh...';
        try {
          const snapshot = await request('/api/admin/backup');
          const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
          document.body.append(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
          showToast('Backup JSON berhasil diunduh.', 'success');
        } catch (error) {
          showToast(error.message, 'error');
        } finally {
          exportBtn.disabled = false;
          exportBtn.textContent = 'Export Backup (JSON)';
        }
      });

      const restoreInput = document.createElement('input');
      restoreInput.type = 'file';
      restoreInput.accept = 'application/json,.json';
      restoreInput.className = 'hidden';

      const importBtn = text(
        'button',
        'rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-semibold text-navy transition-colors hover:border-blue hover:text-blue disabled:opacity-60 sm:text-sm',
        'Import / Restore (JSON)'
      );
      importBtn.type = 'button';
      importBtn.addEventListener('click', () => restoreInput.click());

      restoreInput.addEventListener('change', async () => {
        const file = restoreInput.files?.[0];
        restoreInput.value = '';
        if (!file) return;
        let parsed;
        try {
          parsed = JSON.parse(await file.text());
        } catch {
          showToast('File backup bukan format JSON yang valid.', 'error');
          return;
        }
        if (!window.confirm('Pulihkan seluruh konten website dari file backup JSON ini? Data saat ini akan diganti dengan isi backup.')) {
          return;
        }
        importBtn.disabled = true;
        importBtn.textContent = 'Memulihkan...';
        try {
          await request('/api/admin/restore', {
            method: 'POST',
            body: JSON.stringify(parsed)
          });
          activeId = '';
          showToast('Seluruh konten website berhasil dipulihkan dari backup JSON.', 'success');
          await renderDashboard();
        } catch (error) {
          showToast(error.message, 'error');
        } finally {
          importBtn.disabled = false;
          importBtn.textContent = 'Import / Restore (JSON)';
        }
      });

      actions.append(exportBtn, importBtn, restoreInput);
    }

    const home = document.createElement('a');
    home.href = '/';
    home.className = 'rounded-xl border border-border bg-white px-4 py-2 text-xs font-semibold text-navy transition-colors hover:border-blue hover:text-blue sm:text-sm';
    home.textContent = 'Kembali ke website';
    actions.append(home);

    header.append(titleGroup, actions);
    return header;
  };

  const renderLogin = () => {
    stopKeepAlive();
    shell.replaceChildren(pageHeader({ authenticated: false }));
    const panel = document.createElement('section');
    panel.className = 'mx-auto max-w-md rounded-2xl border border-border bg-white p-6 shadow-soft sm:p-8';
    panel.append(
      text('h2', 'text-xl font-bold text-navy', 'Login admin'),
      text('p', 'mt-2 text-sm leading-relaxed text-navySoft', 'Masuk untuk mengelola proyek, pengalaman, keahlian, sertifikat, profil, dan kontak.')
    );
    const form = document.createElement('form');
    form.className = 'mt-6 space-y-4';
    const username = document.createElement('input');
    username.name = 'username';
    username.required = true;
    username.autocomplete = 'username';
    username.maxLength = 100;
    username.className = 'mt-1 w-full rounded-xl border border-border px-3.5 py-2.5 text-sm outline-none focus:border-blue';
    const password = document.createElement('input');
    password.name = 'password';
    password.type = 'password';
    password.required = true;
    password.autocomplete = 'current-password';
    password.className = username.className;
    [
      ['Nama pengguna', username],
      ['Kata sandi', password]
    ].forEach(([label, input]) => {
      const wrapper = document.createElement('label');
      wrapper.className = 'block text-sm font-semibold text-navy';
      wrapper.append(document.createTextNode(label), input);
      form.append(wrapper);
    });
    const error = text('p', 'hidden rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700', '');
    error.setAttribute('role', 'alert');
    const submit = text('button', 'w-full rounded-xl bg-blue px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-blueHover disabled:opacity-60', 'Masuk');
    submit.type = 'submit';
    form.append(error, submit);
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      error.classList.add('hidden');
      submit.disabled = true;
      submit.textContent = 'Memeriksa...';
      try {
        const result = await request('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            username: username.value,
            password: password.value
          })
        });
        csrfToken = result.csrfToken;
        showToast('Berhasil masuk ke dashboard admin.', 'success');
        await renderDashboard();
      } catch (requestError) {
        error.textContent = requestError.message;
        error.classList.remove('hidden');
        showToast(requestError.message, 'error');
      } finally {
        submit.disabled = false;
        submit.textContent = 'Masuk';
        password.value = '';
      }
    });
    panel.append(form);
    shell.append(panel);
    username.focus();
  };

  const loadContent = async () => {
    content = await request('/api/admin/content');
  };

  const createFormHelpers = (form) => {
    const addField = (labelText, name, value = '', options = {}) => {
      const container = options.target || form;
      if (options.type === 'hidden') {
        const hidden = document.createElement('input');
        hidden.type = 'hidden';
        hidden.name = name;
        hidden.value = value || '';
        container.append(hidden);
        return hidden;
      }
      const label = document.createElement('label');
      label.className = 'block text-sm font-semibold text-navy';
      label.append(document.createTextNode(labelText));
      let input;
      if (options.select) {
        input = document.createElement('select');
        options.select.forEach(([optVal, optLabel]) => {
          const opt = document.createElement('option');
          opt.value = optVal;
          opt.textContent = optLabel;
          if (optVal === value) opt.selected = true;
          input.append(opt);
        });
      } else {
        input = options.multiline ? document.createElement('textarea') : document.createElement('input');
        if (!options.multiline && options.file) input.type = 'file';
        else if (!options.multiline) input.type = options.type || 'text';
        if (options.multiline) input.rows = options.rows || 4;
        if (options.file) input.accept = options.accept;
        if (!options.multiline && !options.file) {
          input.maxLength = options.maxLength || 2000;
          input.value = value ?? '';
        } else if (options.multiline) {
          input.value = value ?? '';
        }
      }
      input.name = name;
      input.className = 'mt-1 w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm font-normal text-navy outline-none focus:border-blue';
      if (options.placeholder) input.placeholder = options.placeholder;
      if (options.required) input.required = true;
      if (options.help) {
        label.append(input, text('span', 'mt-1 block text-xs font-normal text-muted', options.help));
      } else {
        label.append(input);
      }
      container.append(label);
      return input;
    };

    const addImageManager = ({
      labelText,
      fileInputName,
      hiddenInputName,
      currentUrl = '',
      accept = 'image/png,image/jpeg,image/webp',
      help = '',
      defaultUrl = '',
      emptyLabel = 'Belum ada gambar terpasang.',
      removeLabel = 'Hapus Gambar',
      previewAspectClass = 'aspect-video w-56 object-cover object-top',
      openFileUrl = '',
      openFileLabel = 'Lihat file saat ini ↗'
    }) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'rounded-xl border border-border bg-slate-50/70 p-4 space-y-3';
      wrapper.append(text('p', 'text-sm font-semibold text-navy', labelText));

      const hiddenInput = addField('', hiddenInputName, currentUrl, { type: 'hidden', target: wrapper });

      const previewBox = document.createElement('div');
      previewBox.className = 'flex flex-wrap items-center gap-4';

      const previewImg = document.createElement('img');
      previewImg.alt = `Pratinjau ${labelText}`;
      previewImg.className = `${previewAspectClass} rounded-xl border border-slate-200 bg-slate-100`;

      const emptyNote = text('p', 'text-xs italic text-muted', emptyLabel);
      const controls = document.createElement('div');
      controls.className = 'flex flex-wrap items-center gap-2';

      const removeBtn = text(
        'button',
        'rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50',
        removeLabel
      );
      removeBtn.type = 'button';

      let localObjectUrl = '';
      const revokeLocal = () => {
        if (localObjectUrl) {
          URL.revokeObjectURL(localObjectUrl);
          localObjectUrl = '';
        }
      };

      const renderPreviewState = (src) => {
        const hasSrc = Boolean(src);
        previewImg.classList.toggle('hidden', !hasSrc);
        if (hasSrc) previewImg.src = src;
        else previewImg.removeAttribute('src');
        emptyNote.classList.toggle('hidden', hasSrc);
        const isDefaultOnly = Boolean(defaultUrl) && src === defaultUrl && !localObjectUrl;
        removeBtn.classList.toggle('hidden', !hasSrc || isDefaultOnly);
      };

      previewBox.append(previewImg, emptyNote);
      wrapper.append(previewBox);

      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.name = fileInputName;
      fileInput.accept = accept;
      fileInput.className = 'block w-full rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-normal text-navy file:mr-3 file:rounded-lg file:border-0 file:bg-blue/10 file:px-3 file:py-1.5 file:font-semibold file:text-blue hover:file:bg-blue/20';

      fileInput.addEventListener('change', () => {
        revokeLocal();
        const file = fileInput.files?.[0];
        if (file) {
          localObjectUrl = URL.createObjectURL(file);
          renderPreviewState(localObjectUrl);
        } else {
          renderPreviewState(hiddenInput.value);
        }
      });

      removeBtn.addEventListener('click', () => {
        revokeLocal();
        fileInput.value = '';
        hiddenInput.value = defaultUrl;
        renderPreviewState(defaultUrl);
        showToast(defaultUrl ? 'Foto dikembalikan ke gambar bawaan. Klik Simpan untuk menerapkan.' : 'Gambar ditandai untuk dihapus. Klik Simpan untuk menerapkan.', 'info');
      });

      controls.append(removeBtn);
      if (openFileUrl) {
        const currentLink = document.createElement('a');
        currentLink.href = openFileUrl;
        currentLink.target = '_blank';
        currentLink.rel = 'noopener noreferrer';
        currentLink.className = 'rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-semibold text-blue hover:border-blue';
        currentLink.textContent = openFileLabel;
        controls.append(currentLink);
      }

      wrapper.append(fileInput, controls);
      if (help) wrapper.append(text('p', 'text-xs text-muted', help));
      renderPreviewState(currentUrl);
      form.append(wrapper);
      return { fileInput, hiddenInput };
    };

    const addSectionHeading = (title, subtitle = '') => {
      const box = document.createElement('div');
      box.className = 'border-t border-border/80 pt-4 first:border-t-0 first:pt-0';
      box.append(text('h3', 'text-sm font-bold uppercase tracking-wider text-blue', title));
      if (subtitle) box.append(text('p', 'mt-0.5 text-xs text-muted', subtitle));
      form.append(box);
      return box;
    };

    const addPairRow = (leftArgs, rightArgs) => {
      const grid = document.createElement('div');
      grid.className = 'grid gap-4 sm:grid-cols-2';
      addField(leftArgs[0], leftArgs[1], leftArgs[2], { ...(leftArgs[3] || {}), target: grid });
      addField(rightArgs[0], rightArgs[1], rightArgs[2], { ...(rightArgs[3] || {}), target: grid });
      form.append(grid);
    };

    const valueOf = (name) => form.elements.namedItem(name)?.value.trim() || '';
    const uploadFile = async (file) => {
      if (!file) return null;
      const body = new FormData();
      body.append('file', file);
      return request('/api/admin/uploads', { method: 'POST', body });
    };

    return { addField, addImageManager, addSectionHeading, addPairRow, valueOf, uploadFile };
  };

  const renderSiteEditor = (panel) => {
    const site = content.site || {};
    const hero = site.hero || {};
    const about = site.about || {};
    const headers = site.headers || {};
    const contact = site.contact || {};

    panel.append(
      text('h2', 'text-lg font-bold text-navy', `Edit ${SITE_TABS[activeTab]}`),
      text('p', 'mt-1 text-xs text-muted', 'Perubahan langsung tersinkron ke tampilan web (EN & ID) serta file PDF Download CV.')
    );

    const form = document.createElement('form');
    form.className = 'mt-5 space-y-5';
    const { addField, addImageManager, addSectionHeading, addPairRow, valueOf, uploadFile } = createFormHelpers(form);

    if (activeTab === 'hero') {
      addSectionHeading('Identitas & Lokasi');
      addField('Nama Lengkap (Header CV & Website)', 'hero_fullName', hero.fullName, { required: true, maxLength: 120 });
      addPairRow(
        ['Lokasi Lengkap untuk CV (EN)', 'hero_locationLabel', hero.locationLabel, { required: true, maxLength: 160 }],
        ['Lokasi Lengkap untuk CV (ID)', 'hero_locationLabelId', hero.locationLabelId, { maxLength: 160 }]
      );
      addPairRow(
        ['Eyebrow Hero (EN)', 'hero_eyebrowEn', hero.eyebrowEn, { required: true, maxLength: 160 }],
        ['Eyebrow Hero (ID)', 'hero_eyebrowId', hero.eyebrowId, { maxLength: 160 }]
      );

      addSectionHeading('Headline & Role Hero');
      addPairRow(
        ['Judul Baris 1 (EN)', 'hero_titleLine1En', hero.titleLine1En, { required: true, maxLength: 120 }],
        ['Judul Baris 1 (ID)', 'hero_titleLine1Id', hero.titleLine1Id, { maxLength: 120 }]
      );
      addPairRow(
        ['Judul Baris 2 (EN)', 'hero_titleLine2En', hero.titleLine2En, { required: true, maxLength: 120 }],
        ['Judul Baris 2 (ID)', 'hero_titleLine2Id', hero.titleLine2Id, { maxLength: 120 }]
      );
      addPairRow(
        ['Role Badge per baris (EN)', 'hero_rolesEn', arrayToLines(hero.rolesEn), { multiline: true, rows: 3, required: true }],
        ['Role Badge per baris (ID)', 'hero_rolesId', arrayToLines(hero.rolesId), { multiline: true, rows: 3 }]
      );
      addPairRow(
        ['Ringkasan Bio Hero (EN)', 'hero_bioEn', hero.bioEn, { multiline: true, rows: 4, required: true }],
        ['Ringkasan Bio Hero (ID)', 'hero_bioId', hero.bioId, { multiline: true, rows: 4 }]
      );
    } else if (activeTab === 'about') {
      addSectionHeading('Bagian Tentang (02 / About)');
      addPairRow(
        ['Judul About (EN)', 'about_headingEn', about.headingEn, { required: true, maxLength: 200 }],
        ['Judul About (ID)', 'about_headingId', about.headingId, { maxLength: 200 }]
      );
      addPairRow(
        ['Subjudul About (EN)', 'about_subtitleEn', about.subtitleEn, { multiline: true, rows: 2, required: true }],
        ['Subjudul About (ID)', 'about_subtitleId', about.subtitleId, { multiline: true, rows: 2 }]
      );
      addPairRow(
        ['Paragraf Bio (EN — satu paragraf per baris)', 'about_paragraphsEn', arrayToLines(about.paragraphsEn), { multiline: true, rows: 7, required: true }],
        ['Paragraf Bio (ID — satu paragraf per baris)', 'about_paragraphsId', arrayToLines(about.paragraphsId), { multiline: true, rows: 7 }]
      );

      addSectionHeading('Foto Profil (Website & CV PDF)');
      addImageManager({
        labelText: 'Foto Profil Saat Ini',
        fileInputName: 'about_portraitFile',
        hiddenInputName: 'about_portraitUrl',
        currentUrl: about.portraitUrl || './profil.webp',
        defaultUrl: './profil.webp',
        removeLabel: 'Reset ke Foto Bawaan',
        previewAspectClass: 'h-28 w-20 object-cover object-top',
        help: 'Unggah JPG/PNG/WebP untuk mengganti foto profil di website & CV PDF.'
      });

      addSectionHeading('3 Pilar Kompetensi');
      (about.pillars || [{}, {}, {}]).slice(0, 3).forEach((pillar, index) => {
        const idx = index + 1;
        addPairRow(
          [`Pilar ${idx} Label (EN)`, `pillar_${idx}_labelEn`, pillar.labelEn, { required: true, maxLength: 80 }],
          [`Pilar ${idx} Label (ID)`, `pillar_${idx}_labelId`, pillar.labelId, { maxLength: 80 }]
        );
        addPairRow(
          [`Pilar ${idx} Judul (EN)`, `pillar_${idx}_titleEn`, pillar.titleEn, { required: true, maxLength: 120 }],
          [`Pilar ${idx} Judul (ID)`, `pillar_${idx}_titleId`, pillar.titleId, { maxLength: 120 }]
        );
        addPairRow(
          [`Pilar ${idx} Deskripsi (EN)`, `pillar_${idx}_descEn`, pillar.descEn, { required: true, maxLength: 400 }],
          [`Pilar ${idx} Deskripsi (ID)`, `pillar_${idx}_descId`, pillar.descId, { maxLength: 400 }]
        );
      });
    } else {
      addSectionHeading('Informasi Kontak & Sosial Media (Sinkron ke CV & Tombol Web)');
      addPairRow(
        ['Email Kontak', 'contact_email', contact.email, { type: 'email', required: true, maxLength: 160 }],
        ['Tampilan Telepon di CV', 'contact_phoneDisplay', contact.phoneDisplay, { required: true, maxLength: 40 }]
      );
      addPairRow(
        ['Nomor WhatsApp (angka saja, mis. 62896...)', 'contact_whatsappDigits', contact.whatsappDigits, { required: true, maxLength: 20 }],
        ['URL GitHub', 'contact_githubUrl', contact.githubUrl, { required: true, maxLength: 2048 }]
      );
      addField('URL LinkedIn', 'contact_linkedinUrl', contact.linkedinUrl, { required: true, maxLength: 2048 });
      addPairRow(
        ['Pesan Pembuka WhatsApp (EN)', 'contact_whatsappMessageEn', contact.whatsappMessageEn, { required: true, maxLength: 400 }],
        ['Pesan Pembuka WhatsApp (ID)', 'contact_whatsappMessageId', contact.whatsappMessageId, { maxLength: 400 }]
      );

      addSectionHeading('Judul & Subjudul Setiap Section (Web & CV PDF)');
      addPairRow(
        ['Judul Proyek (EN)', 'hdr_projectsHeadingEn', headers.projectsHeadingEn, { required: true }],
        ['Judul Proyek (ID)', 'hdr_projectsHeadingId', headers.projectsHeadingId]
      );
      addPairRow(
        ['Subjudul Proyek (EN)', 'hdr_projectsSubtitleEn', headers.projectsSubtitleEn, { required: true }],
        ['Subjudul Proyek (ID)', 'hdr_projectsSubtitleId', headers.projectsSubtitleId]
      );
      addPairRow(
        ['Judul Pengalaman (EN)', 'hdr_experienceHeadingEn', headers.experienceHeadingEn, { required: true }],
        ['Judul Pengalaman (ID)', 'hdr_experienceHeadingId', headers.experienceHeadingId]
      );
      addPairRow(
        ['Subjudul Pengalaman (EN)', 'hdr_experienceSubtitleEn', headers.experienceSubtitleEn, { required: true }],
        ['Subjudul Pengalaman (ID)', 'hdr_experienceSubtitleId', headers.experienceSubtitleId]
      );
      addPairRow(
        ['Judul Keahlian (EN)', 'hdr_expertiseHeadingEn', headers.expertiseHeadingEn, { required: true }],
        ['Judul Keahlian (ID)', 'hdr_expertiseHeadingId', headers.expertiseHeadingId]
      );
      addPairRow(
        ['Subjudul Keahlian (EN)', 'hdr_expertiseSubtitleEn', headers.expertiseSubtitleEn, { required: true }],
        ['Subjudul Keahlian (ID)', 'hdr_expertiseSubtitleId', headers.expertiseSubtitleId]
      );
      addPairRow(
        ['Judul Utama Sertifikat (EN)', 'hdr_certificatesHeadingMainEn', headers.certificatesHeadingMainEn, { required: true }],
        ['Judul Utama Sertifikat (ID)', 'hdr_certificatesHeadingMainId', headers.certificatesHeadingMainId]
      );
      addPairRow(
        ['Subjudul Lanjutan Sertifikat (EN)', 'hdr_certificatesHeadingMutedEn', headers.certificatesHeadingMutedEn, { required: true }],
        ['Subjudul Lanjutan Sertifikat (ID)', 'hdr_certificatesHeadingMutedId', headers.certificatesHeadingMutedId]
      );
      addPairRow(
        ['Judul Kontak (EN)', 'hdr_contactHeadingEn', headers.contactHeadingEn, { required: true }],
        ['Judul Kontak (ID)', 'hdr_contactHeadingId', headers.contactHeadingId]
      );
      addPairRow(
        ['Subjudul Kontak (EN)', 'hdr_contactSubtitleEn', headers.contactSubtitleEn, { required: true }],
        ['Subjudul Kontak (ID)', 'hdr_contactSubtitleId', headers.contactSubtitleId]
      );
    }

    const formError = text('p', 'hidden rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700', '');
    formError.setAttribute('role', 'alert');
    const save = text('button', 'rounded-xl bg-blue px-5 py-2.5 text-sm font-bold text-white hover:bg-blueHover disabled:opacity-60', 'Simpan Pengaturan');
    save.type = 'submit';
    form.append(formError, save);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      formError.classList.add('hidden');
      const hasFile = Boolean(form.elements.namedItem('about_portraitFile')?.files?.[0]);
      save.disabled = true;
      save.textContent = hasFile ? 'Mengunggah & Menyimpan...' : 'Menyimpan...';
      try {
        const nextSite = structuredClone(site);
        if (activeTab === 'hero') {
          nextSite.hero = {
            fullName: valueOf('hero_fullName'),
            locationLabel: valueOf('hero_locationLabel'),
            locationLabelId: valueOf('hero_locationLabelId'),
            eyebrowEn: valueOf('hero_eyebrowEn'),
            eyebrowId: valueOf('hero_eyebrowId'),
            titleLine1En: valueOf('hero_titleLine1En'),
            titleLine1Id: valueOf('hero_titleLine1Id'),
            titleLine2En: valueOf('hero_titleLine2En'),
            titleLine2Id: valueOf('hero_titleLine2Id'),
            rolesEn: linesToArray(valueOf('hero_rolesEn')),
            rolesId: linesToArray(valueOf('hero_rolesId')),
            bioEn: valueOf('hero_bioEn'),
            bioId: valueOf('hero_bioId')
          };
        } else if (activeTab === 'about') {
          const uploadedPortrait = await uploadFile(form.elements.namedItem('about_portraitFile')?.files[0]);
          nextSite.about = {
            headingEn: valueOf('about_headingEn'),
            headingId: valueOf('about_headingId'),
            subtitleEn: valueOf('about_subtitleEn'),
            subtitleId: valueOf('about_subtitleId'),
            portraitUrl: uploadedPortrait?.url || valueOf('about_portraitUrl') || './profil.webp',
            paragraphsEn: linesToArray(valueOf('about_paragraphsEn')),
            paragraphsId: linesToArray(valueOf('about_paragraphsId')),
            pillars: [1, 2, 3].map((idx) => ({
              labelEn: valueOf(`pillar_${idx}_labelEn`),
              labelId: valueOf(`pillar_${idx}_labelId`),
              titleEn: valueOf(`pillar_${idx}_titleEn`),
              titleId: valueOf(`pillar_${idx}_titleId`),
              descEn: valueOf(`pillar_${idx}_descEn`),
              descId: valueOf(`pillar_${idx}_descId`)
            }))
          };
        } else {
          nextSite.contact = {
            email: valueOf('contact_email'),
            phoneDisplay: valueOf('contact_phoneDisplay'),
            whatsappDigits: valueOf('contact_whatsappDigits'),
            whatsappMessageEn: valueOf('contact_whatsappMessageEn'),
            whatsappMessageId: valueOf('contact_whatsappMessageId'),
            githubUrl: valueOf('contact_githubUrl'),
            linkedinUrl: valueOf('contact_linkedinUrl')
          };
          nextSite.headers = {
            projectsHeadingEn: valueOf('hdr_projectsHeadingEn'),
            projectsHeadingId: valueOf('hdr_projectsHeadingId'),
            projectsSubtitleEn: valueOf('hdr_projectsSubtitleEn'),
            projectsSubtitleId: valueOf('hdr_projectsSubtitleId'),
            experienceHeadingEn: valueOf('hdr_experienceHeadingEn'),
            experienceHeadingId: valueOf('hdr_experienceHeadingId'),
            experienceSubtitleEn: valueOf('hdr_experienceSubtitleEn'),
            experienceSubtitleId: valueOf('hdr_experienceSubtitleId'),
            expertiseHeadingEn: valueOf('hdr_expertiseHeadingEn'),
            expertiseHeadingId: valueOf('hdr_expertiseHeadingId'),
            expertiseSubtitleEn: valueOf('hdr_expertiseSubtitleEn'),
            expertiseSubtitleId: valueOf('hdr_expertiseSubtitleId'),
            certificatesHeadingMainEn: valueOf('hdr_certificatesHeadingMainEn'),
            certificatesHeadingMainId: valueOf('hdr_certificatesHeadingMainId'),
            certificatesHeadingMutedEn: valueOf('hdr_certificatesHeadingMutedEn'),
            certificatesHeadingMutedId: valueOf('hdr_certificatesHeadingMutedId'),
            contactHeadingEn: valueOf('hdr_contactHeadingEn'),
            contactHeadingId: valueOf('hdr_contactHeadingId'),
            contactSubtitleEn: valueOf('hdr_contactSubtitleEn'),
            contactSubtitleId: valueOf('hdr_contactSubtitleId')
          };
        }

        await request('/api/admin/site', {
          method: 'PUT',
          body: JSON.stringify(nextSite)
        });
        showToast(`Pengaturan "${SITE_TABS[activeTab]}" berhasil disimpan.`, 'success');
        await renderDashboard();
      } catch (error) {
        formError.textContent = error.message;
        formError.classList.remove('hidden');
        showToast(error.message, 'error');
      } finally {
        save.disabled = false;
        save.textContent = 'Simpan Pengaturan';
      }
    });

    panel.append(form);
  };

  const renderDashboard = async () => {
    try {
      await loadContent();
    } catch (error) {
      if (error.status === 401 || error.message.includes('log in')) {
        renderLogin();
        return;
      }
      throw error;
    }

    startKeepAlive();
    shell.replaceChildren(pageHeader({ authenticated: true }));

    const toolbar = document.createElement('div');
    toolbar.className = 'mb-5 flex flex-wrap items-center justify-between gap-4';
    const tabs = document.createElement('div');
    tabs.className = 'flex flex-wrap gap-2';
    Object.entries(ALL_TABS).forEach(([tabKey, label]) => {
      const countBadge = LIST_TYPES[tabKey] ? ` (${content[tabKey]?.length || 0})` : '';
      const tab = text(
        'button',
        `rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
          activeTab === tabKey ? 'border-blue bg-blue text-white' : 'border-border bg-white text-navySoft hover:border-blue hover:text-blue'
        }`,
        `${label}${countBadge}`
      );
      tab.type = 'button';
      tab.addEventListener('click', () => {
        activeTab = tabKey;
        activeId = '';
        renderDashboard();
      });
      tabs.append(tab);
    });

    const logout = text('button', 'rounded-xl border border-border bg-white px-4 py-2 text-xs font-semibold text-navySoft hover:border-red-300 hover:text-red-700 sm:text-sm', 'Keluar');
    logout.type = 'button';
    logout.addEventListener('click', async () => {
      try {
        await request('/api/auth/logout', { method: 'POST' });
        const auth = await request('/api/auth/session');
        csrfToken = auth.csrfToken;
        showToast('Anda telah keluar dari panel admin.', 'info');
        renderLogin();
      } catch (error) {
        showToast(error.message, 'error');
      }
    });
    toolbar.append(tabs, logout);

    if (SITE_TABS[activeTab]) {
      const sitePanel = document.createElement('section');
      sitePanel.className = 'rounded-2xl border border-border bg-white p-5 shadow-soft sm:p-6';
      renderSiteEditor(sitePanel);
      shell.append(toolbar, sitePanel);
      return;
    }

    const activeList = content[activeTab] || [];
    const workspace = document.createElement('div');
    workspace.className = 'grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]';
    const listPanel = document.createElement('section');
    listPanel.className = 'rounded-2xl border border-border bg-white p-5 shadow-soft';
    const listHeader = document.createElement('div');
    listHeader.className = 'flex items-center justify-between gap-3';
    listHeader.append(text('h2', 'text-lg font-bold text-navy', LIST_TYPES[activeTab]));
    const add = text('button', 'rounded-lg bg-blue px-3 py-2 text-xs font-bold text-white hover:bg-blueHover', 'Tambah');
    add.type = 'button';
    add.addEventListener('click', () => {
      activeId = '';
      renderDashboard();
    });
    listHeader.append(add);

    const entries = document.createElement('div');
    entries.className = 'mt-4 space-y-2';
    const moveItem = async (index, delta) => {
      const targetIndex = index + delta;
      if (targetIndex < 0 || targetIndex >= activeList.length) return;
      const reordered = activeList.map((item) => item.id);
      const [moved] = reordered.splice(index, 1);
      reordered.splice(targetIndex, 0, moved);
      try {
        await request(`/api/admin/content/${activeTab}/reorder`, {
          method: 'PUT',
          body: JSON.stringify({ orderedIds: reordered })
        });
        showToast('Urutan tampil berhasil diperbarui.', 'success');
        await renderDashboard();
      } catch (error) {
        showToast(error.message, 'error');
      }
    };

    activeList.forEach((entry, index) => {
      const row = document.createElement('div');
      row.className = `flex items-center justify-between gap-2 rounded-xl border p-3 ${activeId === entry.id ? 'border-blue bg-blue/5' : 'border-border'}`;
      const edit = text('button', 'min-w-0 flex-1 truncate text-left text-sm font-semibold text-navy hover:text-blue', entry.title);
      edit.type = 'button';
      edit.addEventListener('click', () => {
        activeId = entry.id;
        renderDashboard();
      });

      const orderBtns = document.createElement('div');
      orderBtns.className = 'flex shrink-0 items-center gap-1';
      const upBtn = text('button', 'rounded px-1.5 py-1 text-xs font-bold text-muted hover:bg-slate-100 hover:text-navy disabled:opacity-30', '▲');
      upBtn.type = 'button';
      upBtn.disabled = index === 0;
      upBtn.title = 'Naikkan urutan';
      upBtn.setAttribute('aria-label', `Naikkan ${entry.title}`);
      upBtn.addEventListener('click', () => moveItem(index, -1));

      const downBtn = text('button', 'rounded px-1.5 py-1 text-xs font-bold text-muted hover:bg-slate-100 hover:text-navy disabled:opacity-30', '▼');
      downBtn.type = 'button';
      downBtn.disabled = index === activeList.length - 1;
      downBtn.title = 'Turunkan urutan';
      downBtn.setAttribute('aria-label', `Turunkan ${entry.title}`);
      downBtn.addEventListener('click', () => moveItem(index, 1));
      orderBtns.append(upBtn, downBtn);

      const remove = text('button', 'shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50', 'Hapus');
      remove.type = 'button';
      remove.addEventListener('click', async () => {
        if (!window.confirm(`Hapus "${entry.title}"?`)) return;
        try {
          await request(`/api/admin/content/${activeTab}/${encodeURIComponent(entry.id)}`, { method: 'DELETE' });
          if (activeId === entry.id) activeId = '';
          showToast(`"${entry.title}" berhasil dihapus.`, 'success');
          await renderDashboard();
        } catch (error) {
          showToast(error.message, 'error');
        }
      });
      row.append(edit, orderBtns, remove);
      entries.append(row);
    });
    if (!activeList.length) {
      entries.append(text('p', 'rounded-xl bg-slate-50 p-4 text-sm text-muted', 'Belum ada konten. Tekan Tambah untuk membuat yang pertama.'));
    }
    listPanel.append(listHeader, entries);

    const editorPanel = document.createElement('section');
    editorPanel.className = 'rounded-2xl border border-border bg-white p-5 shadow-soft sm:p-6';
    const selected = activeList.find((entry) => entry.id === activeId) || null;
    editorPanel.append(
      text('h2', 'text-lg font-bold text-navy', selected ? `Edit ${LIST_TYPES[activeTab].toLowerCase()}` : `Tambah ${LIST_TYPES[activeTab].toLowerCase()}`)
    );
    const form = document.createElement('form');
    form.className = 'mt-5 space-y-4';
    const { addField, addImageManager, addPairRow, valueOf, uploadFile } = createFormHelpers(form);

    if (activeTab === 'projects') {
      const seedId = DYNAMIC_ID_TRANSLATIONS.projects?.[selected?.id] || {};
      addPairRow(
        ['Nama proyek (EN)', 'title', selected?.title, { required: true }],
        ['Nama proyek (ID, opsional)', 'titleId', selected?.titleId || seedId.title || '']
      );
      addPairRow(
        ['Kategori (EN)', 'category', selected?.category, { required: true }],
        ['Kategori (ID, opsional)', 'categoryId', selected?.categoryId || seedId.category || '']
      );
      addPairRow(
        ['Deskripsi (EN)', 'description', selected?.description, { multiline: true, rows: 4, required: true }],
        ['Deskripsi (ID, opsional)', 'descriptionId', selected?.descriptionId || seedId.description || '', { multiline: true, rows: 4 }]
      );
      addField('Teknologi / tag (satu per baris)', 'tags', arrayToLines(selected?.tags), { multiline: true, rows: 3 });
      addField('Tautan (satu per baris: Label | URL)', 'links', (selected?.links || []).map((link) => `${link.label} | ${link.url}`).join('\n'), { multiline: true, rows: 2 });
      addImageManager({
        labelText: 'Gambar sampul / thumbnail proyek (opsional)',
        fileInputName: 'projectImage',
        hiddenInputName: 'imageUrl',
        currentUrl: selected?.imageUrl || '',
        emptyLabel: 'Belum ada gambar; kartu menggunakan tampilan diagram/kategori bawaan.',
        removeLabel: 'Hapus Gambar Sampul',
        help: 'PNG, JPEG, atau WebP (maks 20 MB). Ganti atau hapus tanpa mengubah teks proyek.'
      });
    } else if (activeTab === 'experiences') {
      const seedId = DYNAMIC_ID_TRANSLATIONS.experiences?.[selected?.id] || {};
      addPairRow(
        ['Jabatan (EN)', 'title', selected?.title, { required: true }],
        ['Jabatan (ID, opsional)', 'titleId', selected?.titleId || seedId.title || '']
      );
      addPairRow(
        ['Perusahaan / klien (EN)', 'company', selected?.company, { required: true }],
        ['Perusahaan / klien (ID, opsional)', 'companyId', selected?.companyId || seedId.company || '']
      );
      addPairRow(
        ['Periode (EN)', 'period', selected?.period, { required: true, maxLength: 100 }],
        ['Periode (ID, opsional)', 'periodId', selected?.periodId || seedId.period || '', { maxLength: 100 }]
      );
      addPairRow(
        ['Uraian pengalaman (EN, satu poin per baris)', 'bullets', arrayToLines(selected?.bullets), { multiline: true, rows: 6 }],
        ['Uraian pengalaman (ID, opsional)', 'bulletsId', arrayToLines(selected?.bulletsId?.length ? selected.bulletsId : seedId.bullets), { multiline: true, rows: 6 }]
      );
    } else if (activeTab === 'expertises') {
      addPairRow(
        ['Nama keahlian (EN)', 'title', selected?.title, { required: true }],
        ['Nama keahlian (ID, opsional)', 'titleId', selected?.titleId]
      );
      addField('Ikon kartu', 'icon', selected?.icon || 'server', { select: EXPERTISE_ICON_OPTIONS });
      addPairRow(
        ['Deskripsi keahlian (EN)', 'description', selected?.description, { multiline: true, rows: 4, required: true }],
        ['Deskripsi keahlian (ID, opsional)', 'descriptionId', selected?.descriptionId, { multiline: true, rows: 4 }]
      );
      addField('Teknologi / tag (satu per baris)', 'tags', arrayToLines(selected?.tags), { multiline: true, rows: 3 });
    } else {
      const seedId = DYNAMIC_ID_TRANSLATIONS.certificates?.[selected?.id] || {};
      addField('Nama sertifikat / kursus', 'title', selected?.title, { required: true });
      addField('Penerbit', 'issuer', selected?.issuer, { required: true });
      addPairRow(
        ['Tanggal terbit (EN)', 'date', selected?.date, { maxLength: 80 }],
        ['Tanggal terbit (ID, opsional)', 'dateId', selected?.dateId || seedId.date || '', { maxLength: 80 }]
      );
      addField('Nomor sertifikat', 'credentialId', selected?.credentialId, { maxLength: 160 });
      addField('Tautan verifikasi (opsional)', 'verificationUrl', selected?.verificationUrl, { maxLength: 2048 });
      addPairRow(
        ['Catatan (EN, opsional)', 'note', selected?.note, { multiline: true, rows: 2 }],
        ['Catatan (ID, opsional)', 'noteId', selected?.noteId || seedId.note || '', { multiline: true, rows: 2 }]
      );
      addField('File sertifikat (PDF, JPEG, PNG, WebP)', 'certificateFile', '', {
        file: true,
        accept: 'application/pdf,image/png,image/jpeg,image/webp',
        required: !selected,
        help: selected ? 'Pilih file hanya jika ingin mengganti file sertifikat saat ini.' : 'File maksimal 20 MB.'
      });
      addImageManager({
        labelText: 'Gambar pratinjau sertifikat (opsional)',
        fileInputName: 'certificatePreview',
        hiddenInputName: 'previewUrl',
        currentUrl: selected?.previewUrl || '',
        openFileUrl: selected?.fileUrl || '',
        openFileLabel: 'Buka file sertifikat saat ini ↗',
        emptyLabel: 'Belum ada gambar pratinjau; kartu memakai ikon PDF bawaan.',
        removeLabel: 'Hapus Gambar Pratinjau',
        previewAspectClass: 'h-36 w-52 object-contain',
        help: 'Gunakan gambar pratinjau agar sertifikat tampil langsung; file utama (PDF/gambar) tetap utuh.'
      });
      addField('', 'fileUrl', selected?.fileUrl, { type: 'hidden' });
      addField('', 'fileType', selected?.fileType, { type: 'hidden' });
    }

    const formError = text('p', 'hidden rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700', '');
    formError.setAttribute('role', 'alert');
    const actions = document.createElement('div');
    actions.className = 'flex flex-wrap gap-3 pt-2';
    const save = text('button', 'rounded-xl bg-blue px-4 py-2.5 text-sm font-bold text-white hover:bg-blueHover disabled:opacity-60', 'Simpan');
    save.type = 'submit';
    actions.append(save);
    if (selected) {
      const cancel = text('button', 'rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-navySoft hover:border-blue hover:text-blue', 'Batal');
      cancel.type = 'button';
      cancel.addEventListener('click', () => {
        activeId = '';
        renderDashboard();
      });
      actions.append(cancel);
    }
    form.append(formError, actions);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      formError.classList.add('hidden');
      const hasFile = Boolean(
        form.elements.namedItem('projectImage')?.files?.[0] ||
        form.elements.namedItem('certificateFile')?.files?.[0] ||
        form.elements.namedItem('certificatePreview')?.files?.[0]
      );
      save.disabled = true;
      save.textContent = hasFile ? 'Mengunggah & Menyimpan...' : 'Menyimpan...';
      try {
        let record;
        if (activeTab === 'projects') {
          const image = await uploadFile(form.elements.namedItem('projectImage').files[0]);
          const links = linesToArray(valueOf('links')).map((line, index) => {
            const separator = line.indexOf('|');
            if (separator < 1) throw new Error(`Tautan baris ${index + 1} harus berformat Label | URL.`);
            return { label: line.slice(0, separator).trim(), url: line.slice(separator + 1).trim() };
          });
          record = {
            title: valueOf('title'),
            titleId: valueOf('titleId'),
            category: valueOf('category'),
            categoryId: valueOf('categoryId'),
            description: valueOf('description'),
            descriptionId: valueOf('descriptionId'),
            tags: linesToArray(valueOf('tags')),
            links,
            imageUrl: image?.url || valueOf('imageUrl')
          };
        } else if (activeTab === 'experiences') {
          record = {
            title: valueOf('title'),
            titleId: valueOf('titleId'),
            company: valueOf('company'),
            companyId: valueOf('companyId'),
            period: valueOf('period'),
            periodId: valueOf('periodId'),
            bullets: linesToArray(valueOf('bullets')),
            bulletsId: linesToArray(valueOf('bulletsId'))
          };
        } else if (activeTab === 'expertises') {
          record = {
            icon: valueOf('icon') || 'server',
            title: valueOf('title'),
            titleId: valueOf('titleId'),
            description: valueOf('description'),
            descriptionId: valueOf('descriptionId'),
            tags: linesToArray(valueOf('tags'))
          };
        } else {
          const certificateFile = await uploadFile(form.elements.namedItem('certificateFile').files[0]);
          const previewFile = await uploadFile(form.elements.namedItem('certificatePreview').files[0]);
          const fileUrl = certificateFile?.url || valueOf('fileUrl');
          const previewUrl = previewFile?.url || valueOf('previewUrl') ||
            (certificateFile?.mimeType.startsWith('image/') ? fileUrl : '');
          record = {
            title: valueOf('title'),
            issuer: valueOf('issuer'),
            date: valueOf('date'),
            dateId: valueOf('dateId'),
            credentialId: valueOf('credentialId'),
            verificationUrl: valueOf('verificationUrl'),
            note: valueOf('note'),
            noteId: valueOf('noteId'),
            fileUrl,
            previewUrl,
            fileType: certificateFile
              ? certificateFile.mimeType === 'application/pdf' ? 'pdf' : 'image'
              : valueOf('fileType') || 'pdf'
          };
        }

        const url = selected
          ? `/api/admin/content/${activeTab}/${encodeURIComponent(selected.id)}`
          : `/api/admin/content/${activeTab}`;
        await request(url, {
          method: selected ? 'PUT' : 'POST',
          body: JSON.stringify(record)
        });
        activeId = '';
        showToast(selected ? 'Perubahan berhasil disimpan.' : 'Konten baru berhasil ditambahkan.', 'success');
        await renderDashboard();
      } catch (error) {
        formError.textContent = error.message;
        formError.classList.remove('hidden');
        showToast(error.message, 'error');
      } finally {
        save.disabled = false;
        save.textContent = 'Simpan';
      }
    });

    editorPanel.append(form);
    workspace.append(listPanel, editorPanel);
    shell.append(toolbar, workspace);
  };

  try {
    const auth = await request('/api/auth/session');
    csrfToken = auth.csrfToken;
    if (auth.authenticated) await renderDashboard();
    else renderLogin();
  } catch (error) {
    shell.replaceChildren(pageHeader({ authenticated: false }));
    const alert = text('p', 'rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800', `Panel admin tidak dapat dimuat: ${error.message}`);
    alert.setAttribute('role', 'alert');
    shell.append(alert);
  }
}
