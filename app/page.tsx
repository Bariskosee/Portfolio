"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";
import MatrixName from "./components/MatrixName";
import { TechSphere } from "./components/TechSphere";
import WhoamiCard from "./components/WhoamiCard";
import ProjectCard, { type ProjectCardData } from "./components/ProjectCard";
import BorderGlow from "./components/BorderGlow";
import ScrollReveal from "./components/ScrollReveal";
import ScrollAtmosphere from "./components/ScrollAtmosphere";
import RevealHeading from "./components/RevealHeading";
import ExperienceCard, { type ExperienceCardData } from "./components/ExperienceCard";

const ParticleFloor = dynamic(() => import("./components/ParticleFloor"), {
  ssr: false,
});

type Language = "EN" | "TR";

const LANGUAGE_STORAGE_KEY = "baris-portfolio-language-v1";
const LANGUAGE_CHANGE_EVENT = "baris:language-change";
const easePremium = [0.22, 1, 0.36, 1] as const;

const projects: Record<Language, ProjectCardData[]> = {
  EN: [
    {
      title: "Safety Map",
      description:
        "An anonymous harassment-reporting map that routes each report to the right municipality and tracks the measure taken on a public scorecard.",
      contribution:
        "Built the backend, institution web panel and data layer: Supabase/PostGIS schema with per-institution permissions, the API, the density map and the scorecard, plus end-to-end tests.",
      outcome:
        "A working MVP built in 20 hours with a teammate: 40+ commits, 8+ pull requests and 50+ automated permission tests. Development is ongoing.",
      metricSource: "Repository history and project presentation",
      metricSourceUrl: "https://github.com/Bariskosee/TwoBytes",
      stack: ["Next.js", "Supabase", "PostGIS", "Expo"],
      link: "https://github.com/Bariskosee/TwoBytes",
      action: "View source",
      year: "2026",
      role: "Civic Tech · Full-stack",
      tag: "TWOBYTES",
      thumb: "map",
      featured: "NEW",
      presentationUrl: "/projects/guvenlik-haritasi/en.html",
    },
    {
      title: "MefapexChatBox",
      description:
        "A Turkish factory-support chatbot with an intent pipeline, semantic search, authenticated sessions and real-time messaging.",
      contribution:
        "Implemented TF-IDF and Logistic Regression intent classification and sentence-transformer semantic search behind FastAPI and WebSocket, with PostgreSQL, Redis and Docker.",
      outcome:
        "The repository reports a typical 80–85% intent-accuracy range and sub-50 ms inference; these are project-reported figures, not an independent benchmark.",
      metricSource: "Repository-reported model range and inference time",
      metricSourceUrl: "https://github.com/Bariskosee/MefapexChatBox#readme",
      stack: ["Python", "scikit-learn", "Sentence Transformers", "FastAPI", "WebSocket", "Redis"],
      link: "https://github.com/Bariskosee/MefapexChatBox",
      action: "View source",
      year: "2024",
      role: "Turkish NLP",
      tag: "INTENT PIPELINE",
      thumb: "chat",
    },
    {
      title: "ev-charging-simulation",
      description:
        "An event-driven EV charging network that coordinates charging points, drivers, monitoring, and registry flows.",
      contribution:
        "Built a 19-service autonomous topology with Kafka messaging, FastAPI services, health monitoring, and fault recovery.",
      outcome:
        "The Docker-based setup demonstrates concurrent charging, live telemetry, service registration, and recovery scenarios without manual interaction.",
      metricSource: "Repository documentation · 19-service autonomous topology",
      metricSourceUrl: "https://github.com/Bariskosee/ev-charging-simulation#readme",
      stack: ["Python", "FastAPI", "Kafka", "Docker", "Redis"],
      link: "https://github.com/Bariskosee/ev-charging-simulation",
      action: "View source",
      year: "2025",
      role: "Distributed Systems",
      tag: "19 SERVICES",
      thumb: "arch",
    },
    {
      title: "DataFelix",
      description:
        "A full-stack movie and TV catalog focused on secure accounts and clear content discovery.",
      contribution:
        "Implemented catalog browsing, search, detail pages, authentication, and favorites with Spring Boot and Thymeleaf.",
      outcome:
        "The application connects a responsive Bootstrap interface to JPA/Hibernate persistence and Spring Security flows.",
      metricSource: "Repository feature and architecture documentation",
      metricSourceUrl: "https://github.com/Bariskosee/DataFelix#readme",
      stack: ["Java 17", "Spring Boot", "Spring Security", "Thymeleaf"],
      link: "https://github.com/Bariskosee/DataFelix",
      action: "View source",
      year: "2024",
      role: "Full-stack",
      tag: "JAVA · SPRING",
      thumb: "film",
    },
  ],
  TR: [
    {
      title: "Güvenlik Haritası",
      description:
        "Kamusal alandaki tacizin kimlik vermeden bildirildiği, her bildirimi doğru belediyeye yönlendiren ve alınan önlemi herkese açık karneyle izleyen harita.",
      contribution:
        "Backend, kurum web paneli ve veri katmanını geliştirdim: kurum bazlı yetkilere sahip Supabase/PostGIS şeması, API, yoğunluk haritası, karne ve uçtan uca testler.",
      outcome:
        "Takım arkadaşımla 20 saatte çalışan bir MVP: 40+ commit, 8+ pull request ve 50+ otomatik yetki testi. Geliştirme sürüyor.",
      metricSource: "Depo geçmişi ve proje sunumu",
      metricSourceUrl: "https://github.com/Bariskosee/TwoBytes",
      stack: ["Next.js", "Supabase", "PostGIS", "Expo"],
      link: "https://github.com/Bariskosee/TwoBytes",
      action: "Kaynak kodu incele",
      year: "2026",
      role: "Sivil Teknoloji · Full-stack",
      tag: "TWOBYTES",
      thumb: "map",
      featured: "YENİ",
      presentationUrl: "/projects/guvenlik-haritasi/tr.html",
    },
    {
      title: "MefapexChatBox",
      description:
        "Niyet hattı, semantik arama, kimlik doğrulamalı oturumlar ve gerçek zamanlı mesajlaşma içeren Türkçe fabrika destek chatbot'u.",
      contribution:
        "TF-IDF ve Logistic Regression niyet sınıflandırmasını ve sentence-transformer semantik aramasını FastAPI, WebSocket, PostgreSQL, Redis ve Docker ile birleştirdim.",
      outcome:
        "Depo, tipik %80–85 niyet doğruluğu aralığı ve 50 ms altı çıkarım süresi raporluyor; bunlar bağımsız benchmark değil, proje beyanıdır.",
      metricSource: "Depoda raporlanan model aralığı ve çıkarım süresi",
      metricSourceUrl: "https://github.com/Bariskosee/MefapexChatBox#readme",
      stack: ["Python", "scikit-learn", "Sentence Transformers", "FastAPI", "WebSocket", "Redis"],
      link: "https://github.com/Bariskosee/MefapexChatBox",
      action: "Kaynak kodu incele",
      year: "2024",
      role: "Türkçe NLP",
      tag: "INTENT PIPELINE",
      thumb: "chat",
    },
    {
      title: "ev-charging-simulation",
      description:
        "Şarj noktalarını, sürücüleri, izleme ve kayıt akışlarını koordine eden olay güdümlü EV charging ağı.",
      contribution:
        "Kafka mesajlaşması, FastAPI servisleri, sağlık izleme ve hata kurtarma içeren 19 servisli otonom topoloji geliştirdim.",
      outcome:
        "Docker tabanlı kurulum; eşzamanlı şarjı, canlı telemetriyi, servis kaydını ve kurtarma senaryolarını manuel müdahale olmadan gösteriyor.",
      metricSource: "Depo dokümantasyonu · 19 servisli otonom topoloji",
      metricSourceUrl: "https://github.com/Bariskosee/ev-charging-simulation#readme",
      stack: ["Python", "FastAPI", "Kafka", "Docker", "Redis"],
      link: "https://github.com/Bariskosee/ev-charging-simulation",
      action: "Kaynak kodu incele",
      year: "2025",
      role: "Dağıtık Sistemler",
      tag: "19 SERVICES",
      thumb: "arch",
    },
    {
      title: "DataFelix",
      description:
        "Güvenli hesap akışları ve anlaşılır içerik keşfine odaklanan full-stack film ve dizi kataloğu.",
      contribution:
        "Spring Boot ve Thymeleaf ile katalog, arama, detay sayfaları, kimlik doğrulama ve favori akışlarını geliştirdim.",
      outcome:
        "Uygulama, responsive Bootstrap arayüzünü JPA/Hibernate kalıcılığı ve Spring Security akışlarıyla birleştiriyor.",
      metricSource: "Depodaki özellik ve mimari dokümantasyonu",
      metricSourceUrl: "https://github.com/Bariskosee/DataFelix#readme",
      stack: ["Java 17", "Spring Boot", "Spring Security", "Thymeleaf"],
      link: "https://github.com/Bariskosee/DataFelix",
      action: "Kaynak kodu incele",
      year: "2024",
      role: "Full-stack",
      tag: "JAVA · SPRING",
      thumb: "film",
    },
  ],
};

const experiences: Record<Language, ExperienceCardData[]> = {
  EN: [
    {
      role: "Bachelor's Thesis · Multi-Agent AI",
      organization: "Istanbul Aydın University",
      organizationType: "Research",
      period: "Sep 2026 – Present",
      duration: "Ongoing",
      location: "Istanbul · in collaboration with the University of Trieste",
      summary:
        "Adversarial and Cooperative Multi-Agent AI for Wildfire Response: A Satellite-Informed Simulation Framework.",
      highlights: [
        "Supervised by Dr. Tülay Özden; research collaboration with Giovanni Bacaro (University of Trieste, Biodiversity Lab).",
        "Investigating satellite-informed wildfire simulation for cooperative and adversarial agents.",
        "Planning repeated trials and ablation studies to quantify multi-agent performance.",
      ],
      technologies: ["Multi-Agent Systems", "Simulation", "Satellite Data", "Python"],
      year: "2026",
    },
    {
      role: "AI Professional Development Programme Intern",
      organization: "TNC Group · Software Persona",
      organizationType: "Internship",
      period: "Oct 2026 – Present",
      duration: "Ongoing",
      summary: "Developing and evaluating supervised machine-learning pipelines.",
      highlights: [
        "Exploratory data analysis and feature engineering.",
        "Model selection and evaluation with cross-validation.",
      ],
      technologies: ["Python", "scikit-learn", "EDA", "Cross-validation"],
      year: "2026",
    },
    {
      role: "Backend & AI Intern",
      organization: "Istanbul University – AUZEF",
      organizationType: "Internship",
      period: "Jul 2026 – Sep 2026",
      duration: "3 mos",
      location: "Istanbul",
      summary:
        "Contributed to a retrieval-augmented generation (RAG) chatbot and FAQ extraction.",
      highlights: [
        "Planned retrieval evaluation with precision@k and recall@k.",
      ],
      technologies: ["RAG", "LLMs", "Information Retrieval", "Python"],
      year: "2026",
    },
    {
      role: "iOS & Backend Developer Intern",
      organization: "Bluesense AI",
      organizationType: "Internship",
      period: "Jul 2026 – Sep 2026",
      duration: "3 mos",
      location: "Maslak, Istanbul",
      workMode: "Hybrid",
      summary:
        "Developed iOS features using Swift and SwiftUI for the Smart Beauty application.",
      highlights: [
        "Integrated backend-driven product, pricing, bestseller, and stock information.",
        "Contributed to the ASP.NET Core/EF Core backend, testing, debugging, and deployment workflows.",
        "Collaborated through GitHub pull requests and supported App Store releases.",
      ],
      technologies: ["Swift", "SwiftUI", "ASP.NET Core", "EF Core"],
      year: "2026",
    },
    {
      role: "AI and Technology Academy Trainee",
      organization: "Google AI and Technology Academy",
      organizationType: "Technical training",
      period: "Jan 2025 – Jul 2025",
      duration: "7 mos",
      location: "Türkiye",
      workMode: "Remote",
      summary: "Completed training on LLMs, generative AI and agent workflows.",
      highlights: ["Delivered a demo project reporting 90%+ intent accuracy."],
      technologies: ["LLMs", "Generative AI", "AI Agents"],
      year: "2025",
    },
    {
      role: "Software Intern",
      organization: "Mefapex Technology",
      organizationType: "Internship",
      period: "Jul 2024 – Aug 2024",
      duration: "2 mos",
      summary: "Supported ERP integration across 5+ modules for 3+ manufacturing clients.",
      highlights: [],
      technologies: ["ERP Integration", "Manufacturing Software"],
      year: "2024",
    },
  ],
  TR: [
    {
      role: "Lisans Tezi · Çok Ajanlı Yapay Zekâ",
      organization: "İstanbul Aydın Üniversitesi",
      organizationType: "Araştırma",
      period: "Eyl 2026 – Devam ediyor",
      duration: "Devam ediyor",
      location: "İstanbul · Trieste Üniversitesi iş birliğiyle",
      summary:
        "Orman Yangınına Müdahalede Çekişmeli ve İş Birlikçi Çok Ajanlı Yapay Zekâ: Uydu Verisiyle Beslenen Bir Simülasyon Çerçevesi.",
      highlights: [
        "Danışman: Dr. Tülay Özden; araştırma iş birliği: Giovanni Bacaro (Trieste Üniversitesi, Biyoçeşitlilik Laboratuvarı).",
        "İş birlikçi ve çekişmeli ajanlar için uydu verisiyle beslenen yangın simülasyonunu inceliyorum.",
        "Çok ajanlı performansı ölçmek için tekrarlı denemeler ve ablasyon çalışmaları planlıyorum.",
      ],
      technologies: ["Çok Ajanlı Sistemler", "Simülasyon", "Uydu Verisi", "Python"],
      year: "2026",
    },
    {
      role: "Yapay Zekâ Mesleki Gelişim Programı Stajyeri",
      organization: "TNC Group · Software Persona",
      organizationType: "Staj",
      period: "Eki 2026 – Devam ediyor",
      duration: "Devam ediyor",
      summary: "Denetimli makine öğrenmesi hatları geliştiriyor ve değerlendiriyorum.",
      highlights: [
        "Keşifsel veri analizi (EDA) ve öznitelik mühendisliği.",
        "Çapraz doğrulama ile model seçimi ve değerlendirme.",
      ],
      technologies: ["Python", "scikit-learn", "EDA", "Çapraz doğrulama"],
      year: "2026",
    },
    {
      role: "Backend & Yapay Zekâ Stajyeri",
      organization: "İstanbul Üniversitesi – AUZEF",
      organizationType: "Staj",
      period: "Tem 2026 – Eyl 2026",
      duration: "3 ay",
      location: "İstanbul",
      summary:
        "Retrieval-augmented generation (RAG) tabanlı bir chatbot'a ve SSS çıkarımına katkıda bulundum.",
      highlights: [
        "Erişim kalitesi için precision@k ve recall@k ile değerlendirme planladım.",
      ],
      technologies: ["RAG", "LLM", "Bilgi Erişimi", "Python"],
      year: "2026",
    },
    {
      role: "iOS & Backend Geliştirici Stajyeri",
      organization: "Bluesense AI",
      organizationType: "Staj",
      period: "Tem 2026 – Eyl 2026",
      duration: "3 ay",
      location: "Maslak, İstanbul",
      workMode: "Hibrit",
      summary:
        "Smart Beauty uygulaması için Swift ve SwiftUI kullanarak iOS özellikleri geliştirdim.",
      highlights: [
        "Backend üzerinden beslenen ürün, fiyat, çok satanlar ve stok bilgilerini entegre ettim.",
        "ASP.NET Core/EF Core backend, test, hata ayıklama ve dağıtım süreçlerine katkıda bulundum.",
        "GitHub pull request'leri üzerinden iş birliği yaptım ve App Store sürümlerini destekledim.",
      ],
      technologies: ["Swift", "SwiftUI", "ASP.NET Core", "EF Core"],
      year: "2026",
    },
    {
      role: "Yapay Zeka ve Teknoloji Akademisi Katılımcısı",
      organization: "Google Yapay Zeka ve Teknoloji Akademisi",
      organizationType: "Teknik eğitim",
      period: "Oca 2025 – Tem 2025",
      duration: "7 ay",
      location: "Türkiye",
      workMode: "Uzaktan",
      summary: "LLM, üretken yapay zekâ ve ajan iş akışları eğitimlerini tamamladım.",
      highlights: ["%90+ niyet doğruluğu raporlayan bir demo proje sundum."],
      technologies: ["LLM", "Üretken Yapay Zekâ", "Yapay Zekâ Ajanları"],
      year: "2025",
    },
    {
      role: "Yazılım Stajyeri",
      organization: "Mefapex Technology",
      organizationType: "Staj",
      period: "Tem 2024 – Ağu 2024",
      duration: "2 ay",
      summary: "3+ üretim müşterisi için 5+ modülde ERP entegrasyonunu destekledim.",
      highlights: [],
      technologies: ["ERP Entegrasyonu", "Üretim Yazılımı"],
      year: "2024",
    },
  ],
};

const copy = {
  EN: {
    languageLabel: "Language selection",
    navigationLabel: "Primary navigation",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
    navWork: "Work",
    navExperience: "Experience",
    navAbout: "About",
    navSkills: "Skills",
    navContact: "Contact",
    skipToContent: "Skip to main content",
    eyebrow: "Final-year Software Engineering Student · Istanbul",
    focus: "Applied AI · NLP · Multi-Agent Systems",
    intro:
      "I work on applied AI — natural language processing, retrieval-augmented generation and multi-agent systems — and on the scalable software that puts these models to use.",
    ctaProjects: "Explore selected work",
    ctaGitHub: "GitHub",
    ctaLinkedIn: "LinkedIn",
    ctaEmail: "Email",
    newTab: "opens in a new tab",
    projectsEyebrow: "01 — SELECTED WORK",
    projectsTitle: "Projects",
    projectsSubtitle:
      "Four projects presented through the problem solved, my contribution, and the evidence available in each repository.",
    viewAll: "View every repository on GitHub",
    experienceEyebrow: "02 — EXPERIENCE",
    experienceTitle: "Experience",
    experienceSubtitle:
      "Research, internships and training across applied AI, NLP and production software.",
    aboutEyebrow: "03 — PROFILE",
    aboutTitle: "About & journey",
    aboutBody:
      "I'm drawn to research-driven intelligent systems: models that understand language, agents that cooperate under uncertainty, and the evaluation that shows whether they really work. I'm applying to master's programmes in Artificial Intelligence to go deeper into that work.",
    journeyTitle: "Education & international experience",
    journey: [
      {
        label: "Istanbul Aydın University",
        meta: "B.Sc. Software Engineering · 2022 – Jun 2027 (expected)",
        body: "100% English, MÜDEK-accredited programme. CGPA 3.53/4.00, top 20% of the department. Coursework includes Advanced Topics in AI, Linear Algebra, Probability & Statistics, Algorithms and Numerical Methods.",
      },
      {
        label: "Universidad de Alicante",
        meta: "Erasmus+ exchange · Computer Science · 2024 – 2025",
        body: "Ranked 1st in the university-wide Erasmus+ selection exam and awarded the Santander Open Academy International Mobility Scholarship as one of 19 recipients.",
      },
      {
        label: "Certificates",
        meta: "AI & NLP · 2026",
        body: "MIT Open Learning – Universal AI (completed) and Microsoft Applied Skills – Azure AI Language / NLP.",
      },
      {
        label: "Beyond code",
        meta: "Entrepreneurship & community",
        body: "Founder of Larwen, an e-commerce venture where I analyse sales data with Power BI. International Student Mentor since 2024, and two summers in the US through Work & Travel.",
      },
    ],
    technologiesEyebrow: "04 — CAPABILITIES",
    technologiesTitle: "Technologies",
    technologiesSubtitle:
      "Grouped by where I use them, with the animated canvas kept as a secondary visual layer.",
    contactEyebrow: "05 — CONTACT",
    contactTitle: "Let’s talk research.",
    contactBody:
      "For research collaborations, graduate programme enquiries, my CV or a deeper project walkthrough, reach me by email or LinkedIn.",
    contactEmail: "Send an email",
    contactLinkedIn: "Open LinkedIn",
    footer: "© 2026 Barış Köse · Made with care in Istanbul",
  },
  TR: {
    languageLabel: "Dil seçimi",
    navigationLabel: "Ana navigasyon",
    openMenu: "Navigasyon menüsünü aç",
    closeMenu: "Navigasyon menüsünü kapat",
    navWork: "Projeler",
    navExperience: "Deneyim",
    navAbout: "Hakkımda",
    navSkills: "Yetkinlikler",
    navContact: "İletişim",
    skipToContent: "Ana içeriğe geç",
    eyebrow: "Yazılım Mühendisliği Son Sınıf Öğrencisi · İstanbul",
    focus: "Uygulamalı Yapay Zekâ · NLP · Çok Ajanlı Sistemler",
    intro:
      "Uygulamalı yapay zekâ üzerine çalışıyorum: doğal dil işleme, retrieval-augmented generation ve çok ajanlı sistemler; ayrıca bu modelleri işe koşan ölçeklenebilir yazılımlar.",
    ctaProjects: "Seçilmiş projeleri incele",
    ctaGitHub: "GitHub",
    ctaLinkedIn: "LinkedIn",
    ctaEmail: "E-posta",
    newTab: "yeni sekmede açılır",
    projectsEyebrow: "01 — SEÇİLMİŞ ÇALIŞMALAR",
    projectsTitle: "Projeler",
    projectsSubtitle:
      "Dört projeyi çözülen problem, kişisel katkım ve her depoda bulunan doğrulanabilir kanıtlarla sunuyorum.",
    viewAll: "GitHub'daki tüm depoları gör",
    experienceEyebrow: "02 — DENEYİM",
    experienceTitle: "Deneyimlerim",
    experienceSubtitle:
      "Uygulamalı yapay zekâ, NLP ve üretim yazılımı alanlarında araştırma, staj ve eğitim deneyimlerim.",
    aboutEyebrow: "03 — PROFİL",
    aboutTitle: "Hakkımda ve yolculuğum",
    aboutBody:
      "Araştırma odaklı akıllı sistemler ilgimi çekiyor: dili anlayan modeller, belirsizlik altında iş birliği yapan ajanlar ve gerçekten işe yarayıp yaramadıklarını gösteren değerlendirme. Bu alanda derinleşmek için Yapay Zekâ yüksek lisans programlarına başvuruyorum.",
    journeyTitle: "Eğitim ve uluslararası deneyim",
    journey: [
      {
        label: "İstanbul Aydın Üniversitesi",
        meta: "Yazılım Mühendisliği Lisans · 2022 – Haz 2027 (beklenen)",
        body: "%100 İngilizce, MÜDEK akrediteli program. GNO 3,53/4,00, bölümün ilk %20'si. Dersler arasında Yapay Zekâda İleri Konular, Lineer Cebir, Olasılık ve İstatistik, Algoritmalar ve Sayısal Yöntemler var.",
      },
      {
        label: "Universidad de Alicante",
        meta: "Erasmus+ değişimi · Bilgisayar Bilimleri · 2024 – 2025",
        body: "Üniversite genelindeki Erasmus+ seçme sınavında 1. oldum ve 19 kişiden biri olarak Santander Open Academy Uluslararası Hareketlilik Bursu'nu aldım.",
      },
      {
        label: "Sertifikalar",
        meta: "Yapay Zekâ & NLP · 2026",
        body: "MIT Open Learning – Universal AI (tamamlandı) ve Microsoft Applied Skills – Azure AI Language / NLP.",
      },
      {
        label: "Kodun ötesinde",
        meta: "Girişimcilik ve topluluk",
        body: "Satış verilerini Power BI ile analiz ettiğim e-ticaret girişimi Larwen'in kurucusuyum. 2024'ten beri Uluslararası Öğrenci Mentoruyum; Work & Travel ile ABD'de iki yaz geçirdim.",
      },
    ],
    technologiesEyebrow: "04 — YETKİNLİKLER",
    technologiesTitle: "Teknolojiler",
    technologiesSubtitle:
      "Kullandığım alana göre gruplandı; hareketli canvas ikincil bir görsel katman olarak tutuldu.",
    contactEyebrow: "05 — İLETİŞİM",
    contactTitle: "Araştırma üzerine konuşalım.",
    contactBody:
      "Araştırma iş birlikleri, lisansüstü program soruları, CV'm veya detaylı bir proje anlatımı için e-posta ya da LinkedIn üzerinden ulaşabilirsiniz.",
    contactEmail: "E-posta gönder",
    contactLinkedIn: "LinkedIn'i aç",
    footer: "© 2026 Barış Köse · İstanbul'da özenle geliştirildi",
  },
} as const;

function isLanguage(value: string | null): value is Lowercase<Language> {
  return value === "en" || value === "tr";
}

function getLanguageSnapshot(): Language {
  const urlLanguage = new URLSearchParams(window.location.search).get("lang");
  if (isLanguage(urlLanguage)) {
    return urlLanguage.toUpperCase() as Language;
  }

  try {
    const storedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (storedLanguage === "EN" || storedLanguage === "TR") {
      return storedLanguage;
    }
  } catch {
    // Fall back to the browser language when storage is unavailable.
  }

  return window.navigator.language.toLowerCase().startsWith("tr") ? "TR" : "EN";
}

function getServerLanguageSnapshot(): Language {
  return "TR";
}

function subscribeToLanguage(onStoreChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === LANGUAGE_STORAGE_KEY) {
      onStoreChange();
    }
  };

  window.addEventListener("storage", onStorage);
  window.addEventListener("popstate", onStoreChange);
  window.addEventListener(LANGUAGE_CHANGE_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("popstate", onStoreChange);
    window.removeEventListener(LANGUAGE_CHANGE_EVENT, onStoreChange);
  };
}

const WIDE_QUERY = "(min-width: 768px)";

function subscribeToWide(onStoreChange: () => void) {
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener("change", onStoreChange);
  return () => query.removeEventListener("change", onStoreChange);
}

function getWideSnapshot() {
  return window.matchMedia(WIDE_QUERY).matches;
}

export default function Home() {
  const language = useSyncExternalStore<Language>(
    subscribeToLanguage,
    getLanguageSnapshot,
    getServerLanguageSnapshot,
  );
  const [scrolled, setScrolled] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const setHeroRef = useCallback((node: HTMLElement | null) => {
    heroRef.current = node;
  }, []);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = !!useReducedMotion();
  const isWide = useSyncExternalStore(subscribeToWide, getWideSnapshot, () => false);
  const experienceListRef = useRef<HTMLOListElement>(null);
  const setExperienceListRef = useCallback((node: HTMLOListElement | null) => {
    experienceListRef.current = node;
  }, []);
  const { scrollYProgress: experienceProgress } = useScroll({
    target: experienceListRef,
    offset: ["start start", "end end"],
  });
  const stackExperience = isWide && !reduceMotion;
  const t = copy[language];

  useLayoutEffect(() => {
    if (language !== getLanguageSnapshot()) return;
    document.documentElement.lang = language === "TR" ? "tr" : "en";
    delete document.documentElement.dataset.languagePending;
  }, [language]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileNavOpen]);

  const selectLanguage = (nextLanguage: Language) => {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
    } catch {
      // Language still changes for the current session when storage is unavailable.
    }

    const url = new URL(window.location.href);
    url.searchParams.set("lang", nextLanguage.toLowerCase());
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
  };

  // The hero's own scroll range: from resting at the top to fully scrolled past.
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  // Tuned over the hero's visible travel, the first viewport of scrolling. The
  // fade carries on past that point, which never shows because the hero has
  // already left the screen; the lift and scale clamp at their end values.
  const heroOpacity = useTransform(heroProgress, [0, 1], [1, 0.55]);
  const heroScale = useTransform(heroProgress, [0, 1], [1, 0.93]);
  const heroLift = useTransform(heroProgress, [0, 1], [0, -70]);

  const heroVariants: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 18 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.72, ease: easePremium },
    },
  };

  const microHover = reduceMotion ? undefined : { y: -1 };
  const microTap = reduceMotion ? undefined : { scale: 0.98 };

  const navigation = [
    { href: "#projects", label: t.navWork },
    { href: "#experience", label: t.navExperience },
    { href: "#about", label: t.navAbout },
    { href: "#skills", label: t.navSkills },
    { href: "#contact", label: t.navContact },
  ];

  return (
    <>
      <a
        href="#main-content"
        className="focus-ring fixed left-4 top-3 z-[100] -translate-y-20 rounded-full bg-accent px-4 py-2 font-sans text-sm font-semibold text-bg-primary transition-transform focus:translate-y-0"
      >
        {t.skipToContent}
      </a>

      <ScrollAtmosphere />

      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-0"
        style={{ top: "-80px" }}
        aria-hidden="true"
      >
        <ParticleFloor />
      </div>

      <div className="relative z-10">
        <WhoamiCard language={language} />

        <header
          className={`fixed inset-x-0 top-0 z-40 flex items-center justify-end px-4 py-4 transition-all duration-300 sm:px-6 md:px-8 ${
            scrolled
              ? "border-b border-border-soft bg-bg-primary/[0.88] shadow-soft backdrop-blur-xl"
              : "bg-gradient-to-b from-bg-primary/80 to-transparent"
          }`}
        >
          <div className="flex items-center gap-4 lg:gap-7">
            <nav
              aria-label={t.navigationLabel}
              className="hidden items-center gap-5 lg:flex"
            >
              {navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="focus-ring rounded-sm font-sans text-xs font-semibold tracking-wide text-text-secondary transition-colors hover:text-accent"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileNavOpen((open) => !open)}
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-nav-panel"
              aria-label={mobileNavOpen ? t.closeMenu : t.openMenu}
              className="focus-ring flex h-11 w-11 items-center justify-center rounded-full border border-border-soft bg-surface-raised text-text-secondary shadow-card transition-colors hover:text-accent lg:hidden"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                {mobileNavOpen ? (
                  <path
                    d="M4.5 4.5l9 9M13.5 4.5l-9 9"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d="M3 5.5h12M3 9h12M3 12.5h12"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                )}
              </svg>
            </button>

            <div
              role="group"
              aria-label={t.languageLabel}
              className="inline-flex items-center rounded-full border border-border-soft bg-surface-raised p-1 shadow-card"
            >
              {(["EN", "TR"] as const).map((option) => (
                <motion.button
                  key={option}
                  type="button"
                  onClick={() => selectLanguage(option)}
                  aria-pressed={language === option}
                  whileHover={microHover}
                  whileTap={microTap}
                  className={`focus-ring inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 py-1.5 font-sans text-xs font-semibold tracking-[0.16em] transition-colors ${
                    language === option
                      ? "bg-accent text-bg-surface"
                      : "text-text-secondary hover:text-accent"
                  }`}
                >
                  {option}
                </motion.button>
              ))}
            </div>
          </div>

          <AnimatePresence>
            {mobileNavOpen && (
              <>
                <motion.div
                  key="mobile-nav-overlay"
                  className="fixed inset-0 lg:hidden"
                  aria-hidden="true"
                  onClick={() => setMobileNavOpen(false)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.18 }}
                />
                <motion.nav
                  key="mobile-nav-panel"
                  id="mobile-nav-panel"
                  aria-label={t.navigationLabel}
                  initial={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
                  transition={{ duration: reduceMotion ? 0 : 0.18, ease: easePremium }}
                  className="absolute right-4 top-full mt-2 flex w-56 flex-col gap-1 rounded-2xl border border-border-soft bg-surface-raised p-2 shadow-soft sm:right-6 md:right-8 lg:hidden"
                >
                  {navigation.map((item) => (
                    <a
                      key={`mobile-menu-${item.href}`}
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      className="focus-ring flex min-h-11 items-center rounded-lg px-3 font-sans text-sm font-semibold text-text-secondary transition-colors hover:bg-accent-soft hover:text-accent"
                    >
                      {item.label}
                    </a>
                  ))}
                </motion.nav>
              </>
            )}
          </AnimatePresence>
        </header>

        <main id="main-content">
          <section
            ref={setHeroRef}
            id="home"
            className="relative flex items-start px-5 pb-16 pt-28 sm:px-6 md:px-8 md:pb-20 md:pt-32 lg:min-h-[100svh] lg:items-center"
          >
            {/* Two layers on purpose: a scroll-linked style and a variant cannot
                share a property, or the variant's initial value is never
                overwritten. Outer carries the departure, inner the arrival. */}
            <motion.div
              className="mx-auto w-full max-w-4xl"
              style={
                reduceMotion
                  ? undefined
                  : { opacity: heroOpacity, scale: heroScale, y: heroLift }
              }
            >
            <motion.div
              className="flex w-full flex-col items-center text-center"
              variants={heroVariants}
              initial="hidden"
              animate="show"
            >
              <p className="mb-4 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-text-muted sm:tracking-[0.22em]">
                {t.eyebrow}
              </p>

              <h1
                aria-label="Barış Köse"
                className="font-serif text-[3.15rem] font-normal leading-[0.92] tracking-tight text-text-primary sm:text-[4rem] md:text-[5.2rem] lg:text-[6.4rem]"
              >
                <span className="block">
                  <MatrixName
                    text="Barış"
                    durationMs={1100}
                    reducedMotion={reduceMotion}
                    once
                  />
                </span>
                <span className="block italic text-accent">
                  <MatrixName
                    text="Köse"
                    durationMs={900}
                    startDelayMs={1200}
                    reducedMotion={reduceMotion}
                    once
                  />
                </span>
              </h1>

              <p className="mt-5 rounded-full border border-border-soft bg-surface-raised px-4 py-2 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-accent shadow-soft sm:text-xs">
                {t.focus}
              </p>

              <p className="mt-5 max-w-2xl font-sans text-base leading-relaxed text-text-secondary md:text-lg">
                {t.intro}
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <motion.a
                  href="#projects"
                  whileHover={microHover}
                  whileTap={microTap}
                  className="focus-ring rounded-full border border-accent bg-accent px-5 py-3 font-sans text-sm font-semibold text-bg-primary transition-colors hover:bg-accent-hover"
                >
                  {t.ctaProjects}
                </motion.a>
                <motion.a
                  href="https://github.com/Bariskosee"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t.ctaGitHub} (${t.newTab})`}
                  whileHover={microHover}
                  whileTap={microTap}
                  className="focus-ring rounded-full border border-border-strong bg-surface-raised px-4 py-3 font-sans text-sm font-semibold text-text-secondary transition-colors hover:border-accent hover:bg-accent hover:text-bg-surface"
                >
                  {t.ctaGitHub}
                </motion.a>
                <motion.a
                  href="https://linkedin.com/in/barisskose/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t.ctaLinkedIn} (${t.newTab})`}
                  whileHover={microHover}
                  whileTap={microTap}
                  className="focus-ring rounded-full border border-border-strong bg-surface-raised px-4 py-3 font-sans text-sm font-semibold text-text-secondary transition-colors hover:border-accent hover:bg-accent hover:text-bg-surface"
                >
                  {t.ctaLinkedIn}
                </motion.a>
                <motion.a
                  href="mailto:kosebaris279@gmail.com"
                  whileHover={microHover}
                  whileTap={microTap}
                  className="focus-ring rounded-full border border-border-strong bg-surface-raised px-4 py-3 font-sans text-sm font-semibold text-text-secondary transition-colors hover:border-accent hover:bg-accent hover:text-bg-surface"
                >
                  {t.ctaEmail}
                </motion.a>
              </div>
            </motion.div>
            </motion.div>
          </section>

          <section
            id="projects"
            className="relative scroll-mt-24 px-5 py-20 sm:px-6 md:px-8 md:py-28"
          >
            <div className="mx-auto w-full max-w-6xl">
              <ScrollReveal className="flex flex-col gap-3" distance={34}>
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-text-muted">
                  {t.projectsEyebrow}
                </p>
                <RevealHeading
                  text={t.projectsTitle}
                  className="font-serif text-[clamp(2.4rem,5vw,3.8rem)] font-medium italic leading-tight text-text-primary"
                />
                <p className="max-w-2xl font-sans text-sm leading-relaxed text-text-secondary md:text-base">
                  {t.projectsSubtitle}
                </p>
              </ScrollReveal>

              <div
                key={`project-grid-${language}`}
                className="mt-12 grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8"
              >
                {projects[language].map((project, index) => (
                  <ProjectCard
                    key={project.title}
                    project={project}
                    index={index}
                    reducedMotion={reduceMotion}
                    language={language}
                  />
                ))}
              </div>

              <div className="mt-10 flex justify-center">
                <a
                  href="https://github.com/Bariskosee?tab=repositories"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t.viewAll} (${t.newTab})`}
                  className="focus-ring rounded-full border border-border-strong bg-surface-raised px-5 py-3 font-sans text-sm font-semibold text-accent shadow-soft transition-colors hover:border-accent hover:bg-accent hover:text-bg-primary"
                >
                  {t.viewAll} ↗
                </a>
              </div>
            </div>
          </section>

          <section
            id="experience"
            aria-labelledby="experience-title"
            className="relative scroll-mt-24 px-5 py-20 sm:px-6 md:px-8 md:py-28"
          >
            <div className="mx-auto w-full max-w-6xl">
              <ScrollReveal className="flex flex-col gap-3" distance={34}>
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-text-muted">
                  {t.experienceEyebrow}
                </p>
                <RevealHeading
                  id="experience-title"
                  text={t.experienceTitle}
                  className="font-serif text-[clamp(2.4rem,5vw,3.8rem)] font-medium italic leading-tight text-text-primary"
                />
                <p className="max-w-2xl font-sans text-sm leading-relaxed text-text-secondary md:text-base">
                  {t.experienceSubtitle}
                </p>
              </ScrollReveal>

              <ol
                ref={setExperienceListRef}
                key={`experience-list-${language}`}
                className={`mt-12 space-y-6 ${stackExperience ? "md:space-y-[18vh] md:pb-[6vh]" : ""}`}
              >
                {experiences[language].map((experience, index) => (
                  <ExperienceCard
                    key={`${experience.organization}-${experience.role}`}
                    experience={experience}
                    index={index}
                    reducedMotion={reduceMotion}
                    stack={
                      stackExperience
                        ? { progress: experienceProgress, total: experiences[language].length }
                        : undefined
                    }
                  />
                ))}
              </ol>
            </div>
          </section>

          <section
            id="about"
            className="section-veil relative scroll-mt-24 px-5 py-20 sm:px-6 md:px-8 md:py-28"
          >
            <div className="mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-16">
              <ScrollReveal distance={34} className="lg:sticky lg:top-32">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-text-muted">
                  {t.aboutEyebrow}
                </p>
                <RevealHeading
                  text={t.aboutTitle}
                  className="mt-3 font-serif text-[clamp(2.4rem,5vw,3.8rem)] font-medium italic leading-tight text-text-primary"
                />
                <p className="mt-6 max-w-xl font-serif text-lg leading-relaxed text-text-secondary md:text-xl">
                  {t.aboutBody}
                </p>
              </ScrollReveal>

              <div>
                <ScrollReveal>
                  <h3 className="font-sans text-sm font-semibold uppercase tracking-[0.14em] text-accent">
                    {t.journeyTitle}
                  </h3>
                </ScrollReveal>
                <ol className="mt-5 space-y-4">
                  {t.journey.map((item, index) => (
                    <ScrollReveal as="li" key={item.label} delay={0.06 + index * 0.09}>
                      <BorderGlow
                        borderRadius={18}
                        glowRadius={22}
                        innerClassName="grid grid-cols-[2rem_1fr] gap-3 p-4 sm:grid-cols-[2.5rem_1fr] sm:p-5"
                      >
                        <span className="font-serif text-lg italic text-text-muted" aria-hidden="true">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <p className="font-serif text-xl font-medium text-text-primary">
                            {item.label}
                          </p>
                          <p className="mt-1 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-text-muted">
                            {item.meta}
                          </p>
                          <p className="mt-3 font-sans text-sm leading-relaxed text-text-secondary">
                            {item.body}
                          </p>
                        </div>
                      </BorderGlow>
                    </ScrollReveal>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          <section
            id="skills"
            className="relative scroll-mt-24 px-5 py-20 sm:px-6 md:px-8 md:py-28"
          >
            <div className="mx-auto w-full max-w-5xl">
              <ScrollReveal className="text-center" distance={34}>
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-text-muted">
                  {t.technologiesEyebrow}
                </p>
                <RevealHeading
                  text={t.technologiesTitle}
                  className="mt-3 font-serif text-[clamp(2.4rem,5vw,3.8rem)] font-medium italic leading-tight text-text-primary"
                />
                <p className="mx-auto mt-4 max-w-2xl font-sans text-sm leading-relaxed text-text-secondary md:text-base">
                  {t.technologiesSubtitle}
                </p>
              </ScrollReveal>

              <ScrollReveal className="mt-8 w-full" delay={0.08} from={0.97}>
                <TechSphere language={language} />
              </ScrollReveal>
            </div>
          </section>

          <section
            id="contact"
            className="relative scroll-mt-24 px-5 pb-10 pt-16 sm:px-6 md:px-8 md:pb-14"
          >
            <ScrollReveal className="mx-auto max-w-6xl" distance={40} from={0.975}>
              <BorderGlow
                surface="dark"
                backgroundColor="var(--accent)"
                borderRadius={32}
                edgeSensitivity={28}
                glowColor="214 48% 86%"
                glowIntensity={0.85}
                glowRadius={36}
                coneSpread={26}
                fillOpacity={0.45}
                colors={["#dfe8f8", "#bccfec", "#f1e7d6"]}
                innerClassName="px-6 py-12 text-center sm:px-10 md:py-16"
              >
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-bg-primary/[0.78]">
                  {t.contactEyebrow}
                </p>
                <h2 className="mx-auto mt-4 max-w-3xl font-serif text-[clamp(2.3rem,5vw,4.2rem)] font-medium italic leading-tight text-bg-primary">
                  {t.contactTitle}
                </h2>
                <p className="mx-auto mt-5 max-w-2xl font-sans text-sm leading-relaxed text-bg-primary/[0.82] md:text-base">
                  {t.contactBody}
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <a
                    href="mailto:kosebaris279@gmail.com"
                    className="focus-ring rounded-full border border-bg-primary bg-bg-primary px-5 py-3 font-sans text-sm font-semibold text-accent transition-colors hover:bg-transparent hover:text-bg-primary"
                  >
                    {t.contactEmail}
                  </a>
                  <a
                    href="https://linkedin.com/in/barisskose/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t.contactLinkedIn} (${t.newTab})`}
                    className="focus-ring rounded-full border border-bg-primary/[0.45] px-5 py-3 font-sans text-sm font-semibold text-bg-primary transition-colors hover:border-bg-primary hover:bg-bg-primary hover:text-accent"
                  >
                    {t.contactLinkedIn} ↗
                  </a>
                </div>
              </BorderGlow>
            </ScrollReveal>
          </section>

          <footer className="bg-bg-primary px-5 pb-10 pt-6 text-center md:px-8">
            <p className="font-sans text-sm tracking-wide text-text-muted">
              {t.footer}
            </p>
          </footer>
        </main>
      </div>
    </>
  );
}
