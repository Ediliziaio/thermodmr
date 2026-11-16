export const priorityPaths = {
  "it": {
    "title": "Finestre e serramenti: prepara la scelta",
    "intro": "Collega il prodotto alla configurazione dell’apertura e alle esigenze dell’edificio. Raccogli dimensioni, prestazioni richieste e informazioni sulla posa prima di confrontare una proposta.",
    "links": [
      {
        "href": "/prodotti-pubblico",
        "title": "Esamina le famiglie di prodotto",
        "description": "Parti dal catalogo e individua i sistemi da approfondire per la tua fornitura."
      },
      {
        "href": "/blog/doppio-vetro-vs-triplo-vetro-quale-scegliere",
        "title": "Confronta doppio e triplo vetro",
        "description": "Distingui caratteristiche della vetratura e condizioni della finestra completa."
      },
      {
        "href": "/contatti",
        "title": "Prepara la richiesta di informazioni",
        "description": "Indica luogo, configurazione e necessità da discutere con il referente."
      }
    ]
  },
  "ro": {
    "title": "Ferestre: pregătește alegerea configurației",
    "intro": "Alege sistemul în funcție de golul de fereastră și de nevoile clădirii. Pregătește dimensiunile, cerințele și informațiile despre montaj înainte de a compara oferta.",
    "links": [
      {
        "href": "/ro/produse",
        "title": "Consultă familiile de produse",
        "description": "Pornește de la catalog și identifică sistemele relevante pentru proiect."
      },
      {
        "href": "/ro/blog/ferestre-fonoizolante-izolare-fonica",
        "title": "Înțelege izolarea fonică",
        "description": "Leagă cerințele de confort acustic de configurație și de informațiile tehnice disponibile."
      },
      {
        "href": "/ro/contact",
        "title": "Pregătește cererea de informații",
        "description": "Indică localitatea, configurația și nevoile pe care vrei să le discuți."
      }
    ]
  }
} as const;
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
export function renderPriorityPaths(lang: "it" | "ro"){ const data=priorityPaths[lang]; return `<section id="percorsi-prioritari" style="max-width:1200px;margin:2rem auto;padding:1.5rem;background:#f8fafc;color:#0f172a;border:1px solid #cbd5e1;border-radius:1rem"><h2 style="color:#0f172a;font-size:1.5rem">${esc(data.title)}</h2><p>${esc(data.intro)}</p><ul>${data.links.map(link=>`<li><a style="color:#0f172a;text-decoration:underline" href="${esc(link.href)}">${esc(link.title)}</a><p>${esc(link.description)}</p></li>`).join("")}</ul></section>`; }
