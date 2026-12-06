export const STORAGE_KEY = 'portfolio_lang';

const TRANSLATIONS = {
  en: {
    pageTitle: 'Muhammad Abdul Rasyid | Sysadmin, Robotics Engineer & IoT Developer',
    nav: {
      projects: 'Projects',
      about: 'About',
      experience: 'Experience',
      expertise: 'Expertise',
      certificates: 'Certificates',
      contact: 'Contact',
      downloadCv: 'Download CV',
      downloadCvMobile: 'Download CV / Resume',
      mobileProjects: '01 / Projects',
      mobileAbout: '02 / About',
      mobileExperience: '03 / Experience',
      mobileExpertise: '04 / Technical Expertise',
      mobileCertificates: '05 / Certificates',
      mobileContact: '06 / Contact',
      languageLabel: 'Language',
      menuOpen: 'Open navigation menu',
      menuClose: 'Close navigation menu'
    },
    hero: {
      locationStatus: 'Purbalingga, Central Java \u2022 Systems & Infrastructure',
      titleLine1: 'Building systems.',
      titleLine2: 'Making them work.',
      role1: 'Robotics Engineer',
      role2: 'IoT Developer',
      role3: 'System Administrator',
      bio: 'Muhammad Abdul Rasyid builds embedded hardware and Linux server infrastructure using Proxmox VE, MikroTik RouterOS, ESP32 telemetry, and Bash automation.',
      ctaProjects: 'View Technical Projects',
      contactMe: 'Contact Me',
      findMeOn: 'Find me on:',
      diagramActive: '\u25cf ACTIVE DATA FLOW',
      diagramPaused: '\u275a\u275a TELEMETRY PAUSED',
      diagramPauseLabel: 'Pause diagram telemetry animation',
      diagramResumeLabel: 'Resume diagram telemetry animation'
    },
    projects: {
      eyebrow: '01 / Projects',
      heading: 'Featured engineering projects',
      subtitle: 'Implementations across Proxmox clusters, MikroTik networks, Linux hosts, and CLI tools.',
      selfHostedLab: 'Self-Hosted Lab',
      activeDeployment: 'ACTIVE DEPLOYMENT',
      previewImage: 'Preview full screenshot',
      closePreview: 'Close screenshot preview'
    },
    about: {
      eyebrow: '02 / About',
      heading: 'Building reliable systems from hardware to cloud',
      subtitle: 'Connecting embedded hardware with resilient server infrastructure for continuous production operation.',
      p1: 'I design and operate systems built for continuous production workloads.',
      p2: 'From microcontroller firmware (ESP32, Arduino) and mechanical design to distributed infrastructure (Proxmox, MikroTik, Docker), I handle the full stack. Most engineers specialize in either embedded or infrastructure. I do both, and that is where reliability lives: at the boundaries between layers.',
      p3: 'Right now I focus on infrastructure automation and systems resilience, covering cluster management, host monitoring, and automated recovery.',
      p4: 'I document every deployment and build for clean handoff so systems continue running reliably under local teams.',
      pillar1Label: '01. Virtualization',
      pillar1Title: 'Proxmox VE & Linux',
      pillar1Desc: 'IaC Bash provisioning, LXC containerization, & server hardening.',
      pillar2Label: '02. Networking',
      pillar2Title: 'MikroTik & Routing',
      pillar2Desc: 'Multi-subnet VLAN, QoS traffic shaping, & Nginx reverse proxy.',
      pillar3Label: '03. Hardware / IoT',
      pillar3Title: 'Embedded & Telemetry',
      pillar3Desc: 'ESP32, MQTT protocols, sensor acquisition, & Proxmox dashboards.'
    },
    experience: {
      eyebrow: '03 / Experience',
      heading: 'Professional experience',
      subtitle: 'Four years across industrial automation systems and distributed Linux clusters.',
      stackPauseLabel: 'Pause stack diagram animation',
      stackResumeLabel: 'Resume stack diagram animation'
    },
    expertise: {
      eyebrow: '04 / Expertise',
      heading: 'Technical expertise',
      subtitle: 'Practical engineering proficiencies in virtualization, routing, Linux administration, and embedded IoT.',
      c1Title: 'Virtualization & Infrastructure',
      c1Desc: 'Proxmox VE architecture for KVM/QEMU virtual machines, lightweight LXC containers, Bash IaC provisioning, and ZFS/LVM snapshot backups.',
      c2Title: 'Networking & Routing',
      c2Desc: 'MikroTik RouterOS multi-subnet routing, 802.1Q VLAN segmentation, firewall/NAT policies, and QoS bandwidth shaping.',
      c3Title: 'Linux Administration & Services',
      c3Desc: 'Ubuntu and Debian administration with SSH hardening, fail2ban, UFW rules, Nginx SSL/TLS reverse proxy, and systemd supervision.',
      c4Title: 'Monitoring & Observability',
      c4Desc: 'Cluster health tracking via Proxmox native dashboards for CPU, RAM, and storage I/O alongside ESP32 MQTT sensor metrics.',
      c5Title: 'IoT & Embedded Systems',
      c5Desc: 'ESP32 and Arduino firmware for industrial sensors, MQTT pub/sub telemetry, local HTTP servers, and electro-mechanical control.',
      c6Title: 'Professional Development & Engineering',
      c6Desc: 'ID-Networkers (IDN) Linux graduate applying Git/GitHub version control, CI/CD pipelines, and reproducible infrastructure-as-code.'
    },
    certificates: {
      eyebrow: '05 / Certificates',
      headingMain: 'Systems & cloud training certificates',
      headingMuted: 'across Linux, routing, AI, and Kubernetes.',
      autoPlay: 'Auto-play',
      paused: 'Paused',
      pauseAria: 'Pause automatic certificate preview',
      resumeAria: 'Resume automatic certificate preview',
      viewCertificate: 'View certificate',
      verifyOnline: 'Verify online',
      openPdf: 'Open PDF certificate \u2197',
      empty: 'No certificates have been published yet.'
    },
    contact: {
      eyebrow: '06 / Contact',
      heading: 'Get in touch',
      subtitle: 'Open for systems engineering work covering Proxmox clusters, MikroTik networks, Linux servers, and IoT automation.',
      emailTitle: 'Direct Email',
      emailSub: 'Primary communication channel',
      emailDesc: 'Send a direct message or copy address safely with one click.',
      emailBtn: 'Send Email',
      copyBtn: 'Copy Email Address',
      copiedBtn: 'Email Copied!',
      waTitle: 'WhatsApp',
      waSub: 'Rapid consultation & messaging',
      waDesc: 'Fast response for engineering inquiries and system architecture discussions.',
      waBtn: 'Start WhatsApp Chat',
      ghTitle: 'GitHub',
      ghSub: 'Open source & repositories',
      ghDesc: 'Explore source repositories for Proxmox automation, CLI pipelines, and lab projects.',
      ghBtn: 'Open GitHub Profile',
      liTitle: 'LinkedIn',
      liSub: 'Professional network & career',
      liDesc: 'Career history and engineering credentials on LinkedIn.',
      liBtn: 'View LinkedIn Profile'
    },
    footer: {
      rights: 'All rights reserved.',
      admin: 'Admin'
    },
    status: {
      loadError: 'Portfolio content could not be loaded. Please refresh the page or try again later.',
      generatingPdf: 'Generating PDF...',
      downloadedPdf: 'Downloaded!',
      downloadFailed: 'Download failed'
    }
  },
  id: {
    pageTitle: 'Muhammad Abdul Rasyid | Sysadmin, Insinyur Robotika & Pengembang IoT',
    nav: {
      projects: 'Proyek',
      about: 'Tentang',
      experience: 'Pengalaman',
      expertise: 'Keahlian',
      certificates: 'Sertifikat',
      contact: 'Kontak',
      downloadCv: 'Unduh CV',
      downloadCvMobile: 'Unduh CV / Resume',
      mobileProjects: '01 / Proyek',
      mobileAbout: '02 / Tentang',
      mobileExperience: '03 / Pengalaman',
      mobileExpertise: '04 / Keahlian Teknis',
      mobileCertificates: '05 / Sertifikat',
      mobileContact: '06 / Kontak',
      languageLabel: 'Bahasa',
      menuOpen: 'Buka menu navigasi',
      menuClose: 'Tutup menu navigasi'
    },
    hero: {
      locationStatus: 'Purbalingga, Jawa Tengah \u2022 Sistem & Infrastruktur',
      titleLine1: 'Membangun sistem.',
      titleLine2: 'Memastikan berjalan.',
      role1: 'Insinyur Robotika',
      role2: 'Pengembang IoT',
      role3: 'Administrator Sistem',
      bio: 'Muhammad Abdul Rasyid membangun perangkat keras embedded dan infrastruktur server Linux dengan Proxmox VE, MikroTik RouterOS, telemetri ESP32, serta otomasi Bash.',
      ctaProjects: 'Lihat Proyek Teknis',
      contactMe: 'Hubungi Saya',
      findMeOn: 'Temukan saya di:',
      diagramActive: '\u25cf ALIRAN DATA AKTIF',
      diagramPaused: '\u275a\u275a TELEMETRI DIJEDA',
      diagramPauseLabel: 'Jeda animasi telemetri diagram',
      diagramResumeLabel: 'Lanjutkan animasi telemetri diagram'
    },
    projects: {
      eyebrow: '01 / Proyek',
      heading: 'Proyek rekayasa pilihan',
      subtitle: 'Implementasi pada cluster Proxmox, jaringan MikroTik, server Linux, dan utilitas CLI.',
      selfHostedLab: 'Lab Mandiri',
      activeDeployment: 'TERPASANG AKTIF',
      previewImage: 'Lihat ukuran penuh tangkapan layar',
      closePreview: 'Tutup pratinjau gambar'
    },
    about: {
      eyebrow: '02 / Tentang',
      heading: 'Membangun sistem andal dari perangkat keras ke cloud',
      subtitle: 'Menghubungkan perangkat keras embedded dengan infrastruktur server yang tangguh untuk operasi produksi berkelanjutan.',
      p1: 'Saya merancang dan mengoperasikan sistem untuk beban kerja produksi berkelanjutan.',
      p2: 'Mulai dari firmware mikrokontroler (ESP32, Arduino) dan desain mekanik hingga infrastruktur terdistribusi (Proxmox, MikroTik, Docker), saya menangani seluruh lapisannya. Kebanyakan engineer fokus pada embedded saja atau infrastruktur saja. Saya mengerjakan keduanya karena keandalan hidup di titik temu antar lapisan.',
      p3: 'Saat ini saya fokus pada otomasi infrastruktur dan ketahanan sistem, mencakup manajemen cluster, pemantauan host, serta pemulihan otomatis.',
      p4: 'Saya mendokumentasikan setiap deployment dan membangun sistem yang siap diserahterimakan agar tetap berjalan andal bersama tim lokal.',
      pillar1Label: '01. Virtualisasi',
      pillar1Title: 'Proxmox VE & Linux',
      pillar1Desc: 'Provisioning IaC Bash, kontainerisasi LXC, & pengamanan server.',
      pillar2Label: '02. Jaringan',
      pillar2Title: 'MikroTik & Routing',
      pillar2Desc: 'VLAN multi-subnet, traffic shaping QoS, & reverse proxy Nginx.',
      pillar3Label: '03. Perangkat Keras / IoT',
      pillar3Title: 'Embedded & Telemetri',
      pillar3Desc: 'ESP32, protokol MQTT, akuisisi sensor, & dashboard Proxmox.'
    },
    experience: {
      eyebrow: '03 / Pengalaman',
      heading: 'Pengalaman profesional',
      subtitle: 'Empat tahun menangani sistem otomasi industri dan cluster Linux terdistribusi.',
      stackPauseLabel: 'Jeda animasi diagram stack',
      stackResumeLabel: 'Lanjutkan animasi diagram stack'
    },
    expertise: {
      eyebrow: '04 / Keahlian',
      heading: 'Keahlian teknis',
      subtitle: 'Kompetensi rekayasa praktis dalam virtualisasi, routing jaringan, administrasi Linux, dan IoT embedded.',
      c1Title: 'Virtualisasi & Infrastruktur',
      c1Desc: 'Arsitektur Proxmox VE untuk mesin virtual KVM/QEMU, kontainer LXC, provisioning Bash IaC, serta backup snapshot ZFS/LVM.',
      c2Title: 'Jaringan & Routing',
      c2Desc: 'Konfigurasi routing multi-subnet MikroTik RouterOS, segmentasi VLAN 802.1Q, aturan firewall/NAT, serta manajemen bandwidth QoS.',
      c3Title: 'Administrasi Linux & Layanan',
      c3Desc: 'Administrasi Ubuntu dan Debian mencakup pengamanan SSH, fail2ban, firewall UFW, reverse proxy Nginx SSL/TLS, dan supervisi systemd.',
      c4Title: 'Pemantauan & Observabilitas',
      c4Desc: 'Pemantauan kesehatan cluster melalui dashboard Proxmox untuk metrik CPU, RAM, dan I/O penyimpanan bersama data sensor MQTT ESP32.',
      c5Title: 'IoT & Sistem Embedded',
      c5Desc: 'Firmware ESP32 dan Arduino untuk sensor industri, telemetri MQTT, server HTTP lokal, serta kontrol elektro-mekanis.',
      c6Title: 'Pengembangan Profesional & Rekayasa',
      c6Desc: 'Lulusan kursus Linux ID-Networkers (IDN) yang menerapkan kontrol versi Git/GitHub, pipeline CI/CD, dan praktik infrastructure-as-code.'
    },
    certificates: {
      eyebrow: '05 / Sertifikat',
      headingMain: 'Sertifikat pelatihan sistem & cloud',
      headingMuted: 'mencakup Linux, routing, AI, dan Kubernetes.',
      autoPlay: 'Otomatis',
      paused: 'Dijeda',
      pauseAria: 'Jeda pratinjau sertifikat otomatis',
      resumeAria: 'Lanjutkan pratinjau sertifikat otomatis',
      viewCertificate: 'Lihat sertifikat',
      verifyOnline: 'Verifikasi online',
      openPdf: 'Buka sertifikat PDF \u2197',
      empty: 'Belum ada sertifikat yang dipublikasikan.'
    },
    contact: {
      eyebrow: '06 / Kontak',
      heading: 'Hubungi saya',
      subtitle: 'Terbuka untuk kolaborasi rekayasa sistem meliputi cluster Proxmox, jaringan MikroTik, server Linux, dan otomasi IoT.',
      emailTitle: 'Email Langsung',
      emailSub: 'Kanal komunikasi utama',
      emailDesc: 'Kirim pesan langsung atau salin alamat email dengan aman dalam satu klik.',
      emailBtn: 'Kirim Email',
      copyBtn: 'Salin Alamat Email',
      copiedBtn: 'Email Disalin!',
      waTitle: 'WhatsApp',
      waSub: 'Konsultasi & pesan cepat',
      waDesc: 'Respon cepat untuk pertanyaan teknis dan diskusi arsitektur sistem.',
      waBtn: 'Mulai Chat WhatsApp',
      ghTitle: 'GitHub',
      ghSub: 'Open source & repositori',
      ghDesc: 'Jelajahi repositori kode untuk otomasi Proxmox, pipeline CLI, dan proyek lab.',
      ghBtn: 'Buka Profil GitHub',
      liTitle: 'LinkedIn',
      liSub: 'Jaringan profesional & karier',
      liDesc: 'Riwayat karier dan kredensial rekayasa di LinkedIn.',
      liBtn: 'Lihat Profil LinkedIn'
    },
    footer: {
      rights: 'Hak cipta dilindungi.',
      admin: 'Admin'
    },
    status: {
      loadError: 'Konten portofolio gagal dimuat. Silakan muat ulang halaman atau coba lagi nanti.',
      generatingPdf: 'Membuat PDF...',
      downloadedPdf: 'Terunduh!',
      downloadFailed: 'Gagal mengunduh'
    }
  }
};

export const DYNAMIC_ID_TRANSLATIONS = {
  projects: {
    'project-proxmox-automation': {
      title: 'Otomasi Proxmox dengan Bash',
      category: 'Infra as Code',
      description: 'Rangkaian otomasi kontainer LXC dan pengguna Proxmox VE berbasis skrip Bash dengan users.txt serta config.cfg. Menangani provisioning massal, kontrol daya, dan penjadwalan auto-boot lengkap dengan validasi regex.'
    },
    'project-proxmenux-monitor': {
      title: 'ProxMenux Monitor (Dashboard Sistem)',
      category: 'Observabilitas Real-Time',
      description: 'Dashboard web kustom untuk Proxmox VE yang memantau beban CPU, RAM, trafik jaringan, dan kesehatan disk S.M.A.R.T. Dilengkapi manajemen backup serta terminal host terintegrasi.',
      links: { 'Live demo': 'Demo langsung' }
    },
    'project-linux-server-stack': {
      title: 'Stack Administrasi & Pemantauan Server Linux',
      category: 'Stack Linux',
      description: 'Stack server Ubuntu dan Debian dengan pengamanan kunci SSH, firewall UFW, serta reverse proxy Nginx ber-SSL/TLS otomatis. Dipadukan dengan layanan Docker Compose dan telemetri Proxmox.'
    },
    'project-website-lab': {
      title: 'Website Lab: Platform Manajemen Lab',
      category: 'Lab Full-Stack',
      description: 'Portal web Lab PNS Telkom University Purwokerto untuk profil lab, topik riset, dan panduan praktikum. Dibangun memakai Next.js 16, Server Actions, dan db.json ringan di dalam kontainer Ubuntu LXC.'
    },
    'project-markitdown-converter': {
      title: 'MarkItDown Converter: Pipeline File AI',
      category: 'CLI Teroptimasi AI',
      description: 'Utilitas CLI Python pengonversi PDF, dokumen Office, dan media menjadi Markdown terstruktur—memangkas token LLM hingga 85% (5.000 menjadi 800 token pada laporan 50MB). Memproses 1.000+ dokumen tim dengan galat di bawah 5%.'
    },
    'project-turnitout': {
      title: 'Turnitout: Penyesuai Gaya Penulisan & Penjaga Tata Letak',
      category: 'Pipeline NLP',
      description: 'Utilitas NLP self-hosted untuk merapikan pola kalimat kaku pada manuskrip teknis tanpa halusinasi LLM, memakai penulis ulang OpenXML agar tata letak IEEE dua kolom tetap utuh. Berjalan via systemd di kontainer LXC Proxmox.'
    }
  },
  experiences: {
    'experience-systems-engineer': {
      title: 'Systems Engineer & Pengembang IoT',
      company: 'Independen / Freelance',
      period: 'Nov 2024 — Sekarang',
      bullets: [
        'Merancang dan memelihara infrastruktur terdistribusi 3-node yang menopang 107+ instance tervirtualisasi (16 VM + 39 LXC di cluster lab; 12 instance di home lab). Mengimplementasikan routing multi-subnet dengan MikroTik dan traffic shaping lintas VLAN terisolasi, serta memantau 120+ metrik host dan kontainer secara real-time lewat dashboard bawaan Proxmox.',
        'Mengembangkan alat otomasi CLI termasuk MarkItDown Converter (Python) untuk mengonversi dokumentasi teknis secara batch ke Markdown terstruktur, memangkas pemakaian token LLM sebesar 85% per unggahan dengan tingkat galat di bawah 5%.',
        'Mengotomasi backup snapshot ZFS off-site harian dan alur provisioning kontainer dengan Bash IaC, memangkas waktu pemulihan bencana manual dari 45 menit menjadi di bawah 5 menit per host.'
      ]
    },
    'experience-robotics-engineer': {
      title: 'Insinyur Robotika',
      company: 'CV Solusi Arya Prima',
      period: 'Jul 2022 — Okt 2024',
      bullets: [
        'Merancang dan memasang 12+ sistem otomasi kustom untuk klien industri (manufaktur, material handling, inspeksi), menurunkan downtime produksi pelanggan rata-rata 40% dan meningkatkan throughput lini sebesar 25%.',
        'Melakukan analisis akar masalah pada 20+ sistem mekanik dan kelistrikan kompleks, mengirimkan perbaikan perangkat keras dan firmware yang menaikkan uptime sistem dari 85% menjadi 99%+ dalam 6 bulan.',
        'Mengelola pengiriman proyek end-to-end pada 5 proyek klien secara bersamaan mulai dari scoping hingga deployment produksi dengan rata-rata waktu penyelesaian 3 bulan.',
        'Menyusun 15+ dokumen spesifikasi teknis lengkap, skematik kelistrikan, dan prosedur perawatan agar klien dapat beroperasi secara mandiri tanpa ketergantungan vendor.'
      ]
    }
  },
  certificates: {
    'certificate-huawei-ai': {
      date: '19 Oktober 2026',
      note: 'Sertifikat penyelesaian kursus; tidak mewakili kelulusan ujian Sertifikasi Huawei.'
    },
    'certificate-kubernetes': {
      date: '26 Oktober 2026'
    }
  }
};

export function getSavedLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'id' ? 'id' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguage(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignore storage unavailability (e.g. restricted private mode)
  }
}

export function getCopy(lang = 'en') {
  return TRANSLATIONS[lang === 'id' ? 'id' : 'en'];
}

export function getByPath(object, dotPath) {
  return dotPath.split('.').reduce((acc, part) => (acc && part in acc ? acc[part] : undefined), object);
}

const LEGACY_EN_TO_COMPACT = {
  'project-proxmox-automation': {
    matchPrefix: 'Automated LXC container and user management suite for Proxmox VE built with professional Bash scripts.',
    description: 'Automated LXC container and user management suite for Proxmox VE driven by users.txt and config.cfg. Handles bulk provisioning, power control, and scheduled auto-boot with regex validation and summary logs.'
  },
  'project-proxmenux-monitor': {
    matchPrefix: 'A feature-rich custom management and monitoring web dashboard for Proxmox VE environments.',
    description: 'Custom web dashboard for Proxmox VE monitoring CPU load, RAM, network throughput, and disk S.M.A.R.T health. Includes automated backup management alongside an integrated host terminal.'
  },
  'project-linux-server-stack': {
    matchPrefix: 'Ubuntu & Debian server administration: SSH hardening,',
    description: 'Ubuntu and Debian server stack featuring SSH key hardening, UFW firewall rules, and Nginx reverse proxy with automated SSL/TLS. Paired with Docker Compose services and Proxmox host telemetry.'
  },
  'project-website-lab': {
    matchPrefix: 'A web platform for the PNS Lab at Telkom University Purwokerto,',
    description: 'Web portal for PNS Lab at Telkom University Purwokerto covering lab profiles, research topics, and practicum guides. Built with Next.js 16, Server Actions, and lightweight db.json storage inside an Ubuntu LXC container.'
  },
  'project-markitdown-converter': {
    matchPrefix: 'Python CLI utility for batch converting PDF, DOCX, XLSX, PPTX, and media files',
    description: 'Python CLI tool converting PDF, Office, and media files into structured Markdown, cutting LLM token usage by 85% (5,000 down to 800 tokens on a 50MB report). Processed 1,000+ team documents under a 5% error rate.'
  },
  'project-turnitout': {
    matchPrefix: 'Lightweight self-hosted NLP utility and web interface designed to neutralize AI writing patterns',
    description: 'Self-hosted NLP utility neutralizing repetitive phrasing in technical manuscripts without generative hallucinations, using an in-place OpenXML rewriter that keeps IEEE two-column layouts intact. Runs via systemd inside an unprivileged Proxmox LXC.'
  }
};

const SEED_EN_TEXT = {
  projects: {
    'project-proxmox-automation': {
      title: 'Proxmox Automation with Bash',
      category: 'Infra as Code',
      description: LEGACY_EN_TO_COMPACT['project-proxmox-automation'].description
    },
    'project-proxmenux-monitor': {
      title: 'ProxMenux Monitor (System Dashboard)',
      category: 'Real-Time Observability',
      description: LEGACY_EN_TO_COMPACT['project-proxmenux-monitor'].description
    },
    'project-linux-server-stack': {
      title: 'Linux Server Admin & Monitoring Stack',
      category: 'Linux Stack',
      description: LEGACY_EN_TO_COMPACT['project-linux-server-stack'].description
    },
    'project-website-lab': {
      title: 'Website Lab: Lab Management Platform',
      category: 'Full-Stack Lab',
      description: LEGACY_EN_TO_COMPACT['project-website-lab'].description
    },
    'project-markitdown-converter': {
      title: 'MarkItDown Converter: AI File Pipeline',
      category: 'AI-Optimized CLI',
      description: LEGACY_EN_TO_COMPACT['project-markitdown-converter'].description
    },
    'project-turnitout': {
      title: 'Turnitout: Academic AI Humanizer & Layout Preserver',
      category: 'NLP Pipeline',
      description: LEGACY_EN_TO_COMPACT['project-turnitout'].description
    }
  },
  experiences: {
    'experience-systems-engineer': {
      title: 'Systems Engineer & IoT Developer',
      company: 'Independent / Freelance',
      period: 'Nov 2024 — Present'
    },
    'experience-robotics-engineer': {
      title: 'Robotics Engineer',
      company: 'CV Solusi Arya Prima',
      period: 'Jul 2022 — Oct 2024'
    }
  },
  certificates: {
    'certificate-huawei-ai': {
      date: 'October 19, 2026',
      note: 'Course completion certificate; it does not represent passing the Huawei Certification exam.'
    },
    'certificate-kubernetes': {
      date: 'October 26, 2026'
    }
  }
};

const LEGACY_CERT_PREVIEW_WEBP = {
  '/certificates/linux-course-certificate-preview.png': '/certificates/linux-course-certificate-preview.webp',
  '/certificates/mikrotik-dasar-certificate-preview.png': '/certificates/mikrotik-dasar-certificate-preview.webp',
  '/certificates/huawei-ai-technology.png': '/certificates/huawei-ai-technology-preview.webp',
  '/certificates/introduction-to-kubernetes.jpeg': '/certificates/introduction-to-kubernetes-preview.webp'
};

function matchesSeedOrLegacy(item, field, seedMap) {
  const seedValue = seedMap?.[item.id]?.[field];
  if (!seedValue) return false;
  if (item[field] === seedValue) return true;
  const legacyPrefix = LEGACY_EN_TO_COMPACT[item.id]?.matchPrefix;
  return field === 'description' && typeof item.description === 'string' && Boolean(legacyPrefix && item.description.startsWith(legacyPrefix));
}

export function localizeProject(project, lang) {
  if (lang !== 'id') {
    const compact = LEGACY_EN_TO_COMPACT[project.id];
    if (compact && typeof project.description === 'string' && project.description.startsWith(compact.matchPrefix)) {
      return { ...project, description: compact.description };
    }
    return project;
  }

  const localized = DYNAMIC_ID_TRANSLATIONS.projects[project.id];
  const pickField = (enField, idField) => {
    if (project[idField]) return project[idField];
    if (localized?.[enField] && matchesSeedOrLegacy(project, enField, SEED_EN_TEXT.projects)) {
      return localized[enField];
    }
    return project[enField];
  };

  return {
    ...project,
    title: pickField('title', 'titleId'),
    category: pickField('category', 'categoryId'),
    description: pickField('description', 'descriptionId'),
    links: Array.isArray(project.links)
      ? project.links.map((link) => ({
          ...link,
          label: localized?.links?.[link.label] || link.label
        }))
      : project.links
  };
}

export function localizeExperience(experience, lang) {
  if (lang !== 'id') return experience;
  const localized = DYNAMIC_ID_TRANSLATIONS.experiences[experience.id];

  const pickField = (enField, idField) => {
    if (experience[idField]) return experience[idField];
    if (localized?.[enField] && matchesSeedOrLegacy(experience, enField, SEED_EN_TEXT.experiences)) {
      return localized[enField];
    }
    return experience[enField];
  };

  return {
    ...experience,
    title: pickField('title', 'titleId'),
    company: pickField('company', 'companyId'),
    period: pickField('period', 'periodId'),
    bullets: Array.isArray(experience.bulletsId) && experience.bulletsId.length > 0
      ? experience.bulletsId
      : (localized?.bullets && (!Array.isArray(experience.bullets) || experience.bullets.length === localized.bullets.length) && matchesSeedOrLegacy(experience, 'title', SEED_EN_TEXT.experiences)
          ? localized.bullets
          : experience.bullets)
  };
}

export function localizeExpertise(expertise, lang) {
  if (lang !== 'id') return expertise;
  return {
    ...expertise,
    title: expertise.titleId || expertise.title,
    description: expertise.descriptionId || expertise.description
  };
}

export function localizeCertificate(certificate, lang) {
  const upgradedPreview = LEGACY_CERT_PREVIEW_WEBP[certificate.previewUrl] || certificate.previewUrl;
  const baseCert = upgradedPreview !== certificate.previewUrl
    ? { ...certificate, previewUrl: upgradedPreview }
    : certificate;

  if (lang !== 'id') return baseCert;
  const localized = DYNAMIC_ID_TRANSLATIONS.certificates[baseCert.id];

  const pickField = (enField, idField) => {
    if (baseCert[idField]) return baseCert[idField];
    if (localized?.[enField] && matchesSeedOrLegacy(baseCert, enField, SEED_EN_TEXT.certificates)) {
      return localized[enField];
    }
    return baseCert[enField];
  };

  return {
    ...baseCert,
    date: pickField('date', 'dateId'),
    note: pickField('note', 'noteId')
  };
}
