// Builds the standalone Believe The Process Ventures site (no Base44 dependency).
// Markup and class names are ported 1:1 from the Base44 TanStack app, and the same
// cn()/cva helpers are used so class merging matches the original exactly.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { cva } from "class-variance-authority";

const cn = (...i) => twMerge(clsx(i));
const OUT = "docs";
mkdirSync(`${OUT}/contact`, { recursive: true });
mkdirSync(`${OUT}/privacy`, { recursive: true });
mkdirSync(`${OUT}/terms`, { recursive: true });
mkdirSync(`${OUT}/assets`, { recursive: true });

// ---------- config (from src/lib/btp-config.js) ----------
const site = {
  name: "Believe The Process Ventures",
  legalName: "Believe The Process Ventures LLC",
  tagline: "From start to finish, believe the process.",
  phone: "(415) 770-0722",
  phoneHref: "tel:+14157700722",
  email: "believetheprocess@btpventuresllc.com",
  address: "350 Sansome St, Ste 820, San Francisco, CA 94104",
  serviceArea: "San Francisco Bay Area",
};
const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const card =
  "rounded-2xl border border-border bg-card shadow-[0_18px_50px_-34px_rgba(14,27,42,0.35)]";
const SITE_URL = "https://believetheprocess.com";

// ---------- icons (lucide) ----------
const iconCache = {};
function icon(name, cls = "", strokeWidth) {
  if (!iconCache[name]) {
    iconCache[name] = readFileSync(`node_modules/lucide-static/icons/${name}.svg`, "utf8")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }
  let svg = iconCache[name].replace(/class="([^"]*)"/, (_, c) => `class="${`${c} ${cls}`.trim()}" aria-hidden="true"`);
  if (strokeWidth) svg = svg.replace('stroke-width="2"', `stroke-width="${strokeWidth}"`);
  return svg;
}

// ---------- shadcn button (src/components/ui/button.jsx) ----------
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        outline:
          "border border-input bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        default: "h-9 px-4 py-2",
        lg: "h-10 rounded-md px-8",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
const btn = (opts = {}) => cn(buttonVariants(opts), opts.className);

// ---------- form fields (FormFields.jsx + shadcn input/textarea/label) ----------
const labelClass = "text-[0.8rem] font-medium text-foreground";
const controlClass =
  "rounded-lg border-input bg-background text-sm shadow-none focus-visible:ring-primary";
const inputBase =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";
const textareaBase =
  "flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";
const labelBase = "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function field(id, label, required, className, control) {
  return `<div class="${cn("space-y-1.5", className)}"><label for="${id}" class="${cn(labelBase, labelClass)}">${esc(label)}${
    required ? '<span class="text-muted-foreground"> *</span>' : ""
  }</label>${control}</div>`;
}
function textField({ id, name, label, required, className, type, placeholder, autocomplete }) {
  const attrs = [
    `id="${id}"`,
    `name="${esc(name)}"`,
    type ? `type="${type}"` : "",
    required ? "required" : "",
    `class="${cn(inputBase, controlClass)}"`,
    placeholder ? `placeholder="${esc(placeholder)}"` : "",
    autocomplete ? `autocomplete="${autocomplete}"` : "",
  ].filter(Boolean);
  return field(id, label, required, className, `<input ${attrs.join(" ")}>`);
}
function textAreaField({ id, name, label, required, className, placeholder }) {
  const attrs = [
    `id="${id}"`,
    `name="${esc(name)}"`,
    required ? "required" : "",
    `class="${cn(textareaBase, controlClass, "min-h-[110px] resize-y")}"`,
    placeholder ? `placeholder="${esc(placeholder)}"` : "",
  ].filter(Boolean);
  return field(id, label, required, className, `<textarea ${attrs.join(" ")}></textarea>`);
}
function selectField({ id, name, label, className, options, placeholder }) {
  const cls = cn(
    controlClass,
    "flex h-10 w-full border px-3 py-2 text-foreground outline-none focus:ring-1 focus:ring-primary",
  );
  const opts = [`<option value="">${esc(placeholder)}</option>`, ...options.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`)].join("");
  return field(id, label, false, className, `<select id="${id}" name="${esc(name)}" class="${cls}">${opts}</select>`);
}

// SMS consent checkbox (unchecked by default; consent is not a condition of purchase, so it is not required to submit)
function smsConsent(idPrefix) {
  const lnk = (u, t) => `<a href="${u}" class="underline underline-offset-4 hover:text-foreground">${t}</a>`;
  return `<div class="mt-5 flex items-start gap-3">
    <input type="checkbox" id="${idPrefix}-sms" name="Text message consent" value="Yes" class="mt-1 h-4 w-4 shrink-0 rounded border border-input accent-primary">
    <label for="${idPrefix}-sms" class="text-xs leading-relaxed text-muted-foreground">By checking this box, I agree to receive text messages, including marketing messages, from Believe The Process Ventures LLC about my inquiry, properties and real estate services at the number provided. Consent is not a condition of purchase. Message frequency may vary. Message and data rates may apply. Reply STOP to opt out or HELP for help. We will not share mobile information with third parties for promotional or marketing purposes. See our ${lnk("/terms/", "Terms")} and ${lnk("/privacy/", "Privacy Policy")}.</label>
  </div>`;
}

const honeypot = `<input type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true" style="display:none">`;
const spinnerLabel = (t) => `<span data-label>${t}</span>`;

// ---------- OfferForm.jsx ----------
function offerForm(idPrefix = "offer", className = "") {
  const successCls = cn(card, "hidden flex-col items-start p-7 sm:p-9", className).replace(/\bflex\b/, "").trim();
  return `
<form data-lead-form="offer" novalidate class="${cn(card, "p-6 sm:p-8", className)}">
  <input type="hidden" name="Form" value="Cash offer request">
  ${honeypot}
  <h3 class="text-xl">Get my cash offer</h3>
  <p class="mt-1.5 text-sm text-muted-foreground">Tell us about the property. No obligation, no fees.</p>
  <div class="mt-5 grid gap-4 sm:grid-cols-2">
    ${textField({ id: `${idPrefix}-address`, name: "Property address", label: "Property address", required: true, className: "sm:col-span-2", placeholder: "123 Main St, San Jose, CA", autocomplete: "street-address" })}
    ${textField({ id: `${idPrefix}-name`, name: "Full name", label: "Full name", required: true, placeholder: "Your name", autocomplete: "name" })}
    ${textField({ id: `${idPrefix}-phone`, name: "Phone", label: "Phone", required: false, type: "tel", placeholder: "(415) 555-0123", autocomplete: "tel" })}
    ${textField({ id: `${idPrefix}-email`, name: "email", label: "Email", required: true, type: "email", className: "sm:col-span-2", placeholder: "you@example.com", autocomplete: "email" })}
    ${selectField({ id: `${idPrefix}-condition`, name: "Condition", label: "What condition is the home in?", placeholder: "Select an option", options: ["Move-in ready", "Needs some work", "Needs major repairs"] })}
    ${selectField({ id: `${idPrefix}-timeline`, name: "Selling timeline", label: "When do you want to sell?", placeholder: "Select an option", options: ["ASAP", "1-3 months", "Just exploring"] })}
  </div>
  <p data-error class="mt-4 hidden text-sm text-destructive" role="alert">Something went wrong. Please call us at ${site.phone}.</p>
  ${smsConsent(idPrefix)}
  <button type="submit" class="${btn({ size: "lg", className: "mt-5 h-12 w-full rounded-full text-[0.95rem]" })}">${spinnerLabel("Get My Cash Offer")}</button>
</form>
<div data-lead-success="offer" class="${successCls}">
  ${icon("circle-check", "h-9 w-9 text-primary")}
  <h3 class="mt-4 text-xl">Thank you. We will reach out shortly.</h3>
  <p class="mt-2 text-sm leading-relaxed text-muted-foreground">Your request is with us. If you'd like to talk sooner, call <a href="${site.phoneHref}" class="font-medium text-foreground underline underline-offset-4">${site.phone}</a>.</p>
</div>`;
}

// ---------- ContactForm.jsx ----------
function contactForm() {
  const successCls = cn(card, "hidden flex-col items-start p-7 sm:p-9").replace(/\bflex\b/, "").trim();
  return `
<form data-lead-form="contact" novalidate class="${cn(card, "p-6 sm:p-8")}">
  <input type="hidden" name="Form" value="Contact message">
  ${honeypot}
  <div class="grid gap-4 sm:grid-cols-2">
    ${textField({ id: "contact-name", name: "Full name", label: "Full name", required: true, placeholder: "Your name", autocomplete: "name" })}
    ${textField({ id: "contact-phone", name: "Phone", label: "Phone", required: false, type: "tel", placeholder: "(415) 555-0123", autocomplete: "tel" })}
    ${textField({ id: "contact-email", name: "email", label: "Email", required: true, type: "email", className: "sm:col-span-2", placeholder: "you@example.com", autocomplete: "email" })}
    ${textAreaField({ id: "contact-message", name: "Message", label: "Message", required: true, className: "sm:col-span-2", placeholder: "Tell us how we can help." })}
  </div>
  <p data-error class="mt-4 hidden text-sm text-destructive" role="alert">Something went wrong. Please call us at ${site.phone}.</p>
  ${smsConsent("contact")}
  <button type="submit" class="${btn({ size: "lg", className: "mt-5 h-12 w-full rounded-full text-[0.95rem]" })}">${spinnerLabel("Send message")}</button>
</form>
<div data-lead-success="contact" class="${successCls}">
  ${icon("circle-check", "h-9 w-9 text-primary")}
  <h2 class="mt-4 text-xl">Thank you. We will reach out shortly.</h2>
  <p class="mt-2 text-sm leading-relaxed text-muted-foreground">Your message is with us. You can also reach us at <a href="${site.phoneHref}" class="font-medium text-foreground underline underline-offset-4">${site.phone}</a>.</p>
</div>`;
}

// ---------- images (served from this repo, not Base44) ----------
const HERO_SRC = "/assets/hero.webp";
const HOMES_SRC = "/assets/homes.webp";
// ResponsiveImage markup, flattened: wrapper span + cover <img>
function image({ src, alt, loading, className }) {
  const wrap = cn("inline-block relative", className);
  const priority = loading === "eager" ? ' fetchpriority="high"' : "";
  return `<span class="${wrap}"><span class="block relative w-full h-full overflow-hidden"><img src="${src}" alt="${esc(alt)}" width="1024" height="1024" loading="${loading}" decoding="async"${priority} class="w-full h-full inset-0 absolute object-cover"></span></span>`;
}

const fade = (delay, className, inner) =>
  `<div data-fade style="transition-delay:${delay}ms" class="${cn("transition-all duration-700 ease-out motion-reduce:transition-none translate-y-5 opacity-0", className)}">${inner}</div>`;

// ---------- header / footer ----------
const navLinks = [
  { label: "How it works", hash: "how-it-works" },
  { label: "Why choose us", hash: "why-us" },
  { label: "Our promise", hash: "promise" },
];
const offerBtnHeader = btn({ className: "hidden h-10 rounded-full px-5 text-[0.85rem] sm:inline-flex" });
const offerBtnMobile = btn({ className: "my-4 h-11 w-full rounded-full" });

function header() {
  return `
<header class="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur">
  <div class="${cn(container, "flex h-16 items-center justify-between gap-4 md:h-20")}">
    <a href="/" class="min-w-0">
      <span class="block truncate text-[0.95rem] font-semibold tracking-tight text-foreground sm:text-base">${site.name}</span>
      <span class="mt-0.5 hidden text-[0.6rem] uppercase tracking-[0.24em] text-muted-foreground sm:block">Bay Area home buyers</span>
    </a>
    <nav class="hidden items-center gap-7 lg:flex">
      ${navLinks.map((l) => `<a href="/#${l.hash}" class="text-[0.85rem] font-medium text-muted-foreground transition-colors hover:text-foreground">${l.label}</a>`).join("\n      ")}
      <a href="/contact/" class="text-[0.85rem] font-medium text-muted-foreground transition-colors hover:text-foreground">Contact</a>
    </nav>
    <div class="flex items-center gap-2 sm:gap-3">
      <a href="${site.phoneHref}" class="flex h-10 items-center gap-2 rounded-full px-2 text-sm font-medium text-foreground transition-colors hover:text-primary sm:px-3">
        ${icon("phone", "h-4 w-4 text-primary")}
        <span class="hidden sm:inline">${site.phone}</span>
      </a>
      <a href="/#offer" class="${offerBtnHeader}">Get My Cash Offer</a>
      <button type="button" data-menu-toggle aria-label="Open menu" aria-expanded="false" class="flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground lg:hidden">
        <span data-icon-open>${icon("menu", "h-5 w-5")}</span>
        <span data-icon-close class="hidden">${icon("x", "h-5 w-5")}</span>
      </button>
    </div>
  </div>
  <div data-menu-panel class="hidden border-t border-border bg-background lg:hidden">
    <div class="${cn(container, "flex flex-col py-2")}">
      ${navLinks.map((l) => `<a href="/#${l.hash}" class="border-b border-border/70 py-3 text-[0.95rem] font-medium">${l.label}</a>`).join("\n      ")}
      <a href="/contact/" class="border-b border-border/70 py-3 text-[0.95rem] font-medium">Contact</a>
      <a href="/#offer" class="${offerBtnMobile}">Get My Cash Offer</a>
    </div>
  </div>
</header>`;
}

function footer() {
  return `
<footer class="border-t border-border bg-secondary">
  <div class="${cn(container, "grid gap-10 py-14 md:grid-cols-3")}">
    <div>
      <p class="text-base font-semibold tracking-tight">${site.name}</p>
      <p class="mt-2 text-sm text-muted-foreground">${site.tagline}</p>
      <p class="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">We buy homes for cash, as-is, across the ${site.serviceArea}.</p>
    </div>
    <div class="space-y-3 text-sm">
      <a href="${site.phoneHref}" class="flex items-start gap-3 transition-colors hover:text-primary">${icon("phone", "mt-0.5 h-4 w-4 shrink-0 text-primary")}${site.phone}</a>
      <a href="mailto:${site.email}" class="flex items-start gap-3 break-all transition-colors hover:text-primary">${icon("mail", "mt-0.5 h-4 w-4 shrink-0 text-primary")}${site.email}</a>
      <p class="flex items-start gap-3 text-muted-foreground">${icon("map-pin", "mt-0.5 h-4 w-4 shrink-0 text-primary")}${site.address}</p>
    </div>
    <div class="flex flex-col gap-3 text-sm md:items-end">
      <a href="/contact/" class="transition-colors hover:text-primary">Contact Us</a>
      <a href="/privacy/" class="transition-colors hover:text-primary">Privacy Policy</a>
      <a href="/terms/" class="transition-colors hover:text-primary">Terms</a>
      <a href="/#offer" class="mt-2 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-[0.85rem] font-medium text-primary-foreground transition-opacity hover:opacity-90 md:self-end">Get My Cash Offer</a>
    </div>
  </div>
  <div class="border-t border-border">
    <div class="${cn(container, "flex flex-col gap-2 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between")}">
      <p>© ${site.legalName}. All rights reserved.</p>
      <p>Equal Housing Opportunity</p>
    </div>
  </div>
</footer>`;
}

// ---------- page shell ----------
function page({ title, description, canonical, extraHead = "", body, og = false, layout = true }) {
  const ogTags = og
    ? `\n<meta property="og:title" content="${esc(title)}">\n<meta property="og:description" content="${esc(description)}">\n<meta property="og:type" content="website">\n<meta property="og:url" content="${SITE_URL}">`
    : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">${ogTags}
<link rel="canonical" href="${canonical}">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/assets/style.css">
<noscript><style>[data-fade]{opacity:1!important;transform:none!important}</style></noscript>${extraHead}
</head>
<body>
${
  layout
    ? `<div class="flex min-h-screen flex-col bg-background">
${header()}
<main class="flex-1">
${body}
</main>
${footer()}
</div>`
    : body
}
<script src="/assets/site.js" defer></script>
</body>
</html>
`;
}

// ---------- home sections ----------
const hero = `
<section class="relative isolate overflow-hidden border-b border-border/70">
  <div class="absolute inset-0 -z-10">
    ${image({ src: HERO_SRC, alt: "Exterior of a Bay Area home in the evening light", loading: "eager", className: "block h-full w-full" })}
    <div class="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-foreground/55"></div>
    <div class="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-foreground/20"></div>
  </div>
  <div class="${cn(container, "grid gap-10 py-14 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-24")}">
    <div class="max-w-xl">
      <p class="inline-flex items-center gap-2 rounded-full border border-primary-foreground/25 bg-primary-foreground/10 px-3.5 py-1.5 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-primary-foreground/90 backdrop-blur">
        <span class="h-1.5 w-1.5 rounded-full bg-primary-foreground"></span>
        Bay Area cash home buyers
      </p>
      <h1 class="mt-6 text-[2.15rem] leading-[1.08] text-primary-foreground sm:text-[2.8rem] lg:text-[3.3rem]">Need to sell your home quickly? We make it simple.</h1>
      <p class="mt-5 text-[1rem] leading-relaxed text-primary-foreground/85 sm:text-[1.08rem]">Believe The Process Ventures LLC buys homes for cash. Get a fair offer with no repairs, no commissions, and no stress. We buy homes in any condition.</p>
      <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <a href="/#offer" class="${btn({ size: "lg", className: "h-12 rounded-full px-7 text-[0.95rem] font-semibold shadow-lg shadow-foreground/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-xl hover:shadow-foreground/40" })}">Get My Cash Offer</a>
        <a href="${site.phoneHref}" class="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-primary-foreground/35 px-6 text-[0.95rem] font-medium text-primary-foreground transition-colors hover:bg-primary-foreground/10">${icon("phone", "h-4 w-4")}Call ${site.phone}</a>
      </div>
      <p class="mt-6 text-sm text-primary-foreground/75">Serving the ${site.serviceArea}. No obligation, no pressure.</p>
    </div>
    <div id="offer" class="scroll-mt-24">
      ${offerForm("offer", "border-0 shadow-[0_34px_80px_-30px_rgba(6,16,28,0.8)]")}
    </div>
  </div>
</section>`;

const trustItems = [
  ["hammer", "No repairs"],
  ["badge-dollar-sign", "No commissions or fees"],
  ["calendar-clock", "Close on your timeline"],
  ["house", "Any condition, as-is"],
];
const trustStrip = `
<section class="border-b border-border/70 bg-secondary">
  <div class="${cn(container, "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4")}">
    ${trustItems
      .map(
        ([ic, label]) => `<div class="flex items-center gap-3.5 py-5 sm:py-6 lg:border-l lg:border-border/70 lg:px-6 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0">
      <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/15">${icon(ic, "h-5 w-5 text-primary")}</span>
      <span class="text-[0.95rem] font-medium text-foreground">${label}</span>
    </div>`,
      )
      .join("\n    ")}
  </div>
</section>`;

const steps = [
  ["01", "clipboard-list", "Tell us about your property", "Share the address and a few details about the home. It takes about a minute."],
  ["02", "calculator", "Get a fair cash offer", "We look at the property and come back with a clear cash offer, with no fees taken out."],
  ["03", "calendar-check", "Pick your closing date and get paid", "Choose the date that works for you. We handle the paperwork and you get paid at closing."],
];
const howItWorks = `
<section id="how-it-works" class="scroll-mt-20 border-b border-border/70 py-16 md:py-24">
  <div class="${container}">
    <div class="max-w-2xl">
      <p class="text-[0.68rem] font-medium uppercase tracking-[0.22em] text-muted-foreground">Our path to home</p>
      <h2 class="mt-4 text-[1.9rem] leading-tight md:text-[2.5rem]">How it works</h2>
      <p class="mt-4 text-[1rem] leading-relaxed text-muted-foreground">Three simple steps, and you decide what happens next.</p>
    </div>
    <div class="relative mt-12">
      <div aria-hidden="true" class="absolute left-[6%] right-[6%] top-[4.6rem] hidden h-px bg-gradient-to-r from-transparent via-border to-transparent md:block"></div>
      <div class="grid gap-5 md:grid-cols-3">
        ${steps
          .map(
            ([num, ic, title, body], i) =>
              fade(
                i * 120,
                "h-full",
                `<div class="${cn("relative z-10 h-full rounded-3xl border border-border bg-card p-8", "shadow-[0_24px_60px_-44px_rgba(14,27,42,0.55)]", "transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_30px_70px_-40px_rgba(14,27,42,0.5)]")}">
          <div class="flex items-start justify-between">
            <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/15">${icon(ic, "h-6 w-6 text-primary")}</span>
            <span class="text-[2.25rem] font-semibold leading-none tracking-tight text-foreground/10">${num}</span>
          </div>
          <h3 class="mt-6 text-[1.15rem] leading-snug">${title}</h3>
          <p class="mt-2.5 text-[0.94rem] leading-relaxed text-muted-foreground">${body}</p>
        </div>`,
              ),
          )
          .join("\n        ")}
      </div>
    </div>
  </div>
</section>`;

const homes = [
  "Houses in any condition",
  "Inherited or probate properties",
  "Tenant-occupied homes",
  "Homes needing major repairs",
  "Homes behind on payments",
];
const homesWeBuy = `
<section id="homes-we-buy" class="scroll-mt-20 border-b border-border/70 py-16 md:py-24">
  <div class="${cn(container, "grid items-center gap-10 lg:grid-cols-2 lg:gap-16")}">
    ${fade(
      0,
      "overflow-hidden rounded-3xl shadow-[0_34px_80px_-46px_rgba(14,27,42,0.6)]",
      image({ src: HOMES_SRC, alt: "A Bay Area house that Believe The Process Ventures would buy as-is", loading: "lazy", className: "block aspect-[4/3] w-full" }),
    )}
    ${fade(
      120,
      "",
      `<p class="text-[0.68rem] font-medium uppercase tracking-[0.22em] text-muted-foreground">Homes we buy</p>
      <h2 class="mt-4 text-[1.9rem] leading-tight md:text-[2.4rem]">Any home. Any situation. Across the Bay Area.</h2>
      <ul class="mt-7 grid gap-3">
        ${homes
          .map(
            (h) => `<li class="flex items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-[0_16px_40px_-36px_rgba(14,27,42,0.5)]">
          <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10">${icon("check", "h-3.5 w-3.5 text-primary", 3)}</span>
          <span class="text-[0.95rem] font-medium text-foreground">${h}</span>
        </li>`,
          )
          .join("\n        ")}
      </ul>`,
    )}
  </div>
</section>`;

const reasons = [
  ["shield-check", "Confident real estate solutions", "Clear answers and a straightforward path to selling, from the first call to closing."],
  ["map-pin", "Local Bay Area property specialists", "We know Bay Area neighborhoods and buy homes across the region."],
  ["message-square", "Straightforward and honest", "No pressure, no hidden fees, and no surprises in your offer."],
  ["calendar-check", "Flexible closing", "Close in a few days or take a few months. You pick the timeline."],
];
const whyUs = `
<section id="why-us" class="scroll-mt-20 border-b border-border/70 bg-secondary py-16 md:py-24">
  <div class="${container}">
    <div class="max-w-2xl">
      <p class="text-[0.68rem] font-medium uppercase tracking-[0.22em] text-muted-foreground">Why choose us</p>
      <h2 class="mt-4 text-[1.9rem] leading-tight md:text-[2.5rem]">A simpler way to sell your home</h2>
    </div>
    <div class="mt-10 grid gap-5 sm:grid-cols-2">
      ${reasons
        .map(
          ([ic, title, body]) => `<div class="${cn("group rounded-2xl border border-border bg-card p-7", "shadow-[0_18px_50px_-40px_rgba(14,27,42,0.4)]", "transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_28px_65px_-38px_rgba(14,27,42,0.45)]")}">
        <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/15 transition-colors duration-300 group-hover:bg-primary/15">${icon(ic, "h-5 w-5 text-primary")}</span>
        <h3 class="mt-5 text-[1.05rem] leading-snug">${title}</h3>
        <p class="mt-2 text-[0.94rem] leading-relaxed text-muted-foreground">${body}</p>
      </div>`,
        )
        .join("\n      ")}
    </div>
  </div>
</section>`;

const results = [
  ["badge-check", "Licensed California real estate company"],
  ["map-pin", "Local to the Bay Area"],
  ["heart-handshake", "No obligation, no fees"],
];
const realResults = `
<section class="border-b border-border/70 py-16 md:py-24">
  <div class="${container}">
    <p class="text-[0.68rem] font-medium uppercase tracking-[0.22em] text-muted-foreground">Real results</p>
    <div class="mt-8 grid gap-5 md:grid-cols-3">
      ${results
        .map(([ic, label], i) =>
          fade(
            i * 120,
            "h-full",
            `<div class="${cn("flex h-full flex-col items-center rounded-3xl border border-border bg-card p-8 text-center", "shadow-[0_24px_60px_-46px_rgba(14,27,42,0.55)]", "transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_30px_70px_-40px_rgba(14,27,42,0.5)]")}">
        <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/15">${icon(ic, "h-6 w-6 text-primary")}</span>
        <p class="mt-5 text-[1.15rem] font-semibold leading-snug text-foreground">${label}</p>
      </div>`,
          ),
        )
        .join("\n      ")}
    </div>
  </div>
</section>`;

const promise = `
<section id="promise" class="scroll-mt-20 overflow-hidden bg-foreground py-16 text-primary-foreground md:py-24">
  <div class="${cn(container, "relative mx-auto max-w-3xl text-center")}">
    ${icon("quote", "mx-auto h-14 w-14 text-primary-foreground/20 md:h-16 md:w-16")}
    <p class="mt-6 text-[0.68rem] font-medium uppercase tracking-[0.22em] text-primary-foreground/60">Our promise to you</p>
    <blockquote class="mt-5 text-[1.35rem] leading-[1.45] sm:text-[1.6rem] md:text-[1.8rem]">We treat every homeowner with honesty and respect. You'll get a fair offer, clear answers, and no pressure. And if selling to us isn't right for you, we'll tell you.</blockquote>
    <p class="mt-7 text-sm text-primary-foreground/60">${site.legalName}</p>
  </div>
</section>`;

const finalCta = `
<section class="bg-gradient-to-br from-primary via-primary to-primary/80 py-16 md:py-24">
  <div class="${cn(container, "grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16")}">
    <div class="max-w-lg">
      <h2 class="text-[1.9rem] leading-tight text-primary-foreground md:text-[2.5rem]">Ready to sell? Get your cash offer today.</h2>
      <p class="mt-4 text-[1rem] leading-relaxed text-primary-foreground/85">Tell us a little about the property and we'll reach out with a fair cash offer. No repairs, no fees, no pressure.</p>
      <a href="${site.phoneHref}" class="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-background px-6 text-[1rem] font-semibold text-foreground shadow-lg shadow-foreground/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-background/95">${icon("phone", "h-4 w-4 text-primary")}${site.phone}</a>
    </div>
    ${offerForm("final", "border-0 shadow-[0_34px_80px_-34px_rgba(6,16,28,0.65)]")}
  </div>
</section>`;

const mobileBar = `
<div class="sticky bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur md:hidden">
  <div class="flex items-center gap-2 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3">
    <a href="${site.phoneHref}" class="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-border text-[0.9rem] font-semibold text-foreground">${icon("phone", "h-4 w-4 text-primary")}Call now</a>
    <a href="/#offer" class="inline-flex h-11 flex-[1.2] items-center justify-center rounded-full bg-primary px-4 text-[0.9rem] font-semibold text-primary-foreground shadow-md shadow-primary/25">Get My Cash Offer</a>
  </div>
</div>`;

// ---------- pages ----------
const homeTitle = "Sell Your House for Cash | Believe The Process Ventures | Bay Area";
const homeDesc =
  "We buy homes for cash in any condition. No repairs, no commissions, no stress. Get a fair cash offer from Believe The Process Ventures in the Bay Area.";
const structuredData = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${SITE_URL}/#business`,
  name: site.legalName,
  description: homeDesc,
  url: SITE_URL,
  telephone: "+1-415-770-0722",
  email: site.email,
  slogan: site.tagline,
  address: {
    "@type": "PostalAddress",
    streetAddress: "350 Sansome St, Ste 820",
    addressLocality: "San Francisco",
    addressRegion: "CA",
    postalCode: "94104",
    addressCountry: "US",
  },
  areaServed: [
    { "@type": "AdministrativeArea", name: "San Francisco Bay Area" },
    { "@type": "City", name: "San Jose" },
    { "@type": "City", name: "San Francisco" },
    { "@type": "City", name: "Oakland" },
  ],
};

writeFileSync(
  `${OUT}/index.html`,
  page({
    title: homeTitle,
    description: homeDesc,
    canonical: SITE_URL,
    og: true,
    extraHead: `\n<script type="application/ld+json">${JSON.stringify(structuredData)}</script>`,
    body: [hero, trustStrip, howItWorks, homesWeBuy, whyUs, realResults, promise, finalCta, mobileBar].join("\n"),
  }),
);

const contactBody = `
<section class="py-14 md:py-20">
  <div class="${cn(container, "grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16")}">
    <div class="max-w-md">
      <p class="text-[0.68rem] font-medium uppercase tracking-[0.22em] text-muted-foreground">Contact us</p>
      <h1 class="mt-4 text-[2rem] leading-tight md:text-[2.6rem]">Let's talk</h1>
      <p class="mt-4 text-[1rem] leading-relaxed text-muted-foreground">Buying, selling, or off-market opportunities? Call <a href="${site.phoneHref}" class="font-medium text-foreground underline underline-offset-4">${site.phone}</a> or send us a message.</p>
      <div class="mt-8 space-y-4 text-[0.95rem]">
        <a href="${site.phoneHref}" class="flex items-start gap-3 transition-colors hover:text-primary">${icon("phone", "mt-0.5 h-4 w-4 shrink-0 text-primary")}${site.phone}</a>
        <a href="mailto:${site.email}" class="flex items-start gap-3 break-all transition-colors hover:text-primary">${icon("mail", "mt-0.5 h-4 w-4 shrink-0 text-primary")}${site.email}</a>
        <p class="flex items-start gap-3 text-muted-foreground">${icon("map-pin", "mt-0.5 h-4 w-4 shrink-0 text-primary")}${site.address}</p>
      </div>
    </div>
    <div>${contactForm()}</div>
  </div>
</section>`;
writeFileSync(
  `${OUT}/contact/index.html`,
  page({
    title: "Contact Us | Believe The Process Ventures",
    description:
      "Buying, selling, or off-market opportunities in the Bay Area? Call (415) 770-0722 or send Believe The Process Ventures a message.",
    canonical: `${SITE_URL}/contact`,
    body: contactBody,
  }),
);

const sections = [
  ["What we collect", "When you fill in the offer form or the contact form, we collect the details you enter: your name, phone number, email address, property address, and anything you tell us about the home or your plans. We also receive any message you send us."],
  ["Why we collect it", "We use these details to prepare a cash offer for your property, to answer your questions, and to respond to your enquiry. That's it."],
  ["We do not sell your information", "We do not sell, rent, or trade your personal information. We don't share it with marketing companies."],
  ["Text messages", "If you give us your mobile number and agree to be contacted, we may text you about your inquiry, a property, or real estate services. Message frequency varies. Message and data rates may apply. Reply STOP at any time to opt out or HELP for help. Text-message opt-in data and consent will not be sold or shared with any third parties, including the title and escrow companies mentioned below. Your mobile information will not be shared with third parties for promotional or marketing purposes. See our Text Messaging Terms at https://believetheprocess.com/terms/."],
  ["Who may see it", "Your details are seen by the people at Believe The Process Ventures LLC who work on your enquiry. We may share them with service providers who help us run this website or complete a sale, such as title and escrow companies, but only as needed to do that work."],
  ["Cookies and tracking", "This website does not use advertising cookies or third-party tracking. If that changes, we will update this page."],
  ["How long we keep it", "We keep your details for as long as we need them to handle your enquiry and for our normal business records. You can ask us to delete them at any time."],
  ["Your choices", "You can ask us what information we hold about you, ask us to correct it, or ask us to delete it. Contact us using the details below and we will help."],
  ["Contact us", `Questions about this policy or your information? Call ${site.phone}, email ${site.email}, or write to ${site.legalName}, ${site.address}.`],
];
const privacyBody = `
<section class="py-14 md:py-20">
  <div class="${cn(container, "mx-auto max-w-3xl")}">
    <p class="text-[0.68rem] font-medium uppercase tracking-[0.22em] text-muted-foreground">Legal</p>
    <h1 class="mt-4 text-[2rem] leading-tight md:text-[2.6rem]">Privacy Policy</h1>
    <p class="mt-4 text-[1rem] leading-relaxed text-muted-foreground">This policy explains, in plain English, how ${site.legalName} handles the information you share through this website.</p>
    <div class="mt-10 space-y-8">
      ${sections.map(([h, b]) => `<div>
        <h2 class="text-[1.1rem] leading-snug">${esc(h)}</h2>
        <p class="mt-2 text-[0.96rem] leading-relaxed text-muted-foreground">${esc(b).replace(/&#39;/g, "'")}</p>
      </div>`).join("\n      ")}
    </div>
  </div>
</section>`;
writeFileSync(
  `${OUT}/privacy/index.html`,
  page({
    title: "Privacy Policy | Believe The Process Ventures",
    description:
      "How Believe The Process Ventures LLC collects and uses the name, phone, email and property details you share through this website.",
    canonical: `${SITE_URL}/privacy`,
    body: privacyBody,
  }),
);

// SMS terms page
const smsParas = [
  `${site.legalName} ("Believe The Process") sends text messages, including marketing messages, to people who have inquired about buying, selling, or the value of a home, and who have checked the optional text-message consent box on our website forms. By checking that box and giving us your mobile number, you agree to receive text messages from ${site.legalName} about your inquiry, properties and real estate services at the number provided.`,
  "Consent is not a condition of any purchase or service. Message frequency may vary. Message and data rates may apply. Reply STOP at any time to opt out, or HELP for help. Carriers are not liable for delayed or undelivered messages.",
  "We will not share mobile information with third parties for promotional or marketing purposes. Text-message opt-in data and consent will not be sold or shared with any third parties.",
];
const smsBody = `
<section class="py-14 md:py-20">
  <div class="${cn(container, "mx-auto max-w-3xl")}">
    <p class="text-[0.68rem] font-medium uppercase tracking-[0.22em] text-muted-foreground">Legal</p>
    <h1 class="mt-4 text-[2rem] leading-tight md:text-[2.6rem]">Text Messaging Terms</h1>
    <div class="mt-8 space-y-5">
      ${smsParas.map((t) => `<p class="text-[0.96rem] leading-relaxed text-muted-foreground">${esc(t).replace(/&#39;/g, "'").replace(/&quot;/g, '"')}</p>`).join("\n      ")}
      <p class="text-[0.96rem] leading-relaxed text-muted-foreground"><span class="font-medium text-foreground">Contact:</span> <a href="${site.phoneHref}" class="underline underline-offset-4 hover:text-foreground">${site.phone}</a> or <a href="mailto:${site.email}" class="underline underline-offset-4 hover:text-foreground">${site.email}</a></p>
      <p class="text-[0.96rem] leading-relaxed text-muted-foreground">See our <a href="/privacy/" class="underline underline-offset-4 hover:text-foreground">Privacy Policy</a>.</p>
    </div>
  </div>
</section>`;
writeFileSync(
  `${OUT}/terms/index.html`,
  page({
    title: "Terms | Believe The Process Ventures",
    description: "Terms for receiving text messages from Believe The Process Ventures LLC after you inquire about buying, selling, or the value of a home.",
    canonical: `${SITE_URL}/terms/`,
    body: smsBody,
  }),
);

// 404 (NotFound.jsx)
const notFoundBody = `
<div class="mx-auto flex max-w-lg flex-col items-center gap-4 py-24 text-center">
  <p class="text-6xl font-semibold tracking-tight">404</p>
  <p class="text-muted-foreground">The page you are looking for does not exist.</p>
  <div class="flex gap-2">
    <button type="button" onclick="history.back()" class="${btn({ variant: "outline" })}">Go back</button>
    <a href="/" class="${btn()}">Start over</a>
  </div>
</div>`;
writeFileSync(
  `${OUT}/404.html`,
  page({
    title: "Page not found | Believe The Process Ventures",
    description: "The page you are looking for does not exist.",
    canonical: `${SITE_URL}/`,
    body: notFoundBody,
    layout: false,
  }),
);

writeFileSync(`${OUT}/CNAME`, "believetheprocess.com\n");
console.log("built");
