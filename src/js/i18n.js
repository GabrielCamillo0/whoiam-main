/**
 * i18n - Bilingual support (PT-BR / EN)
 */
(function () {
  "use strict";

  const STORAGE_KEY = "whoiam-lang";

  const translations = {
    pt: {
      title: "GECE — Creator & Founder",
      metaDescription:
        "GECE — creator e founder. Sistemas de IA, experimentos e projetos construídos em público. Links para o studio, AI Secretary e perfis sociais.",
      heroHeadline: "construindo produtos e vivendo a vida",
      heroSubrole: "founder • creator • experiments",
      sectionBuilding: "currently building",
      cardAiSecretaryTitle: "AI Secretary",
      cardAiSecretaryDesc: "assistente de voz com IA",
      cardGeceDevTitle: "GECE.DEV",
      cardGeceDevDesc: "hub do founder & experimentos",
      cardExperimentsTitle: "Experiments",
      cardExperimentsDesc: "studio & side projects",
      sectionEcosystem: "across the internet",
      tiktokSoon: "tiktok — em breve",
      sectionLifeLog: "life log",
      lifeLog1: "construindo sistemas de IA",
      lifeLog2: "testando tradução em tempo real",
      lifeLog3: "documentando o processo",
      lifeLog4: "refinando fluxos de creator",
      quoteText: "criando o futuro.",
      footerCopy: "GECE © 2026",
      moreLinks: "mais links",
      linkYoutubeMain: "YouTube — ProdGece",
      linkSaaS: "Visa SaaS",
      linkTiktokMain: "TikTok — Music",
      linkBeatstars: "Beatstars",
      serverDiscord: "Discord",
      linkEmail: "Email",
      langPT: "PT",
      langEN: "EN",
    },
    en: {
      title: "GECE — Creator & Founder",
      metaDescription:
        "GECE — creator and founder. AI systems, experiments and work in public. Links to studio, AI Secretary and social profiles.",
      heroHeadline: "building products and living life",
      heroSubrole: "founder • creator • experiments",
      sectionBuilding: "currently building",
      cardAiSecretaryTitle: "AI Secretary",
      cardAiSecretaryDesc: "voice-first AI assistant",
      cardGeceDevTitle: "GECE.DEV",
      cardGeceDevDesc: "founder hub & experiments",
      cardExperimentsTitle: "Experiments",
      cardExperimentsDesc: "studio & side projects",
      sectionEcosystem: "across the internet",
      tiktokSoon: "tiktok — soon",
      sectionLifeLog: "life log",
      lifeLog1: "building AI systems",
      lifeLog2: "testing realtime translation",
      lifeLog3: "documenting the process",
      lifeLog4: "creator workflows",
      quoteText: "creating the future.",
      footerCopy: "GECE © 2026",
      moreLinks: "more links",
      linkYoutubeMain: "YouTube — ProdGece",
      linkSaaS: "Visa SaaS",
      linkTiktokMain: "TikTok — Music",
      linkBeatstars: "Beatstars",
      serverDiscord: "Discord",
      linkEmail: "Email",
      langPT: "PT",
      langEN: "EN",
    },
  };

  let currentLang = localStorage.getItem(STORAGE_KEY) || "pt";
  if (currentLang !== "pt" && currentLang !== "en") currentLang = "pt";

  function t(key) {
    return translations[currentLang][key] ?? translations.pt[key] ?? key;
  }

  function applyTranslations() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var text = t(key);
      if (text) {
        if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") el.value = text;
        else el.textContent = text;
      }
    });
    document.documentElement.lang = currentLang === "en" ? "en" : "pt-BR";
    var titleEl = document.querySelector("title");
    if (titleEl) titleEl.textContent = t("title");
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", t("metaDescription"));
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", t("title"));
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", t("metaDescription"));
    var twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute("content", t("title"));
    var twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute("content", t("metaDescription"));

    document.dispatchEvent(new CustomEvent("i18n:applied", { detail: { lang: currentLang } }));
  }

  function setLang(lang) {
    if (lang !== "pt" && lang !== "en") return;
    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
    applyTranslations();
    updateLangSwitcher();
  }

  function updateLangSwitcher() {
    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      var lang = btn.getAttribute("data-lang-btn");
      btn.textContent = lang === "en" ? t("langEN") : t("langPT");
      btn.setAttribute("aria-pressed", currentLang === lang ? "true" : "false");
      btn.classList.toggle("active", currentLang === lang);
    });
  }

  window.i18n = {
    t: t,
    setLang: setLang,
    getLang: function () {
      return currentLang;
    },
    apply: applyTranslations,
  };

  document.addEventListener("DOMContentLoaded", function () {
    applyTranslations();
    updateLangSwitcher();
    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setLang(btn.getAttribute("data-lang-btn"));
      });
    });
  });
})();
