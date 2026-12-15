#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const {stemTools, selTools} = require('./promo_site_facts.cjs').getPromoFacts();
const shellPages = [
    'index.html', 'about.html', 'principles.html', 'tour.html', 'tools.html', 'features.html', 'remediation.html', 'ways-to-use.html',
    'for-districts.html', 'students.html', 'library.html', 'calculator.html',
    'accessibility_demo.html', 'whitepaper.html', 'feedback.html', 'manuals.html'
];
const socialPages = shellPages.concat(['launch.html', 'changelog.html']);
const canonicalBase = 'https://apomera.github.io/AlloFlow/';
const legacyPages = new Map([
    ['website/features.html', canonicalBase + 'features.html'],
    ['website/library.html', canonicalBase + 'library.html'],
    ['website/calculator.html', canonicalBase + 'calculator.html']
]);
const expectedPrimary = ['tools.html', 'packets.html', 'features.html', 'remediation.html', 'ways-to-use.html', 'for-districts.html', 'manuals.html', 'launch.html'];
const packetsLink = '<a href="packets.html">Quick Practice &amp; Checks</a>';
const expectedImage = 'https://apomera.github.io/AlloFlow/assets/alloflow-social-preview.png';
// The lesson library now publishes its catalog on the custom domain. Keep
// checking exact URLs while the remaining promotional pages use GitHub Pages.
const customCanonical = { 'library.html': 'https://alloflow.dev/packs' };
const customImage = { 'library.html': 'https://alloflow.dev/assets/alloflow-social-preview.png' };
const errors = [];

function read(file) { return fs.readFileSync(path.join(root, file), 'utf8'); }
function check(condition, message) { if (!condition) errors.push(message); }
function attribute(html, selectorPattern, attributeName) {
    const node = html.match(selectorPattern);
    if (!node) return '';
    const match = node[0].match(new RegExp(attributeName + '="([^"]*)"', 'i'));
    return match ? match[1] : '';
}

shellPages.forEach(function (file) {
    const html = read(file);
    const nav = html.match(/<div class="nav-links" data-site-nav="primary">([\s\S]*?)<\/div>/);
    check(Boolean(nav), `${file}: canonical primary navigation missing`);
    if (nav) {
        const hrefs = Array.from(nav[1].matchAll(/href="([^"]+)"/g), (match) => match[1]);
        check(JSON.stringify(hrefs) === JSON.stringify(expectedPrimary), `${file}: primary navigation order drifted (${hrefs.join(', ')})`);
        check(nav[1].includes(packetsLink), `${file}: primary navigation is missing Quick Practice & Checks`);
    }
    check(html.includes('<!-- shared mobile nav:start -->'), `${file}: static mobile navigation marker missing`);
    const mobileNav = html.match(/<div id="mobileNav"[^>]*>([\s\S]*?)<\/div>/);
    check(mobileNav?.[1].includes(packetsLink), `${file}: mobile navigation is missing Quick Practice & Checks`);
    const noscriptNav = html.match(/<noscript>\s*(?:<style>[^<]*<\/style>\s*)?<nav class="noscript-nav"[^>]*>([\s\S]*?)<\/nav>/);
    check(noscriptNav?.[1].includes(packetsLink), `${file}: no-JavaScript navigation is missing Quick Practice & Checks`);
    check(html.includes('href="promotion-wave3.css"'), `${file}: promotion-wave3.css is not static`);
    check(html.includes('href="promotion-wave3-shell.css"'), `${file}: shell CSS is not static`);
    check(html.includes('class="footer-links footer-link-groups"'), `${file}: grouped footer navigation missing`);
    check(html.includes('href="about.html"'), `${file}: official project-facts route missing from shell`);
    check(html.includes('href="principles.html"'), `${file}: design-principles route missing from shell`);
    check(html.includes('href="feedback.html"'), `${file}: feedback route missing from shell`);
    check(html.includes('href="./"'), `${file}: canonical homepage route missing from shell`);
    check(!html.includes('href="index.html"'), `${file}: duplicate /index.html homepage route remains`);
});

socialPages.forEach(function (file) {
    const html = read(file);
    const expectedCanonical = customCanonical[file] || (file === 'index.html' ? canonicalBase : canonicalBase + file);
    const pageImage = customImage[file] || expectedImage;
    check(attribute(html, /<link\s+rel="canonical"[^>]*>/i, 'href') === expectedCanonical, `${file}: canonical URL drifted`);
    check(attribute(html, /<meta\s+name="robots"[^>]*>/i, 'content') === 'index, follow', `${file}: robots index directive drifted`);
    check(attribute(html, /<meta\s+property="og:image"[^>]*>/i, 'content') === pageImage, `${file}: social preview image is not canonical`);
    check(attribute(html, /<meta\s+name="twitter:image"[^>]*>/i, 'content') === pageImage, `${file}: Twitter image is not canonical`);
    check(attribute(html, /<meta\s+property="og:image:width"[^>]*>/i, 'content') === '1200', `${file}: og:image width missing`);
    check(attribute(html, /<meta\s+property="og:image:height"[^>]*>/i, 'content') === '630', `${file}: og:image height missing`);
    check(attribute(html, /<meta\s+property="og:image:type"[^>]*>/i, 'content') === 'image/png', `${file}: og:image type missing`);
    check(Boolean(attribute(html, /<meta\s+property="og:image:alt"[^>]*>/i, 'content')), `${file}: og:image alt missing`);
    check(Boolean(attribute(html, /<meta\s+name="twitter:image:alt"[^>]*>/i, 'content')), `${file}: Twitter image alt missing`);
    check(!html.includes('property="twitter:'), `${file}: legacy property=twitter metadata remains`);
});

legacyPages.forEach(function (expectedCanonical, file) {
    const html = read(file);
    check(attribute(html, /<meta\s+name="robots"[^>]*>/i, 'content') === 'noindex, follow', `${file}: legacy duplicate must be noindex, follow`);
    check(attribute(html, /<link\s+rel="canonical"[^>]*>/i, 'href') === expectedCanonical, `${file}: legacy duplicate canonical URL drifted`);
});

const preview = fs.readFileSync(path.join(root, 'assets', 'alloflow-social-preview.png'));
check(preview.toString('ascii', 1, 4) === 'PNG', 'social preview asset is not a PNG');
check(preview.readUInt32BE(16) === 1200 && preview.readUInt32BE(20) === 630,
    `social preview is ${preview.readUInt32BE(16)}x${preview.readUInt32BE(20)}, expected 1200x630`);

const siteScript = read('site.js');
['addSiteExpansionStyles', 'addFindToolNavigation', 'addExpansionNavigation', 'addHomepageFinder', 'addHomepageRemediation'].forEach(function (name) {
    check(!siteScript.includes(name), `site.js: obsolete ${name} injection remains`);
});

const home = read('index.html');
check(home.includes('<title>AlloFlow | Free, Open-Source Tools for Differentiated Instruction</title>'), 'index.html: search title must identify AlloFlow and its differentiated-instruction purpose');
check(attribute(home, /<meta\s+name="description"[^>]*>/i, 'content').includes('open-source AI classroom assistant'), 'index.html: search description is missing the product category');
check(home.includes('AlloFlow &middot; open-source classroom tools &middot; optional AI'), 'index.html: visible hero identity is missing');
check(home.includes('"https://github.com/Apomera/AlloFlow"') && home.includes('"https://www.youtube.com/@AlloFlow"'), 'index.html: official identity links are missing from structured data');
check(home.includes('id="homeEntryPaths"'), 'index.html: task entry paths are not static');
check(home.includes('id="homeToolFinder"') && home.includes('action="tools.html"') && home.includes('name="q"'), 'index.html: progressive finder form is incomplete');
check(home.includes('id="homeRemediation"'), 'index.html: remediation overview is not static');
check(home.includes('class="community-feedback-band"'), 'index.html: feedback invitation is not static');
check(home.includes('data-target="400" data-suffix="+">400+</div>'), 'index.html: static documented-feature count is not crawler-readable');
check(home.includes(`data-target="${stemTools}">${stemTools}</div>`), 'index.html: static STEM count is not synchronized to the registry');
check(home.includes(`data-target="${selTools}">${selTools}</div>`), 'index.html: static SEL count is not synchronized to the registry');
check(home.includes('data-target="60" data-suffix="+">60+</div>'), 'index.html: static language-resource count is not crawler-readable');
check(!home.includes('id="hero-copy-btn"'), 'index.html: old copy-link hero CTA remains');
check(home.includes('src="tool-catalog-data.js"') && home.includes('src="tool-finder.js"'), 'index.html: finder enhancement scripts are not static');

const tools = read('tools.html');
const cards = (tools.match(/class="tool-result-card"/g) || []).length;
check(cards >= 33, `tools.html: only ${cards} static cards found`);
check(tools.includes('id="toolCatalogNoScript"'), 'tools.html: no-JavaScript catalog guidance missing');
check((tools.match(/class="tool-feedback-link"/g) || []).length >= cards, 'tools.html: not every static tool has a feedback link');
check(tools.includes('id="toolCatalogSchema"'), 'tools.html: catalog structured data missing');

['index.html', 'about.html', 'principles.html', 'tour.html', 'tools.html', 'feedback.html', 'launch.html', 'manuals.html'].forEach(function (file) {
    const html = read(file);
    const blocks = Array.from(html.matchAll(/<script(?:\s+id="[^"]+")?\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi));
    check(blocks.length > 0, `${file}: JSON-LD missing`);
    blocks.forEach(function (block, index) {
        try { JSON.parse(block[1]); }
        catch (error) { errors.push(`${file}: JSON-LD block ${index + 1} is invalid (${error.message})`); }
    });
});

const feedback = read('feedback.html');
const feedbackScript = read('feedback.js');
['student names', 'API keys', 'copyrighted source text', 'response is not guaranteed'].forEach(function (phrase) {
    check(feedback.toLowerCase().includes(phrase.toLowerCase()), `feedback.html: guardrail phrase missing: ${phrase}`);
});
check(feedbackScript.includes('URLSearchParams') && feedbackScript.includes('textContent'), 'feedback.js: safe tool-context enhancement missing');
check(!feedbackScript.includes('innerHTML'), 'feedback.js: innerHTML should not be used for feedback context');

const sitemap = read('sitemap.xml');
check(sitemap.includes('https://apomera.github.io/AlloFlow/feedback.html'), 'sitemap.xml: feedback page missing');
check(sitemap.includes('https://apomera.github.io/AlloFlow/manuals.html'), 'sitemap.xml: manuals hub missing');
check(sitemap.includes('https://apomera.github.io/AlloFlow/about.html'), 'sitemap.xml: official project-facts page missing');
check(sitemap.includes('https://apomera.github.io/AlloFlow/principles.html'), 'sitemap.xml: design-principles page missing');
check(sitemap.includes('https://apomera.github.io/AlloFlow/tour.html'), 'sitemap.xml: illustrated tour page missing');
check(sitemap.includes('https://apomera.github.io/AlloFlow/docs/dynamic_assessment_guide.html'), 'sitemap.xml: Dynamic Assessment guide missing');
const manuals = read('manuals.html');
check((manuals.match(/data-manual-card/g) || []).length >= 13, 'manuals.html: public guide catalog is incomplete');
check(manuals.includes('data-manual-controls hidden'), 'manuals.html: progressive guide finder missing');
check(manuals.includes('id="family-mode-guide"') && manuals.includes('id="multilingual-support-guide"'), 'manuals.html: family or multilingual audience path missing');
check(read('launch.html').includes('href="about.html"'), 'launch.html: canonical About AlloFlow route missing');
check(read('changelog.html').includes('href="about.html"'), 'changelog.html: canonical About AlloFlow route missing');
check(read('README.md').includes('https://apomera.github.io/AlloFlow/tools.html'), 'README.md: tool finder discovery link missing');

if (errors.length) {
    console.error(`PROMO WAVE 3 AUDIT: FAIL (${errors.length} errors)`);
    errors.forEach((error) => console.error(`- ${error}`));
    process.exit(1);
}

console.log(`PROMO WAVE 3 AUDIT: PASS (${shellPages.length} shells, ${socialPages.length} social pages, ${cards} static tools)`);
