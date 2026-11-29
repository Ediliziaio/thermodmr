import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { publicPageSnapshot } from '../src/lib/publicPageSnapshot.ts';
import { translations } from '../src/i18n/translations.ts';
import { allBlogPosts } from '../src/data/blogPosts.ts';

const config = JSON.parse(fs.readFileSync(new URL('../src/data/publicSnapshotRoutes.json', import.meta.url), 'utf8'));
const middleware = fs.readFileSync(new URL('../functions/_middleware.ts', import.meta.url), 'utf8');
const canonicalPaths = new Set([...middleware.matchAll(/^  "(\/[^\"]*)": \{/gm)].map(m => m[1]));

test('all 30 public pages have meaningful localized initial content and valid public links', () => {
  assert.equal(Object.keys(config.pages).length, 30);
  for (const [path, route] of Object.entries(config.pages)) {
    const result = publicPageSnapshot(path, route.lang, allBlogPosts);
    assert.ok(result?.heading, path);
    assert.ok(result?.intro, path);
    assert.ok(result?.html, path);
    assert.doesNotMatch(result.heading + result.intro + result.html, /undefined|\[object Object\]|<script\b/i, path);
    for (const [, href] of result.html.matchAll(/href="(\/[^\"]*)"/g)) {
      assert.ok(canonicalPaths.has(href), `${path} links to unknown ${href}`);
    }
    assert.equal(publicPageSnapshot(path, route.lang === 'it' ? 'ro' : 'it', allBlogPosts), null);
  }
});

test('catalogues contain all seven actual product links and existing client descriptions', () => {
  for (const lang of ['it', 'ro']) {
    const path = lang === 'it' ? '/prodotti-pubblico' : '/ro/produse';
    const result = publicPageSnapshot(path, lang, allBlogPosts);
    assert.equal((result.html.match(/<h3><a href=/g) || []).length, 7);
    assert.ok(result.html.includes(translations[lang].prodottiPubblico.pvcModels[0].desc));
    assert.ok(result.html.includes(lang === 'it' ? '/prodotti/tapparelle' : '/ro/produse/jaluzele'));
  }
  assert.equal(publicPageSnapshot('/prodotti/tapparelle', 'it').heading, 'Tapparelle');
  assert.equal(publicPageSnapshot('/ro/produse/jaluzele', 'ro').heading, 'Jaluzele Rulante');
});

test('blog archives expose only the 15 published articles in the requested language', () => {
  for (const lang of ['it', 'ro']) {
    const html = publicPageSnapshot(lang === 'it' ? '/blog' : '/ro/blog', lang, allBlogPosts).html;
    assert.equal((html.match(/<h2>/g) || []).length, 15);
    assert.equal((html.match(/href="\/ro\/blog\//g) || []).length, lang === 'ro' ? 15 : 0);
  }
});

test('unknown routes, articles and private application routes are never rendered by the static page snapshot', () => {
  for (const path of ['/app', '/dashboard', '/ordini', '/auth', '/login', '/not-a-public-page', '/blog/' + allBlogPosts[0].slug]) {
    assert.equal(publicPageSnapshot(path, 'it', allBlogPosts), null, path);
  }
});

test('changed-page sitemap dates are fixed source dates and blog publication dates are preserved', () => {
  const sitemap = fs.readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
  for (const path of Object.keys(config.pages)) {
    assert.ok(sitemap.includes(`<loc>https://thermodmr.com${path}</loc>`));
  }
  assert.equal((sitemap.match(new RegExp(`<lastmod>${config.updatedAt}</lastmod>`, 'g')) || []).length, 30);
  for (const post of allBlogPosts) {
    const path = `${post.lang === 'ro' ? '/ro' : ''}/blog/${post.slug}`;
    const block = sitemap.split(`<loc>https://thermodmr.com${path}</loc>`)[1]?.split('</url>')[0];
    assert.ok(block?.includes(`<lastmod>${post.date}</lastmod>`), path);
  }
});
