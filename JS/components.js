(function () {
  "use strict";

  const config = window.siteConfig;
  const scriptUrl = document.currentScript && document.currentScript.src;
  if (!config || !scriptUrl) {
    throw new Error("Site components require site-config.js and a resolved script URL.");
  }

  const siteRoot = new URL("../", scriptUrl);
  const socialIcons = {
    facebook: '<path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.8" r=".7" class="icon-fill"/>',
    linkedin: '<path d="M5.2 8.6a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3.5 10h3.4v10H3.5V10Zm5.5 0h3.2v1.4h.1a3.5 3.5 0 0 1 3.2-1.7c3.4 0 4 2.2 4 5V20h-3.4v-4.7c0-1.1 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5V20H9V10Z"/>',
    x: '<path d="M18.9 3H22l-6.8 7.8L23.2 21h-6.3L12 14.8 6.6 21H3.4l7.3-8.4L2.8 3h6.5l4.5 5.9L18.9 3Zm-1.1 16h1.7L8.3 4.9H6.5L17.8 19Z"/>',
    youtube: '<path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.7 12 4.7 12 4.7s-5.9 0-7.6.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.5 7.6.5 7.6.5s5.9 0 7.6-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8ZM10 15.2V8.8l5.5 3.2-5.5 3.2Z"/>',
    github: '<path d="M12 .9a11.1 11.1 0 0 0-3.5 21.6c.6.1.8-.2.8-.5v-2c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.6-1.3-1.6-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.3.8 1 .8 2v3c0 .3.2.6.8.5A11.1 11.1 0 0 0 12 .9Z"/>'
  };

  function resolveSiteUrl(path) {
    return new URL(path, siteRoot).href;
  }

  function currentPage() {
    return window.location.pathname.split("/").pop() || "index.html";
  }

  async function loadComponent(name, placeholder) {
    const response = await fetch(new URL(`components/${name}.html`, siteRoot));
    if (!response.ok) {
      throw new Error(`Could not load ${name}.html (${response.status}).`);
    }
    const markup = await response.text();
    const template = document.createElement("template");
    template.innerHTML = markup;
    placeholder.replaceChildren(template.content.cloneNode(true));
  }

  function reportComponentError(name, placeholder, error) {
    console.error(`Site ${name} component failed to load:`, error);
    placeholder.setAttribute("role", "alert");
    placeholder.textContent = `The site ${name} could not be loaded. Please reload the page.`;
  }

  function setLogoAndDescription() {
    const page = currentPage();
    document.querySelectorAll("[data-site-logo]").forEach((logo) => {
      logo.textContent = logo.dataset.siteLogo === "header"
        ? (config.website.pageLogos[page] || config.website.logo)
        : config.website.logo;
      logo.href = resolveSiteUrl(config.website.logoUrl);
    });
    document.querySelectorAll("[data-site-description]").forEach((description) => {
      description.textContent = config.website.description;
    });
  }

  function renderNavigation() {
    const navigation = document.querySelector("[data-site-navigation]");
    if (!navigation) return;
    const page = currentPage();
    config.navigation.forEach((item) => {
      const link = document.createElement("a");
      link.className = "nav-link";
      link.textContent = item.title;
      link.href = resolveSiteUrl(item.url);
      const activePages = item.activePages || [new URL(item.url, siteRoot).pathname.split("/").pop()];
      if (activePages.includes(page)) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      }
      navigation.appendChild(link);
    });

    const menuToggle = document.querySelector(".menu-toggle");
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
      navigation.classList.toggle("is-open", !isExpanded);
    });
    menuToggle.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu(menuToggle, navigation);
    });
    navigation.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu(menuToggle, navigation);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        closeMenu(menuToggle, navigation);
        menuToggle.focus();
      }
    });
  }

  function getStoredTheme() {
    try {
      const value = localStorage.getItem("color-scheme");
      return value === "light" || value === "dark" ? value : null;
    } catch {
      return null;
    }
  }

  function applyColorScheme(override, systemMedia) {
    const metaValue = override === "light" || override === "dark" ? override : "light dark";
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = metaValue;
    const isDark = metaValue === "dark" || (metaValue === "light dark" && systemMedia.matches);
    document.documentElement.classList.toggle("dark", isDark);
    return isDark;
  }

  function initThemeToggle() {
    const toggle = document.querySelector("[data-theme-toggle]");
    if (!toggle) return;

    const systemMedia = window.matchMedia("(prefers-color-scheme: dark)");
    const syncState = () => {
      applyColorScheme(getStoredTheme(), systemMedia);
    };

    syncState();

    toggle.addEventListener("click", () => {
      const stored = getStoredTheme();
      const systemScheme = systemMedia.matches ? "dark" : "light";
      const currentScheme = stored || systemScheme;
      const targetScheme = currentScheme === "dark" ? "light" : "dark";
      const nextOverride = targetScheme === systemScheme ? null : targetScheme;

      try {
        if (nextOverride) {
          localStorage.setItem("color-scheme", nextOverride);
        } else {
          localStorage.removeItem("color-scheme");
        }
      } catch {
        // Ignore storage errors (e.g. restricted browsing mode) and still apply in-memory.
      }

      applyColorScheme(nextOverride, systemMedia);
    });

    systemMedia.addEventListener("change", () => {
      if (!getStoredTheme()) syncState();
    });

    window.addEventListener("storage", (event) => {
      if (event.key === "color-scheme" || event.key === null) syncState();
    });
  }

  function closeMenu(button, navigation) {
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", "Open navigation menu");
    navigation.classList.remove("is-open");
  }

  function createSitemapNode(item, list) {
    const listItem = document.createElement("li");
    const entry = document.createElement("div");
    entry.className = "sitemap-entry";
    const link = document.createElement("a");
    link.className = "sitemap-link";
    link.href = resolveSiteUrl(item.url);
    link.textContent = item.title;
    entry.appendChild(link);

    if (item.children && item.children.length > 0) {
      const childrenId = `sitemap-${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
      const toggle = document.createElement("button");
      toggle.className = "sitemap-toggle";
      toggle.type = "button";
      toggle.setAttribute("aria-label", `Collapse ${item.title} pages`);
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-controls", childrenId);
      toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"></path></svg>';

      const children = document.createElement("ul");
      children.className = "sitemap-children";
      children.id = childrenId;
      children.setAttribute("aria-hidden", "false");
      item.children.forEach((child) => createSitemapNode(child, children));
      toggle.addEventListener("click", () => {
        const expanded = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!expanded));
        toggle.setAttribute("aria-label", `${expanded ? "Expand" : "Collapse"} ${item.title} pages`);
        children.classList.toggle("is-collapsed", expanded);
        children.setAttribute("aria-hidden", String(expanded));
        children.inert = expanded;
      });

      entry.appendChild(toggle);
      listItem.append(entry, children);
    } else {
      listItem.appendChild(entry);
    }
    list.appendChild(listItem);
  }

  function renderSitemap() {
    const sitemap = document.querySelector("[data-site-sitemap]");
    if (!sitemap) return;
    config.sitemap.forEach((item) => createSitemapNode(item, sitemap));
  }

  function renderSocialLinks() {
    const container = document.querySelector("[data-site-social]");
    if (!container) return;
    Object.entries(config.socialLinks).forEach(([key, social]) => {
      const link = document.createElement("a");
      link.className = "social-link";
      link.href = social.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.dataset.social = key;
      link.setAttribute("aria-label", social.label);
      link.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${socialIcons[key]}</svg>`;
      container.appendChild(link);
    });
  }

  function renderCopyright() {
    const copyright = document.querySelector("[data-site-copyright]");
    if (!copyright) return;
    const year = new Date().getFullYear();
    const years = year > config.copyright.startYear
      ? `${config.copyright.startYear}–${year}`
      : String(config.copyright.startYear);
    copyright.textContent = `© ${years} ${config.copyright.owner}`;
  }

  const BORDER_TRAIL_SELECTOR = [
    ".terminal",
    ".project-card",
    ".accent-panel",
    ".case-visual",
    ".case-details",
    ".feature-item",
    ".role-item",
    ".architecture-item",
    ".contact-visual"
  ].join(", ");

  function initBorderTrails() {
    document.querySelectorAll(BORDER_TRAIL_SELECTOR).forEach((box) => {
      if (box.querySelector(":scope > .border-trail")) return;
      const trail = document.createElement("span");
      trail.className = "border-trail";
      trail.setAttribute("aria-hidden", "true");
      box.appendChild(trail);
    });
  }

  async function initialize() {
    initBorderTrails();
    const headerPlaceholder = document.querySelector('[data-component="header"]');
    const footerPlaceholder = document.querySelector('[data-component="footer"]');
    if (!headerPlaceholder || !footerPlaceholder) {
      throw new Error("Every page must include header and footer component placeholders.");
    }

    const [headerResult, footerResult] = await Promise.allSettled([
      loadComponent("header", headerPlaceholder),
      loadComponent("footer", footerPlaceholder)
    ]);

    if (headerResult.status === "rejected") {
      reportComponentError("header", headerPlaceholder, headerResult.reason);
    } else {
      setLogoAndDescription();
      renderNavigation();
      initThemeToggle();
    }

    if (footerResult.status === "rejected") {
      reportComponentError("footer", footerPlaceholder, footerResult.reason);
    } else {
      setLogoAndDescription();
      renderSitemap();
      renderSocialLinks();
      renderCopyright();
    }
  }

  initialize().catch((error) => {
    console.error("Site components could not be initialized:", error);
  });
})();
