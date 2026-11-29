import { translations, type Lang } from "../i18n/translations.ts";
import routeData from "../data/publicSnapshotRoutes.json" with { type: "json" };

type Route = { lang: string; kind: string; product?: string };
const routes: Record<string, Route> = routeData.pages;
type Card = { title?: string; name?: string; desc: string; features?: string[] };
type Product = {
  description: string; features: string[];
  specs: { label: string; value: string }[];
  benefits: { title: string; desc: string }[];
  title?: string; titleAccent?: string; mainTitle?: string; mainDesc?: string;
  windowAdvantages?: { title: string; desc: string }[];
};
export type PublicSnapshot = { heading: string; intro: string; html: string };
type PublicPost = { slug: string; lang: string; title: string; description: string };

// The crawler and the interactive site read the SAME public translation data.
// No private dashboard labels, customer data, counters or form state are rendered.
const esc = (value: string) => value.replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]!));
const paragraph = (text: string) => text ? `<p>${esc(text)}</p>` : "";
const list = (items: string[]) => `<ul>${items.map(item => `<li>${esc(item)}</li>`).join("")}</ul>`;
const link = (href: string, text: string) => `<a href="${esc(href)}">${esc(text)}</a>`;
const section = (heading: string, body: string) => `<section><h2>${esc(heading)}</h2>${body}</section>`;
const cards = (items: Card[], paths: string[] = []) => items.map((item, index) => {
  const title = item.title ?? item.name ?? "";
  return `<section><h3>${paths[index] ? link(paths[index], title) : esc(title)}</h3>${paragraph(item.desc)}${item.features ? list(item.features) : ""}</section>`;
}).join("");

export function publicPageSnapshot(path: string, lang: Lang, posts: PublicPost[] = []): PublicSnapshot | null {
  const route = routes[path];
  if (!route || route.lang !== lang) return null;
  const t = translations[lang];
  const ro = lang === "ro";
  const contact = ro ? "/ro/contact" : "/contatti";
  const catalogue = ro ? "/ro/produse" : "/prodotti-pubblico";
  const about = ro ? "/ro/despre-noi" : "/chi-siamo";
  const dealer = ro ? "/ro/devino-distribuitor" : "/diventa-rivenditore";
  const pvcLinks = ro
    ? ["/ro/produse/dmr-confort", "/ro/produse/dmr-domus", "/ro/produse/dmr-passive"]
    : ["/prodotti/dmr-confort", "/prodotti/dmr-domus", "/prodotti/dmr-passive"];
  const otherLinks = ro
    ? ["/ro/produse/usi-intrare", "/ro/produse/casete-rulou", "/ro/produse/jaluzele", "/ro/produse/obloane"]
    : ["/prodotti/portoncini", "/prodotti/cassonetti", "/prodotti/tapparelle", "/prodotti/persiane"];

  if (route.kind === "home") {
    const h = t.home;
    return { heading: `${h.heroTitle} ${h.heroTitleHighlight}`, intro: h.heroDesc, html:
      section(h.chiSiamoTitle, paragraph(h.chiSiamoDesc1) + paragraph(h.chiSiamoDesc2) + link(about, t.nav.chiSiamo)) +
      section(h.prodottiTitle, cards(t.prodottiPubblico.pvcModels, pvcLinks) + cards(t.prodottiPubblico.otherProducts, otherLinks) + link(catalogue, t.cta.scopriIProdotti)) +
      section(h.percheThermoTitle, paragraph(h.percheThermoDesc) + cards(h.benefits)) +
      section(h.qualitaTitle, cards(h.qualitaItems)) +
      section(h.trovaDealerTitle, paragraph(h.trovaDealerDesc) + link(contact, t.cta.trovaDealerBtn)) +
      section(h.becomeTitle, paragraph(h.becomeDesc) + list(h.becomePerks) + link(dealer, t.cta.diventaRivenditore)),
    };
  }
  if (route.kind === "catalogue") {
    const c = t.prodottiPubblico;
    return { heading: `${c.heroTitle} ${c.heroTitleHighlight}`, intro: c.heroDesc, html:
      section(c.gammaTitle, paragraph(c.gammaDesc) + cards(c.pvcModels, pvcLinks)) +
      section(c.complementiTitle, paragraph(c.complementiDesc) + cards(c.otherProducts, otherLinks)) +
      section(c.ctaTitle, paragraph(c.ctaDesc) + link(contact, t.cta.richiediPreventivo)),
    };
  }
  if (route.kind === "about") {
    const a = t.chiSiamo;
    return { heading: `${a.heroTitle} ${a.heroTitleHighlight}`, intro: a.heroDesc, html:
      section(a.storiaTitle, paragraph(a.storiaP1) + paragraph(a.storiaP2) + paragraph(a.storiaP3)) +
      section(a.valoriTitle, cards(a.values)) +
      section(a.trovaDealerTitle, paragraph(a.trovaDealerDesc) + link(contact, t.cta.trovaDealerBtn)) +
      section(a.becomeTitle, paragraph(a.becomeDesc) + list(a.becomePerks) + link(dealer, t.cta.diventaRivenditore)),
    };
  }
  if (route.kind === "advantages") {
    const a = t.vantaggi;
    return { heading: a.heroTitle, intro: a.heroDesc, html:
      a.mainAdvantages.map(item => section(item.title, paragraph(`${item.metric} ${item.metricLabel}`) + paragraph(item.desc))).join("") +
      section(a.extraTitle, cards(a.extraAdvantages)) +
      section(a.ctaTitle, paragraph(a.ctaDesc) + link(contact, t.cta.richiediPreventivo)),
    };
  }
  if (route.kind === "guarantees") {
    const g = t.garanzie;
    return { heading: `${g.heroTitle} ${g.heroTitleHighlight}`, intro: g.heroDesc, html:
      g.guarantees.map(item => section(item.title, paragraph(item.desc) + list(item.details))).join("") +
      section(g.ctaTitle, paragraph(g.ctaDesc) + link(contact, t.cta.richiediContratto)),
    };
  }
  if (route.kind === "contact") {
    const c = t.contatti;
    return { heading: `${c.heroTitle} ${c.heroTitleHighlight}`, intro: c.heroDesc, html:
      section(c.infoTitle, `<dl><dt>${esc(c.telefonoLabel)}</dt><dd>${link("tel:" + c.telefono.replace(/[^+\d]/g, ""), c.telefono)}</dd><dt>${esc(c.indirizzoLabel)}</dt><dd>${esc(c.indirizzoVal)}</dd><dt>${esc(c.orariLabel)}</dt><dd>${esc(c.orariVal)}</dd></dl>` + paragraph(c.responseNote)) +
      link(catalogue, t.cta.scopriIProdotti) + " · " + link(dealer, t.cta.diventaRivenditore),
    };
  }
  if (route.kind === "dealer") {
    const d = t.diventaRivenditore;
    return { heading: d.heroTitle, intro: d.heroDesc, html:
      section(d.vantaggiTitle, paragraph(d.vantaggiDesc) + cards(d.benefits)) +
      section(d.stepsTitle, d.steps.map(item => `<section><h3>${esc(item.step)}. ${esc(item.title)}</h3>${paragraph(item.desc)}</section>`).join("")) +
      section(d.ctaTitle, paragraph(d.ctaDesc) + list(d.ctaPerks) + link(contact, t.cta.candidatiOra)),
    };
  }
  if (route.kind === "blog") {
    return { heading: "Blog ThermoDMR", intro: ro ? "Ghiduri despre ferestre, izolare și alegerea produselor." : "Guide su finestre, isolamento e scelta dei prodotti.", html:
      posts.filter(post => post.lang === lang).map(post => `<section><h2>${link(`${ro ? "/ro" : ""}/blog/${post.slug}`, post.title)}</h2>${paragraph(post.description)}</section>`).join(""),
    };
  }
  if (route.kind === "product") {
    const productEntries: Record<string, Product> = {
      dmrConfort: t.products.dmrConfort, dmrDomus: t.products.dmrDomus, dmrPassive: t.products.dmrPassive,
      tapparelle: t.products.tapparelle, portoncini: t.products.portoncini,
      cassonetti: t.products.cassonetti, persiane: t.products.persiane,
    };
    const product = productEntries[route.product ?? ""];
    if (!product) return null;
    const modelNames: Record<string, string> = { dmrConfort: "DMR Confort", dmrDomus: "DMR Domus", dmrPassive: "DMR Passive" };
    const heading = [product.title, product.titleAccent].filter(Boolean).join(" ") || modelNames[route.product ?? ""];
    const specHeading = t.products.specificheTecniche;
    return { heading, intro: product.description, html:
      section(t.products.caratteristichePrincipali, list(product.features)) +
      (product.mainTitle ? section(product.mainTitle, paragraph(product.mainDesc ?? "")) : "") +
      section(specHeading, `<table><caption>${esc(specHeading)}</caption><tbody>${product.specs.map(spec => `<tr><th scope="row">${esc(spec.label)}</th><td>${esc(spec.value)}</td></tr>`).join("")}</tbody></table>`) +
      section(t.products.vantaggiChiave, cards(product.windowAdvantages ?? product.benefits)) +
      (product.windowAdvantages ? cards(product.benefits) : "") +
      link(contact, t.cta.richiediPreventivo) + " · " + link(catalogue, t.cta.scopriIProdotti),
    };
  }
  return null;
}
