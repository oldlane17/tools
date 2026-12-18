#!/usr/bin/env node
/**
 * scripts/build.mjs — Static Site Generator for tools.oldlane17.com
 * ================================================================
 * Generates all HTML pages, structure partials, JSON-LD schemas,
 * sitemap.xml, llms.txt, and copies static assets into dist/.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import hljs from 'highlight.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const DIST = path.join(ROOT, 'dist');
const PUBLIC = path.join(ROOT, 'public');
const TMPL = path.join(ROOT, 'templates');
const DATA = path.join(ROOT, 'data');
const CONFIG = path.join(ROOT, 'config');
const CSS_DIR = path.join(ROOT, 'css');

const site = JSON.parse(fs.readFileSync(path.join(CONFIG, 'site.json'), 'utf8'));
const tools = JSON.parse(fs.readFileSync(path.join(DATA, 'tools.json'), 'utf8'));
const categories = JSON.parse(fs.readFileSync(path.join(DATA, 'categories.json'), 'utf8'));
const promos = JSON.parse(fs.readFileSync(path.join(DATA, 'promo.json'), 'utf8'));

const categoryMap = Object.fromEntries(categories.map(c => [c.slug, c]));
const toolMap = Object.fromEntries(tools.map(t => [t.slug, t]));

// Clean Lucide-style SVG icons (replaces all emojis)
const ICONS = {
  dna: '<svg viewBox="0 0 24 24"><path d="M2 15c6.667-6 13.333 0 20-6"/><path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993"/><path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993"/><path d="m17 6-2.5-2.5"/><path d="m14 8-1-1"/><path d="m7 18 2.5 2.5"/><path d="m3.5 14.5.5.5"/><path d="m20 9 .5.5"/><path d="m6.5 12.5 1 1"/><path d="m16.5 10.5 1 1"/><path d="m10 16 1.5 1.5"/></svg>',
  box: '<svg viewBox="0 0 24 24"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
  table: '<svg viewBox="0 0 24 24"><path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/></svg>',
  image: '<svg viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
  type: '<svg viewBox="0 0 24 24"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/></svg>',
  binary: '<svg viewBox="0 0 24 24"><rect x="14" y="14" width="4" height="6" rx="2"/><rect x="6" y="4" width="4" height="6" rx="2"/><path d="M6 20h4"/><path d="M14 10h4"/><path d="M6 14h2v6"/><path d="M14 4h2v6"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  key: '<svg viewBox="0 0 24 24"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>',
  ruler: '<svg viewBox="0 0 24 24"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/></svg>',
  palette: '<svg viewBox="0 0 24 24"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
  layers: '<svg viewBox="0 0 24 24"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>',
  gamepad: '<svg viewBox="0 0 24 24"><line x1="6" x2="10" y1="12" y2="12"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="15" x2="15.01" y1="13" y2="13"/><line x1="18" x2="18.01" y1="11" y2="11"/><rect width="20" height="12" x="2" y="6" rx="2"/></svg>',
  swap: '<svg viewBox="0 0 24 24"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  code: '<svg viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  play: '<svg viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
  terminal: '<svg viewBox="0 0 24 24"><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>',
  "file-text": '<svg viewBox="0 0 24 24"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>',
  sparkles: '<svg viewBox="0 0 24 24"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  "qr-code": '<svg viewBox="0 0 24 24"><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/></svg>',
  regex: '<svg viewBox="0 0 24 24"><path d="M17 3v10"/><path d="m12.67 5.5 8.66 5"/><path d="m12.67 10.5 8.66-5"/><path d="M9 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2z"/></svg>'
};

function getIconSvg(name) {
  return ICONS[name] || ICONS.code;
}

function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

function write(relPath, content) {
  const fullPath = path.join(DIST, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
}

function getTmpl(name) {
  return fs.readFileSync(path.join(TMPL, name), 'utf8');
}

function getLogoBannerSvg(cls = 'nav-logo-svg nav-logo-desktop') {
  const p = path.join(PUBLIC, 'assets', 'logos', 'logo_banner.svg');
  if (!fs.existsSync(p)) return '';
  return fs.readFileSync(p, 'utf8')
    .replace(/<\?xml[\s\S]*?\?>/i, '')
    .replace(/<!DOCTYPE[\s\S]*?>/i, '')
    .replace('<svg ', `<svg class="${cls}" `)
    .replace(/width="[^"]*"/i, '')
    .replace(/height="[^"]*"/i, '');
}

function getLogoSvg(cls = 'nav-logo-svg nav-logo-mobile') {
  const p = path.join(PUBLIC, 'assets', 'logos', 'logo.svg');
  if (!fs.existsSync(p)) return '';
  return fs.readFileSync(p, 'utf8')
    .replace(/<\?xml[\s\S]*?\?>/i, '')
    .replace(/<!DOCTYPE[\s\S]*?>/i, '')
    .replace('<svg ', `<svg class="${cls}" `)
    .replace(/width="[^"]*"/i, '')
    .replace(/height="[^"]*"/i, '');
}

function generateStructure() {
  const year = new Date().getFullYear();
  let header = getTmpl('header.html');
  header = header.replaceAll('{{resourcesBase}}', site.resourcesBase);
  header = header.replaceAll('{{logoBannerSvg}}', getLogoBannerSvg());
  header = header.replaceAll('{{logoSvg}}', getLogoSvg());

  const menuLinks = (site.menu || []).map(m =>
    `    <a href="${esc(m.href)}">${esc(m.label)}</a>`
  ).join('\n');
  header = header.replace(/\{\{#each menu\}\}[\s\S]*?\{\{\/each\}\}/, menuLinks);

  write('structure/header.html', header);

  let footer = getTmpl('footer.html');
  footer = footer.replaceAll('{{year}}', String(year));
  footer = footer.replaceAll('{{resourcesBase}}', site.resourcesBase);
  write('structure/footer.html', footer);

  write('structure/messages.html', getTmpl('messages.html'));

  console.log('  [ok] Generated /structure/header.html, footer.html, and messages.html');
}

function getPromoForSlug(slug) {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash << 5) - hash + slug.charCodeAt(i);
    hash |= 0;
  }
  const idx = Math.abs(hash) % promos.length;
  return promos[idx];
}

function renderPromoCard(promo) {
  return `
    <div class="promo-card">
      <div class="promo-content">
        <span class="tool-title-icon" aria-hidden="true">${getIconSvg(promo.icon)}</span>
        <div class="promo-info">
          <h3>${esc(promo.title)}</h3>
          <p>${esc(promo.text)}</p>
        </div>
      </div>
      <div class="promo-cta">
        <a href="${esc(promo.url)}" class="btn btn-secondary" target="_blank" rel="noopener">Visit &rarr;</a>
      </div>
    </div>
  `;
}

function renderPage({
  title,
  description,
  canonicalUrl,
  content,
  keywords = '',
  robots = 'index, follow',
  jsonLd = null,
  toolScript = null,
  bodyAttrs = ''
}) {
  let base = getTmpl('base.html');

  if (site.gtmId) {
    base = base.replaceAll('{{gtmId}}', esc(site.gtmId));
    base = base.replace(/\{\{#if gtmId\}\}([\s\S]*?)\{\{\/if\}\}/g, '$1');
  } else {
    base = base.replace(/\{\{#if gtmId\}\}[\s\S]*?\{\{\/if\}\}/g, '');
  }

  base = base.replaceAll('{{title}}', esc(title));
  base = base.replaceAll('{{description}}', esc(description));
  base = base.replaceAll('{{robots}}', esc(robots));
  base = base.replaceAll('{{canonicalUrl}}', esc(canonicalUrl));
  base = base.replaceAll('{{ogType}}', 'website');
  base = base.replaceAll('{{ogImage}}', `${site.resourcesBase}/branding/favicon.png`);
  base = base.replaceAll('{{resourcesBase}}', site.resourcesBase);
  base = base.replaceAll('{{content}}', content);

  if (keywords) {
    base = base.replace(/\{\{#if keywords\}\}([\s\S]*?)\{\{\/if\}\}/, `<meta name="keywords" content="${esc(keywords)}">`);
  } else {
    base = base.replace(/\{\{#if keywords\}\}[\s\S]*?\{\{\/if\}\}/, '');
  }

  if (bodyAttrs) {
    base = base.replace(/\{\{#if bodyAttrs\}\}([\s\S]*?)\{\{\/if\}\}/, bodyAttrs);
  } else {
    base = base.replace(/\{\{#if bodyAttrs\}\}[\s\S]*?\{\{\/if\}\}/, '');
  }

  if (toolScript) {
    base = base.replace(/\{\{#if toolScript\}\}([\s\S]*?)\{\{\/if\}\}/, `<script src="${toolScript}" defer></script>`);
  } else {
    base = base.replace(/\{\{#if toolScript\}\}[\s\S]*?\{\{\/if\}\}/, '');
  }

  if (jsonLd) {
    base = base.replace(
      /\{\{#if jsonLd\}\}([\s\S]*?)\{\{\/if\}\}/,
      `<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n</script>`
    );
  } else {
    base = base.replace(/\{\{#if jsonLd\}\}[\s\S]*?\{\{\/if\}\}/, '');
  }

  return base;
}

function generateHome() {
  let homeTmpl = getTmpl('home.html');

  const catHtml = categories.map(c => `
    <a href="/category/${c.slug}/" class="category-chip">${esc(c.name)}</a>
  `).join('');
  homeTmpl = homeTmpl.replace(/\{\{#each categories\}\}[\s\S]*?\{\{\/each\}\}/, catHtml);
  homeTmpl = homeTmpl.replace('{{totalToolsCount}}', String(tools.length));

  const toolsHtml = tools.map(t => {
    const cat = categoryMap[t.category] || { name: t.category };
    const typeLabel = t.type === 'external' ? 'External App' : 'Instant Tool';
    return `
      <a href="/tools/${t.slug}/" class="tool-card" data-title="${esc(t.name)}" data-keywords="${esc((t.keywords || []).join(' '))}" data-desc="${esc(t.short)}" data-category="${esc(t.category)}">
        <div class="tool-card-header">
          <span class="tool-card-icon" aria-hidden="true">${getIconSvg(t.icon)}</span>
          <h2 class="tool-card-title">${esc(t.name)}</h2>
        </div>
        <p class="tool-card-desc">${esc(t.short)}</p>
        <div class="tool-card-footer">
          <span class="category-chip" style="font-size:0.75rem;padding:0.15rem 0.5rem">${esc(cat.name)}</span>
          <span class="tool-type-badge ${t.type}">${typeLabel}</span>
        </div>
      </a>
    `;
  }).join('');
  homeTmpl = homeTmpl.replace(/\{\{#each tools\}\}[\s\S]*?\{\{\/each\}\}/, toolsHtml);

  const promo = promos[0];
  homeTmpl = homeTmpl.replace('{{{promoCard}}}', renderPromoCard(promo));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        'name': site.name,
        'url': `${site.url}/`,
        'description': site.description,
        'publisher': {
          '@type': 'Organization',
          'name': 'Old Lane 17',
          'url': site.mainSiteUrl,
          'logo': {
            '@type': 'ImageObject',
            'url': `${site.resourcesBase}/branding/favicon.png`
          }
        }
      },
      {
        '@type': 'ItemList',
        'name': 'Online Developer Tools & Converters',
        'numberOfItems': tools.length,
        'itemListElement': tools.map((t, i) => ({
          '@type': 'ListItem',
          'position': i + 1,
          'name': t.name,
          'url': `${site.url}/tools/${t.slug}/`
        }))
      }
    ]
  };

  const allKeywords = Array.from(new Set(tools.flatMap(t => t.keywords || []))).slice(0, 18).join(', ');

  const html = renderPage({
    title: `${site.name} – Free Online Developer Tools & Converters`,
    description: site.description,
    keywords: allKeywords,
    canonicalUrl: `${site.url}/`,
    content: homeTmpl,
    jsonLd
  });

  write('index.html', html);
  console.log('  [ok] Generated index.html');
}

function generateCategories() {
  const catTmpl = getTmpl('category.html');

  for (const cat of categories) {
    const catTools = tools.filter(t => t.category === cat.slug);
    let content = catTmpl;

    content = content.replaceAll('{{category.name}}', esc(cat.name));
    content = content.replaceAll('{{{category.iconSvg}}}', getIconSvg(cat.icon));
    content = content.replaceAll('{{category.short}}', esc(cat.short));
    content = content.replaceAll('{{category.slug}}', cat.slug);

    const allCatHtml = categories.map(c => `
      <a href="/category/${c.slug}/" class="category-chip ${c.slug === cat.slug ? 'active' : ''}">${esc(c.name)}</a>
    `).join('');
    content = content.replace(/\{\{#each allCategories\}\}[\s\S]*?\{\{\/each\}\}/, allCatHtml);

    const toolsHtml = catTools.map(t => {
      const typeLabel = t.type === 'external' ? 'External App' : 'Instant Tool';
      return `
        <a href="/tools/${t.slug}/" class="tool-card">
          <div class="tool-card-header">
            <span class="tool-card-icon" aria-hidden="true">${getIconSvg(t.icon)}</span>
            <h2 class="tool-card-title">${esc(t.name)}</h2>
          </div>
          <p class="tool-card-desc">${esc(t.short)}</p>
          <div class="tool-card-footer">
            <span class="tool-type-badge ${t.type}">${typeLabel}</span>
            <span>Open tool &rarr;</span>
          </div>
        </a>
      `;
    }).join('');
    content = content.replace(/\{\{#each categoryTools\}\}[\s\S]*?\{\{\/each\}\}/, toolsHtml);

    const promo = getPromoForSlug(cat.slug);
    content = content.replace('{{{promoCard}}}', renderPromoCard(promo));

    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          'name': `${cat.name} – ${site.name}`,
          'description': cat.short,
          'url': `${site.url}/category/${cat.slug}/`
        },
        {
          '@type': 'BreadcrumbList',
          'itemListElement': [
            { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': `${site.url}/` },
            { '@type': 'ListItem', 'position': 2, 'name': cat.name, 'item': `${site.url}/category/${cat.slug}/` }
          ]
        },
        {
          '@type': 'ItemList',
          'name': cat.name,
          'numberOfItems': catTools.length,
          'itemListElement': catTools.map((t, i) => ({
            '@type': 'ListItem',
            'position': i + 1,
            'name': t.name,
            'url': `${site.url}/tools/${t.slug}/`
          }))
        }
      ]
    };

    const catKeywords = Array.from(new Set(catTools.flatMap(t => t.keywords || []))).join(', ');

    const html = renderPage({
      title: `${cat.name} – Free Online Tools | ${site.name}`,
      description: cat.short,
      keywords: catKeywords,
      canonicalUrl: `${site.url}/category/${cat.slug}/`,
      content,
      jsonLd
    });

    write(`category/${cat.slug}/index.html`, html);
  }
  console.log(`  [ok] Generated ${categories.length} category pages`);
}

function generateTools() {
  const internalTmpl = getTmpl('tool.html');
  const externalTmpl = getTmpl('external-tool.html');

  for (const tool of tools) {
    const isExternal = tool.type === 'external';
    let content = isExternal ? externalTmpl : internalTmpl;
    const cat = categoryMap[tool.category] || { name: tool.category };

    content = content.replaceAll('{{tool.name}}', esc(tool.name));
    content = content.replaceAll('{{{tool.iconSvg}}}', getIconSvg(tool.icon));
    content = content.replaceAll('{{tool.short}}', esc(tool.short));
    content = content.replaceAll('{{tool.description}}', esc(tool.description));
    content = content.replaceAll('{{tool.category}}', tool.category);
    content = content.replaceAll('{{categoryName}}', esc(cat.name));
    content = content.replaceAll('{{tool.slug}}', tool.slug);

    if (isExternal) {
      content = content.replaceAll('{{tool.url}}', esc(tool.url));
      content = content.replaceAll('{{tool.externalHost}}', esc(tool.externalHost || ''));
      const featuresHtml = (tool.features || []).map(f => `<li>${esc(f)}</li>`).join('');
      content = content.replace(/\{\{#each tool\.features\}\}[\s\S]*?\{\{\/each\}\}/, featuresHtml);
      content = content.replace(/\{\{#if tool\.features\}\}([\s\S]*?)\{\{\/if\}\}/, '$1');
    } else {
      const widgetPath = path.join(TMPL, 'widgets', `${tool.slug}.html`);
      const widgetHtml = fs.existsSync(widgetPath) ? fs.readFileSync(widgetPath, 'utf8') : '<p>Tool widget loading...</p>';
      content = content.replace('{{{widgetHtml}}}', widgetHtml);

      if (tool.python && tool.python.enabled) {
        content = content.replaceAll('{{tool.python.difficulty}}', esc(tool.python.difficulty));
        content = content.replaceAll('{{tool.python.intro}}', esc(tool.python.intro));
        content = content.replaceAll('{{tool.python.tip}}', esc(tool.python.tip));
        content = content.replaceAll('{{tool.python.file}}', esc(tool.python.file));
        content = content.replaceAll('{{{tool.python.exampleInput}}}', esc(tool.python.exampleInput));
        content = content.replaceAll('{{{tool.python.exampleOutput}}}', esc(tool.python.exampleOutput));

        const snippetFile = path.join(ROOT, tool.python.file);
        const rawPython = fs.existsSync(snippetFile) ? fs.readFileSync(snippetFile, 'utf8') : '# Python snippet';
        const highlighted = hljs.highlight(rawPython, { language: 'python' }).value;
        content = content.replace('{{{pythonCodeHighlighted}}}', highlighted);

        content = content.replace(/\{\{#if tool\.python\.enabled\}\}([\s\S]*)\{\{\/if\}\}/, '$1');
        if (tool.python.exampleInput) {
          content = content.replace(/\{\{#if tool\.python\.exampleInput\}\}([\s\S]*?)\{\{\/if\}\}/, '$1');
        } else {
          content = content.replace(/\{\{#if tool\.python\.exampleInput\}\}[\s\S]*?\{\{\/if\}\}/, '');
        }
      } else {
        content = content.replace(/\{\{#if tool\.python\.enabled\}\}[\s\S]*\{\{\/if\}\}/, '');
      }
    }

    const howToHtml = (tool.howTo || []).map(step => `
      <li>
        <strong>${esc(step.title)}:</strong> ${esc(step.text)}
      </li>
    `).join('');
    content = content.replace(/\{\{#each tool\.howTo\}\}[\s\S]*?\{\{\/each\}\}/, howToHtml);

    const faqHtml = (tool.faq || []).map(f => `
      <div class="faq-item">
        <h3 class="faq-question">${esc(f.q)}</h3>
        <p class="faq-answer">${esc(f.a)}</p>
      </div>
    `).join('');
    content = content.replace(/\{\{#each tool\.faq\}\}[\s\S]*?\{\{\/each\}\}/, faqHtml);

    const relatedList = (tool.related || []).map(relSlug => toolMap[relSlug]).filter(Boolean).slice(0, 4);
    const relatedHtml = relatedList.map(rel => {
      const relCat = categoryMap[rel.category] || { name: rel.category };
      const typeLabel = rel.type === 'external' ? 'External App' : 'Instant Tool';
      return `
        <a href="/tools/${rel.slug}/" class="tool-card">
          <div class="tool-card-header">
            <span class="tool-card-icon" aria-hidden="true">${getIconSvg(rel.icon)}</span>
            <h3 class="tool-card-title">${esc(rel.name)}</h3>
          </div>
          <p class="tool-card-desc">${esc(rel.short)}</p>
          <div class="tool-card-footer">
            <span class="category-chip" style="font-size:0.75rem;padding:0.15rem 0.5rem">${esc(relCat.name)}</span>
            <span class="tool-type-badge ${rel.type}">${typeLabel}</span>
          </div>
        </a>
      `;
    }).join('');
    content = content.replace(/\{\{#each relatedTools\}\}[\s\S]*?\{\{\/each\}\}/, relatedHtml);

    const promo = getPromoForSlug(tool.slug);
    content = content.replace('{{{promoCard}}}', renderPromoCard(promo));

    const jsonLdGraph = [
      {
        '@type': 'WebApplication',
        'name': tool.name,
        'description': tool.description,
        'applicationCategory': 'UtilitiesApplication',
        'operatingSystem': 'Any',
        'browserRequirements': 'Requires JavaScript',
        'url': `${site.url}/tools/${tool.slug}/`,
        'datePublished': tool.datePublished || '2026-11-15',
        'dateModified': tool.dateModified || '2026-11-15',
        'author': {
          '@type': 'Organization',
          'name': 'Old Lane 17',
          'url': site.mainSiteUrl
        },
        'offers': {
          '@type': 'Offer',
          'price': '0',
          'priceCurrency': 'USD'
        }
      },
      {
        '@type': 'BreadcrumbList',
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': `${site.url}/` },
          { '@type': 'ListItem', 'position': 2, 'name': cat.name, 'item': `${site.url}/category/${tool.category}/` },
          { '@type': 'ListItem', 'position': 3, 'name': tool.name, 'item': `${site.url}/tools/${tool.slug}/` }
        ]
      }
    ];

    if (tool.faq && tool.faq.length > 0) {
      jsonLdGraph.push({
        '@type': 'FAQPage',
        'mainEntity': tool.faq.map(f => ({
          '@type': 'Question',
          'name': f.q,
          'acceptedAnswer': {
            '@type': 'Answer',
            'text': f.a
          }
        }))
      });
    }

    if (tool.howTo && tool.howTo.length > 0) {
      jsonLdGraph.push({
        '@type': 'HowTo',
        'name': `How to use ${tool.name}`,
        'step': tool.howTo.map((h, i) => ({
          '@type': 'HowToStep',
          'position': i + 1,
          'name': h.title,
          'text': h.text
        }))
      });
    }

    if (tool.python && tool.python.enabled) {
      jsonLdGraph.push({
        '@type': 'SoftwareSourceCode',
        'name': `${tool.name} in Python`,
        'programmingLanguage': 'Python',
        'codeSampleType': 'snippet',
        'codeRepository': site.repoUrl
      });
    }

    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': jsonLdGraph
    };

    const toolScript = isExternal ? null : `/assets/js/tools/${tool.slug}.js`;
    const bodyAttrs = tool.videoSlider ? 'data-videoslider="true"' : '';

    const html = renderPage({
      title: `${tool.name} – Free Online Tool | ${site.name}`,
      description: tool.description,
      keywords: (tool.keywords || []).join(', '),
      canonicalUrl: `${site.url}/tools/${tool.slug}/`,
      content,
      jsonLd,
      toolScript,
      bodyAttrs
    });

    write(`tools/${tool.slug}/index.html`, html);
  }
  console.log(`  [ok] Generated ${tools.length} tool pages`);
}

function generateLegalPages() {
  const legalTmpl = getTmpl('legal.html');

  const privacyContent = `
    <p>Last updated: December 18, 2026</p>
    <h2>1. Data Privacy Principles</h2>
    <p>
      At <strong>Old Lane 17 Tools</strong> (<code>tools.oldlane17.com</code>), your privacy is our top priority.
      All client-side converters, encoders, hash generators, and file transformation tools execute entirely within
      your web browser via JavaScript and the HTML5 Canvas / Web Crypto APIs.
    </p>
    <p>
      <strong>Your data never leaves your device:</strong> We do not upload, transmit, store, or log your inputs,
      text strings, uploaded images, documents, or processed outputs on our servers.
    </p>

    <h2>2. Cookies, Consent &amp; Analytics</h2>
    <p>
      Cookie preferences and consent are managed consistently across Old Lane 17 via Google Tag Manager and Google Consent Mode v2.
      You can review or adjust your preferences at any time via the <strong>Cookie Settings</strong> link in the footer.
    </p>

    <h2>3. External Links &amp; Open Source</h2>
    <p>
      Some tools link to external sister projects within the Old Lane 17 ecosystem (e.g. <code>www.oldlane17.com</code>, <code>vectorcutter.com</code>).
      The source code for this tools platform is available on <a href="${esc(site.repoUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>.
    </p>
  `;

  const privacyHtml = renderPage({
    title: `Privacy Policy – ${site.name}`,
    description: 'Privacy Policy for Old Lane 17 Tools. 100% in-browser processing, zero data logging.',
    canonicalUrl: `${site.url}/privacy/`,
    content: legalTmpl.replaceAll('{{pageTitle}}', 'Privacy Policy').replace('{{{pageContent}}}', privacyContent)
  });
  write('privacy/index.html', privacyHtml);

  const imprintContent = `
    <h2>Information according to § 5 TMG / Swiss Law</h2>
    <p>
      <strong>Old Lane 17</strong><br>
      Website: <a href="https://www.oldlane17.com">www.oldlane17.com</a><br>
      Tools: <a href="https://tools.oldlane17.com">tools.oldlane17.com</a><br>
      Source Code: <a href="${esc(site.repoUrl)}" target="_blank" rel="noopener noreferrer">${esc(site.repoUrl)}</a><br>
      Email: <a href="mailto:contact@oldlane17.com">contact@oldlane17.com</a>
    </p>

    <h2>Disclaimer</h2>
    <p>
      The tools and contents on this site are provided free of charge "as is" without warranty of any kind.
      While we strive for absolute accuracy in our conversion algorithms and cryptographic implementations,
      users should verify mission-critical calculations.
    </p>
  `;

  const imprintHtml = renderPage({
    title: `Legal Notice & Imprint – ${site.name}`,
    description: 'Legal Notice and Imprint for Old Lane 17 Tools.',
    canonicalUrl: `${site.url}/legal-notice/`,
    content: legalTmpl.replaceAll('{{pageTitle}}', 'Legal Notice & Imprint').replace('{{{pageContent}}}', imprintContent)
  });
  write('legal-notice/index.html', imprintHtml);

  const notFoundHtml = renderPage({
    title: `Page Not Found (404) – ${site.name}`,
    description: 'The requested tool or page was not found.',
    robots: 'noindex, follow',
    canonicalUrl: `${site.url}/404.html`,
    content: getTmpl('404.html')
  });
  write('404.html', notFoundHtml);

  console.log('  [ok] Generated /privacy/, /legal-notice/, and /404.html');
}

function generateSitemap() {
  const today = new Date().toISOString().split('T')[0];
  const urls = [
    { loc: `${site.url}/`, priority: '1.0', changefreq: 'weekly' },
    ...categories.map(c => ({ loc: `${site.url}/category/${c.slug}/`, priority: '0.8', changefreq: 'weekly' })),
    ...tools.map(t => ({ loc: `${site.url}/tools/${t.slug}/`, priority: '0.9', changefreq: 'monthly', lastmod: t.dateModified || today })),
    { loc: `${site.url}/privacy/`, priority: '0.3', changefreq: 'yearly' },
    { loc: `${site.url}/legal-notice/`, priority: '0.3', changefreq: 'yearly' }
  ];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  for (const u of urls) {
    xml += `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod || today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>\n`;
  }
  xml += `</urlset>\n`;

  write('sitemap.xml', xml);
  console.log(`  [ok] Generated sitemap.xml with ${urls.length} URLs`);
}

function generateLlmsTxt() {
  let doc = `# Old Lane 17 Tools (tools.oldlane17.com)\n\n`;
  doc += `> Free, fast, privacy-friendly online developer tools. 100% in-browser processing.\n\n`;
  doc += `## Tools Directory\n\n`;
  for (const t of tools) {
    doc += `- [${t.name}](${site.url}/tools/${t.slug}/): ${t.short}\n`;
  }
  doc += `\n## Categories\n\n`;
  for (const c of categories) {
    doc += `- [${c.name}](${site.url}/category/${c.slug}/): ${c.short}\n`;
  }
  write('llms.txt', doc);
  console.log('  [ok] Generated llms.txt');
}

async function build() {
  console.log('\nBuilding tools.oldlane17.com...\n');

  if (fs.existsSync(DIST)) {
    fs.rmSync(DIST, { recursive: true });
  }
  fs.mkdirSync(DIST, { recursive: true });

  copyDir(PUBLIC, DIST);
  copyDir(CSS_DIR, path.join(DIST, 'css'));
  console.log('  [ok] Assets copied (public/ -> dist/, css/ -> dist/css/)');

  generateStructure();
  generateHome();
  generateCategories();
  generateTools();
  generateLegalPages();
  generateSitemap();
  generateLlmsTxt();

  console.log('\nBuild complete successfully!\n');
}

build().catch(err => {
  console.error('Build failed:', err);
  process.exit(1);
});
