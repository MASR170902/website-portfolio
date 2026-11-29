export const seedContent = {
  projects: [
    {
      id: 'project-proxmox-automation',
      title: 'Proxmox Automation with Bash',
      category: 'Infra as Code',
      description: 'Automated LXC container and user management suite for Proxmox VE driven by users.txt and config.cfg. Handles bulk provisioning, power control, and scheduled auto-boot with regex validation and summary logs.',
      tags: ['Proxmox VE', 'Bash', 'IaC', 'VM/LXC', 'ZFS Pool'],
      links: [{ label: 'GitHub', url: 'https://github.com/MASR170902/Proxmox-automation' }],
      imageUrl: ''
    },
    {
      id: 'project-proxmenux-monitor',
      title: 'ProxMenux Monitor (System Dashboard)',
      category: 'Real-Time Observability',
      description: 'Custom web dashboard for Proxmox VE monitoring CPU load, RAM, network throughput, and disk S.M.A.R.T health. Includes automated backup management alongside an integrated host terminal.',
      tags: ['Proxmox UI', 'Native Monitoring', 'Docker Compose', 'Proxmox API', 'Multi-Node'],
      links: [{ label: 'Live demo', url: 'https://proxmoxmenu.abdulrasyid.my.id/' }],
      imageUrl: ''
    },
    {
      id: 'project-linux-server-stack',
      title: 'Linux Server Admin & Monitoring Stack',
      category: 'Linux Stack',
      description: 'Ubuntu and Debian server stack featuring SSH key hardening, UFW firewall rules, and Nginx reverse proxy with automated SSL/TLS. Paired with Docker Compose services and Proxmox host telemetry.',
      tags: ['Ubuntu', 'Nginx', 'UFW', 'SSL/TLS', 'Proxmox UI', 'Native Monitoring'],
      links: [],
      imageUrl: ''
    },
    {
      id: 'project-website-lab',
      title: 'Website Lab: Lab Management Platform',
      category: 'Full-Stack Lab',
      description: 'Web portal for PNS Lab at Telkom University Purwokerto covering lab profiles, research topics, and practicum guides. Built with Next.js 16, Server Actions, and lightweight db.json storage inside an Ubuntu LXC container.',
      tags: ['Next.js 16', 'db.json', 'Server Actions', 'Ubuntu LXC'],
      links: [{ label: 'GitHub', url: 'https://github.com/MASR170902/website-lab' }],
      imageUrl: ''
    },
    {
      id: 'project-markitdown-converter',
      title: 'MarkItDown Converter: AI File Pipeline',
      category: 'AI-Optimized CLI',
      description: 'Python CLI tool converting PDF, Office, and media files into structured Markdown, cutting LLM token usage by 85% (5,000 down to 800 tokens on a 50MB report). Processed 1,000+ team documents under a 5% error rate.',
      tags: ['Python', 'CLI', 'File I/O', 'Markdown', 'PyPI Package'],
      links: [{ label: 'GitHub', url: 'https://github.com/MASR170902/converter_markitdown' }],
      imageUrl: ''
    },
    {
      id: 'project-turnitout',
      title: 'Turnitout: Academic AI Humanizer & Layout Preserver',
      category: 'NLP Pipeline',
      description: 'Self-hosted NLP utility neutralizing repetitive phrasing in technical manuscripts without generative hallucinations, using an in-place OpenXML rewriter that keeps IEEE two-column layouts intact. Runs via systemd inside an unprivileged Proxmox LXC.',
      tags: ['Python', 'Streamlit', 'OpenXML / DOCX', 'PyMuPDF', 'Proxmox LXC', 'systemd'],
      links: [{ label: 'GitHub', url: 'https://github.com/MASR170902/Turnitout' }],
      imageUrl: ''
    }
  ],
  experiences: [
    {
      id: 'experience-systems-engineer',
      title: 'Systems Engineer & IoT Developer',
      company: 'Independent / Freelance',
      period: 'Nov 2024 — Present',
      bullets: [
        'Architecting and maintaining 3-node distributed infrastructure supporting 107+ virtualized instances (16 VMs + 39 LXCs on lab cluster; 12 instances on home lab). Implemented multi-subnet routing with MikroTik and traffic shaping across isolated VLANs. Deployed and maintained full observability stack using Proxmox native dashboard monitoring 120+ host and container metrics in real-time for fast incident detection and resolution.',
        'Developed CLI automation tools including MarkItDown Converter (Python) to batch-convert technical documentation into structured Markdown, cutting LLM token usage by 85% per upload with sub-5% error rate.',
        'Automated daily off-site ZFS snapshot backups and container provisioning workflows using Bash IaC, cutting manual disaster recovery time from 45 minutes to under 5 minutes per host.'
      ]
    },
    {
      id: 'experience-robotics-engineer',
      title: 'Robotics Engineer',
      company: 'CV Solusi Arya Prima',
      period: 'Jul 2022 — Oct 2024',
      bullets: [
        'Engineered and deployed 12+ custom automation systems for industrial clients (manufacturing, material handling, inspection), reducing customer production downtime by an average of 40% and increasing line throughput by 25%.',
        'Performed root-cause analysis on 20+ complex mechanical and electrical systems, shipping hardware and firmware fixes that raised system uptime from 85% to 99%+ within 6 months.',
        'Managed end-to-end project delivery across 5 simultaneous client engagements from scoping to production deployment, consistently hitting a 3-month turnaround from kickoff to field handoff.',
        'Authored 15+ comprehensive technical specification documents, electrical schematics, and maintenance procedures so clients can operate independently with zero vendor lock-in.'
      ]
    }
  ],
  certificates: [
    {
      id: 'certificate-linux-course',
      title: 'Belajar Linux dari Nol',
      issuer: 'LMS ID-Networkers',
      credentialId: 'IDN-1779383590-11033-77240',
      fileType: 'pdf',
      previewUrl: '/certificates/linux-course-certificate-preview.webp',
      fileUrl: '/certificates/linux-course-certificate.pdf',
      verificationUrl: 'https://lms.idn.id/?p=1065&certificate_id=IDN-1779383590-11033-77240',
      date: '',
      note: ''
    },
    {
      id: 'certificate-mikrotik-basics',
      title: 'Mikrotik Dasar',
      issuer: 'ID-Networkers Learning Portal',
      date: '20 Oktober 2026',
      credentialId: 'LIDN-6183773712',
      fileType: 'pdf',
      previewUrl: '/certificates/mikrotik-dasar-certificate-preview.webp',
      fileUrl: '/certificates/mikrotik-dasar.pdf',
      verificationUrl: '',
      note: ''
    },
    {
      id: 'certificate-huawei-ai',
      title: 'Artificial Intelligence Technology and Applications',
      issuer: 'Huawei ICT Academy',
      date: 'October 19, 2026',
      credentialId: 'ICT20261019000179',
      fileType: 'image',
      previewUrl: '/certificates/huawei-ai-technology-preview.webp',
      fileUrl: '/certificates/huawei-ai-technology.png',
      verificationUrl: '',
      note: 'Course completion certificate; it does not represent passing the Huawei Certification exam.'
    },
    {
      id: 'certificate-kubernetes',
      title: 'Introduction to Kubernetes (LFS158)',
      issuer: 'The Linux Foundation',
      date: 'October 26, 2026',
      credentialId: 'LF-gh41ro6qg5',
      fileType: 'image',
      previewUrl: '/certificates/introduction-to-kubernetes-preview.webp',
      fileUrl: '/certificates/introduction-to-kubernetes.jpeg',
      verificationUrl: '',
      note: ''
    }
  ],
  expertises: [
    {
      id: 'expertise-virtualization',
      icon: 'server',
      title: 'Virtualization & Infrastructure',
      titleId: 'Virtualisasi & Infrastruktur',
      description: 'Proxmox VE architecture for KVM/QEMU virtual machines, lightweight LXC containers, Bash IaC provisioning, and ZFS/LVM snapshot backups.',
      descriptionId: 'Arsitektur Proxmox VE untuk mesin virtual KVM/QEMU, kontainer LXC, provisioning Bash IaC, serta backup snapshot ZFS/LVM.',
      tags: ['Proxmox VE', 'KVM / QEMU', 'LXC Containers', 'Bash IaC', 'ZFS / LVM']
    },
    {
      id: 'expertise-networking',
      icon: 'network',
      title: 'Networking & Routing',
      titleId: 'Jaringan & Routing',
      description: 'MikroTik RouterOS multi-subnet routing, 802.1Q VLAN segmentation, firewall/NAT policies, and QoS bandwidth shaping.',
      descriptionId: 'Konfigurasi routing multi-subnet MikroTik RouterOS, segmentasi VLAN 802.1Q, aturan firewall/NAT, serta manajemen bandwidth QoS.',
      tags: ['MikroTik RouterOS', 'Multi-Subnet Routing', 'VLAN', 'Traffic Shaping', 'QoS', 'Firewall / NAT']
    },
    {
      id: 'expertise-linux',
      icon: 'terminal',
      title: 'Linux Administration & Services',
      titleId: 'Administrasi Linux & Layanan',
      description: 'Ubuntu and Debian administration with SSH hardening, fail2ban, UFW rules, Nginx SSL/TLS reverse proxy, and systemd supervision.',
      descriptionId: 'Administrasi Ubuntu dan Debian mencakup pengamanan SSH, fail2ban, firewall UFW, reverse proxy Nginx SSL/TLS, dan supervisi systemd.',
      tags: ['Ubuntu Server', 'Debian', 'Shell Scripting', 'Nginx Reverse Proxy', 'SSL / TLS', 'SSH Hardening']
    },
    {
      id: 'expertise-monitoring',
      icon: 'activity',
      title: 'Monitoring & Observability',
      titleId: 'Pemantauan & Observabilitas',
      description: 'Cluster health tracking via Proxmox native dashboards for CPU, RAM, and storage I/O alongside ESP32 MQTT sensor metrics.',
      descriptionId: 'Pemantauan kesehatan cluster melalui dashboard Proxmox untuk metrik CPU, RAM, dan I/O penyimpanan bersama data sensor MQTT ESP32.',
      tags: ['Proxmox Monitoring', 'Native Dashboard', 'MQTT Telemetry', 'Cluster Health', 'Edge-to-Server Metrics']
    },
    {
      id: 'expertise-iot',
      icon: 'cpu',
      title: 'IoT & Embedded Systems',
      titleId: 'IoT & Sistem Embedded',
      description: 'ESP32 and Arduino firmware for industrial sensors, MQTT pub/sub telemetry, local HTTP servers, and electro-mechanical control.',
      descriptionId: 'Firmware ESP32 dan Arduino untuk sensor industri, telemetri MQTT, server HTTP lokal, serta kontrol elektro-mekanis.',
      tags: ['ESP32', 'Arduino', 'MQTT', 'Sensor Telemetry', 'Embedded C++']
    },
    {
      id: 'expertise-standards',
      icon: 'shield',
      title: 'Professional Development & Engineering',
      titleId: 'Pengembangan Profesional & Rekayasa',
      description: 'ID-Networkers (IDN) Linux graduate applying Git/GitHub version control, CI/CD pipelines, and reproducible infrastructure-as-code.',
      descriptionId: 'Lulusan kursus Linux ID-Networkers (IDN) yang menerapkan kontrol versi Git/GitHub, pipeline CI/CD, dan praktik infrastructure-as-code.',
      tags: ['ID-Networkers Linux', 'Git / GitHub', 'CI / CD', 'Python CLI', 'Infrastructure-as-Code']
    }
  ]
};

export const seedSiteContent = {
  hero: {
    fullName: 'Muhammad Abdul Rasyid',
    locationLabel: 'Purbalingga, Central Java, Indonesia',
    locationLabelId: 'Purbalingga, Jawa Tengah, Indonesia',
    eyebrowEn: 'Purbalingga, Central Java \u2022 Systems & Infrastructure',
    eyebrowId: 'Purbalingga, Jawa Tengah \u2022 Sistem & Infrastruktur',
    titleLine1En: 'Building systems.',
    titleLine1Id: 'Membangun sistem.',
    titleLine2En: 'Making them work.',
    titleLine2Id: 'Memastikan berjalan.',
    rolesEn: ['Robotics Engineer', 'IoT Developer', 'System Administrator'],
    rolesId: ['Insinyur Robotika', 'Pengembang IoT', 'Administrator Sistem'],
    bioEn: 'Muhammad Abdul Rasyid builds embedded hardware and Linux server infrastructure using Proxmox VE, MikroTik RouterOS, ESP32 telemetry, and Bash automation.',
    bioId: 'Muhammad Abdul Rasyid membangun perangkat keras embedded dan infrastruktur server Linux dengan Proxmox VE, MikroTik RouterOS, telemetri ESP32, serta otomasi Bash.'
  },
  about: {
    headingEn: 'Building reliable systems from hardware to cloud',
    headingId: 'Membangun sistem andal dari perangkat keras ke cloud',
    subtitleEn: 'Connecting embedded hardware with resilient server infrastructure for continuous production operation.',
    subtitleId: 'Menghubungkan perangkat keras embedded dengan infrastruktur server yang tangguh untuk operasi produksi berkelanjutan.',
    portraitUrl: './profil.webp',
    paragraphsEn: [
      'I design and operate systems built for continuous production workloads.',
      'From microcontroller firmware (ESP32, Arduino) and mechanical design to distributed infrastructure (Proxmox, MikroTik, Docker), I handle the full stack. Most engineers specialize in either embedded or infrastructure. I do both, and that is where reliability lives: at the boundaries between layers.',
      'Right now I focus on infrastructure automation and systems resilience, covering cluster management, host monitoring, and automated recovery.',
      'I document every deployment and build for clean handoff so systems continue running reliably under local teams.'
    ],
    paragraphsId: [
      'Saya merancang dan mengoperasikan sistem untuk beban kerja produksi berkelanjutan.',
      'Mulai dari firmware mikrokontroler (ESP32, Arduino) dan desain mekanik hingga infrastruktur terdistribusi (Proxmox, MikroTik, Docker), saya menangani seluruh lapisannya. Kebanyakan engineer fokus pada embedded saja atau infrastruktur saja. Saya mengerjakan keduanya karena keandalan hidup di titik temu antar lapisan.',
      'Saat ini saya fokus pada otomasi infrastruktur dan ketahanan sistem, mencakup manajemen cluster, pemantauan host, serta pemulihan otomatis.',
      'Saya mendokumentasikan setiap deployment dan membangun sistem yang siap diserahterimakan agar tetap berjalan andal bersama tim lokal.'
    ],
    pillars: [
      {
        labelEn: '01. Virtualization',
        labelId: '01. Virtualisasi',
        titleEn: 'Proxmox VE & Linux',
        titleId: 'Proxmox VE & Linux',
        descEn: 'IaC Bash provisioning, LXC containerization, & server hardening.',
        descId: 'Provisioning IaC Bash, kontainerisasi LXC, & pengamanan server.'
      },
      {
        labelEn: '02. Networking',
        labelId: '02. Jaringan',
        titleEn: 'MikroTik & Routing',
        titleId: 'MikroTik & Routing',
        descEn: 'Multi-subnet VLAN, QoS traffic shaping, & Nginx reverse proxy.',
        descId: 'VLAN multi-subnet, traffic shaping QoS, & reverse proxy Nginx.'
      },
      {
        labelEn: '03. Hardware / IoT',
        labelId: '03. Perangkat Keras / IoT',
        titleEn: 'Embedded & Telemetry',
        titleId: 'Embedded & Telemetri',
        descEn: 'ESP32, MQTT protocols, sensor acquisition, & Proxmox dashboards.',
        descId: 'ESP32, protokol MQTT, akuisisi sensor, & dashboard Proxmox.'
      }
    ]
  },
  headers: {
    projectsHeadingEn: 'Featured engineering projects',
    projectsHeadingId: 'Proyek rekayasa pilihan',
    projectsSubtitleEn: 'Implementations across Proxmox clusters, MikroTik networks, Linux hosts, and CLI tools.',
    projectsSubtitleId: 'Implementasi pada cluster Proxmox, jaringan MikroTik, server Linux, dan utilitas CLI.',
    experienceHeadingEn: 'Professional experience',
    experienceHeadingId: 'Pengalaman profesional',
    experienceSubtitleEn: 'Four years across industrial automation systems and distributed Linux clusters.',
    experienceSubtitleId: 'Empat tahun menangani sistem otomasi industri dan cluster Linux terdistribusi.',
    expertiseHeadingEn: 'Technical expertise',
    expertiseHeadingId: 'Keahlian teknis',
    expertiseSubtitleEn: 'Practical engineering proficiencies in virtualization, routing, Linux administration, and embedded IoT.',
    expertiseSubtitleId: 'Kompetensi rekayasa praktis dalam virtualisasi, routing jaringan, administrasi Linux, dan IoT embedded.',
    certificatesHeadingMainEn: 'Systems & cloud training certificates',
    certificatesHeadingMainId: 'Sertifikat pelatihan sistem & cloud',
    certificatesHeadingMutedEn: 'across Linux, routing, AI, and Kubernetes.',
    certificatesHeadingMutedId: 'mencakup Linux, routing, AI, dan Kubernetes.',
    contactHeadingEn: 'Get in touch',
    contactHeadingId: 'Hubungi saya',
    contactSubtitleEn: 'Open for systems engineering work covering Proxmox clusters, MikroTik networks, Linux servers, and IoT automation.',
    contactSubtitleId: 'Terbuka untuk kolaborasi rekayasa sistem meliputi cluster Proxmox, jaringan MikroTik, server Linux, dan otomasi IoT.'
  },
  contact: {
    email: 'rasyidmuhammadabdul@gmail.com',
    phoneDisplay: '+62 89673049122',
    whatsappDigits: '6289673049122',
    whatsappMessageEn: 'Hello Muhammad Abdul Rasyid, I would like to discuss a systems and infrastructure project with you.',
    whatsappMessageId: 'Halo Muhammad Abdul Rasyid, saya ingin berdiskusi mengenai proyek sistem dan infrastruktur.',
    githubUrl: 'https://github.com/MASR170902',
    linkedinUrl: 'https://www.linkedin.com/in/muhammadabdulrasyid-dev/'
  }
};
