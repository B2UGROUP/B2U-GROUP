import "@fontsource/plus-jakarta-sans/latin-500.css";
import "@fontsource/plus-jakarta-sans/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-700.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "./styles.css";
import { translate } from "./i18n.js";

const STORAGE_KEY = "b2u-lang";
const VISIT_SESSION_KEY = "b2u-visit-counted";
const SERVICE_KEYS = {
  formation: "form.serviceFormation",
  fda: "form.serviceFda",
  trade: "form.serviceTrade",
  warehouse: "form.serviceWarehouse",
  marketplaces: "form.serviceMarketplaces",
  distribution: "form.serviceDistribution",
  general: "form.serviceGeneral",
};

const header = document.getElementById("topo");
const toggle = document.getElementById("nav-toggle");
const form = document.getElementById("formulario-consulta");
const launch = document.getElementById("form-launch");
const status = document.getElementById("form-status");
const formAlert = document.getElementById("form-alert");

let lang = "pt";
let draft = null;
let visitCount = null;

function t(key) {
  return translate(lang, key);
}

function whatsappHref(text) {
  return `https://wa.me/14076252929?text=${encodeURIComponent(text)}`;
}

function syncMenuLabel() {
  const open = header.classList.contains("is-open");
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
  toggle.setAttribute("aria-label", t(open ? "nav.close" : "nav.open"));
}

function setMenu(open, returnFocus) {
  header.classList.toggle("is-open", open);
  document.body.classList.toggle("nav-lock", open);
  syncMenuLabel();
  if (open) {
    document.querySelector("#nav-principal a")?.focus();
  } else if (returnFocus) {
    toggle.focus();
  }
}

function showError(id, message) {
  const field = document.getElementById(id);
  const error = document.getElementById(`erro-${id}`);
  const wrap = field.closest(".field");
  if (message) {
    error.textContent = message;
    error.hidden = false;
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", error.id);
    wrap.classList.add("has-error");
    return;
  }
  error.textContent = "";
  error.hidden = true;
  field.removeAttribute("aria-invalid");
  field.removeAttribute("aria-describedby");
  wrap.classList.remove("has-error");
}

function cleanLine(value) {
  return value.replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
}

function selectedChannel() {
  const picked = form.querySelector('input[name="canal"]:checked');
  return picked ? picked.value : "whatsapp";
}

function readForm() {
  return {
    name: cleanLine(document.getElementById("nome").value),
    email: cleanLine(document.getElementById("email").value),
    phone: cleanLine(document.getElementById("telefone").value),
    company: cleanLine(document.getElementById("empresa").value),
    service: document.getElementById("interesse").value,
    message: document.getElementById("mensagem").value.replace(/\r\n/g, "\n").trim(),
    channel: selectedChannel(),
  };
}

function validate(data) {
  let first = null;
  const fail = (id, key) => {
    showError(id, t(key));
    if (!first) first = document.getElementById(id);
  };
  const ok = (id) => showError(id, "");

  if (data.name.length < 2) fail("nome", "form.errorName");
  else ok("nome");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) fail("email", "form.errorEmail");
  else ok("email");

  const digits = data.phone.replace(/\D/g, "");
  if (data.phone && (digits.length < 8 || digits.length > 15)) fail("telefone", "form.errorPhone");
  else ok("telefone");

  if (data.company.length > 80) fail("empresa", "form.errorCompany");
  else ok("empresa");

  if (!SERVICE_KEYS[data.service]) fail("interesse", "form.errorService");
  else ok("interesse");

  if (data.message.length < 12 || data.message.length > 600) fail("mensagem", "form.errorMessage");
  else ok("mensagem");

  if (first) {
    formAlert.textContent = t("form.errorSummary");
    formAlert.hidden = false;
    first.focus();
    return false;
  }
  formAlert.hidden = true;
  formAlert.textContent = "";
  return true;
}

function buildLink(data) {
  const lines = [
    t("form.greetingLine"),
    "",
    `${t("form.name")}: ${data.name}`,
    `${t("form.email")}: ${data.email}`,
  ];
  if (data.phone) lines.push(`${t("form.phoneLabel")}: ${data.phone}`);
  if (data.company) lines.push(`${t("form.companyLabel")}: ${data.company}`);
  lines.push(`${t("form.service")}: ${t(SERVICE_KEYS[data.service])}`, "", data.message);
  const body = lines.join("\n");

  if (data.channel === "email") {
    const subject = t("form.subject").replaceAll("{name}", data.name);
    return {
      url: `mailto:contato@brazil2usa.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      labelKey: "form.openEmail",
    };
  }

  return {
    url: `https://wa.me/14076252929?text=${encodeURIComponent(body)}`,
    labelKey: "form.openWhatsapp",
  };
}

function hideReady() {
  draft = null;
  status.hidden = true;
  status.textContent = "";
  launch.hidden = true;
  launch.removeAttribute("href");
  launch.textContent = "";
}

function showReady(data) {
  draft = data;
  const built = buildLink(data);
  launch.href = built.url;
  launch.textContent = t(built.labelKey);
  status.textContent = t("form.ready");
  status.hidden = false;
  launch.hidden = false;
}

function refreshReady() {
  if (!draft) return;
  showReady(draft);
}

function apply(next) {
  lang = next === "en" ? "en" : "pt";
  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder));
  });
  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    el.setAttribute("alt", t(el.dataset.i18nAlt));
  });
  document.querySelectorAll("[data-i18n-wa]").forEach((el) => {
    el.href = whatsappHref(t(el.dataset.i18nWa));
  });

  document.title = t("meta.title");
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute("content", t("meta.description"));

  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.lang === lang ? "true" : "false");
  });

  syncMenuLabel();
  refreshReady();
  renderVisits();

  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* ignore private-mode storage failures */
  }

  document.documentElement.classList.remove("i18n-pending");
}

function bindNavigation() {
  toggle.addEventListener("click", () => {
    setMenu(!header.classList.contains("is-open"));
  });

  document.getElementById("nav-principal").addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("is-open")) {
      setMenu(false, true);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 1280 && header.classList.contains("is-open")) setMenu(false);
  });

  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const links = [...document.querySelectorAll("#nav-principal a")];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => {
            const active = link.getAttribute("href") === `#${entry.target.id}`;
            link.classList.toggle("is-active", active);
            if (active) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0.01 },
    );
    sections.forEach((section) => observer.observe(section));
  }
}

function bindLanguage() {
  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => apply(button.dataset.lang));
  });
}

function bindForm() {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = readForm();
    if (!validate(data)) {
      hideReady();
      return;
    }
    showReady(data);
    launch.click();
  });

  form.addEventListener("input", (event) => {
    const target = event.target;
    if (target.id && document.getElementById(`erro-${target.id}`)) showError(target.id, "");
    if (draft) hideReady();
  });

  form.addEventListener("change", (event) => {
    if (event.target.name === "canal" && draft) hideReady();
  });
}

function visitLocale() {
  return lang === "en" ? "en-US" : "pt-BR";
}

function renderVisits() {
  const wrap = document.getElementById("contador-visitas");
  const value = document.getElementById("contador-visitas-valor");
  if (!wrap || !value) return;
  if (!Number.isInteger(visitCount) || visitCount < 0) {
    wrap.hidden = true;
    value.textContent = "";
    return;
  }
  value.textContent = visitCount.toLocaleString(visitLocale());
  wrap.hidden = false;
}

function hideVisits() {
  visitCount = null;
  renderVisits();
}

async function loadVisits() {
  let counted = false;
  try {
    counted = sessionStorage.getItem(VISIT_SESSION_KEY) === "1";
  } catch {
    counted = true;
  }

  try {
    const response = await fetch("/api/visits", {
      method: counted ? "GET" : "POST",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      hideVisits();
      return;
    }
    const data = await response.json();
    if (!Number.isInteger(data?.count) || data.count < 0) {
      hideVisits();
      return;
    }
    visitCount = data.count;
    if (!counted) {
      try {
        sessionStorage.setItem(VISIT_SESSION_KEY, "1");
      } catch {
        /* ignore private-mode storage failures */
      }
    }
    renderVisits();
  } catch {
    hideVisits();
  }
}

function bindFloat() {
  const floatBtn = document.getElementById("whatsapp-flutuante");
  const blockers = () => document.querySelectorAll(".hero-actions, .docket");
  const sync = () => {
    const zone = floatBtn.getBoundingClientRect();
    let hit = false;
    blockers().forEach((el) => {
      const rect = el.getBoundingClientRect();
      const overlaps = !(
        rect.right < zone.left ||
        rect.left > zone.right ||
        rect.bottom < zone.top ||
        rect.top > zone.bottom
      );
      if (overlaps) hit = true;
    });
    floatBtn.classList.toggle("is-quiet", hit);
  };
  sync();
  window.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync);
  window.addEventListener("load", sync);
  if (document.fonts?.ready) document.fonts.ready.then(sync);
}

bindNavigation();
bindLanguage();
bindForm();
bindFloat();
loadVisits();

let initial = "pt";
try {
  if (localStorage.getItem(STORAGE_KEY) === "en") initial = "en";
} catch {
  initial = "pt";
}
apply(initial);
