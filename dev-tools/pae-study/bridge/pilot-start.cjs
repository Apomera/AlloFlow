'use strict';

// Build the staff starting page from the same protocol included in the kit.
// No script, network request, template runtime or Markdown app is needed to read it.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const MarkdownIt = require('markdown-it');

module.exports = function pilotStart(guide, kit, printPhrases = false, languageGuide = false, tutorGuide = false, itBrief = false, lobbyPoster = false, directorBrief = false) {
  const md = new MarkdownIt({ html: false });
  const source = String(guide).replace(/\r\n/g, '\n').replace(/^# [^\n]+\n/, '');
  const tokens = md.parse(source, {});
  let heading;
  const nav = [];
  for (const [i, token] of tokens.entries()) {
    if (token.type === 'heading_open') {
      heading = tokens[i + 1].content;
      const slug = heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
      token.attrSet('id', slug);
      if (token.tag === 'h3') nav.push('<a href="#' + slug + '">' + md.utils.escapeHtml(heading) + '</a>');
    }
    if (token.type === 'table_open') {
      token.attrSet('aria-label', heading);
    }
    for (const link of token.children || []) {
      if (link.type !== 'link_open') continue;
      const href = link.attrGet('href');
      if (/^pae-waitlist-bridge-(observation|totals)\.html$/.test(href)) link.attrSet('href', 'staff/' + href);
      else if (/^https:\/\//.test(href)) link.attrSet('rel', 'noreferrer');
      else if (!href.startsWith('#')) throw Error('Unexpected link in pilot guide ' + href);
    }
  }
  const content = md.renderer.render(tokens, md.options, {});
  const template = fs.readFileSync(path.join(__dirname, 'pilot-start.html'), 'utf8').replace(/\r\n/g, '\n');
  const style = template.match(/<style>([\s\S]*?)<\/style>/)[1];
  const packet = kit ? '<a href="staff/' + kit + '"><strong>Print the pilot kit</strong>Proposal, observation sheet and picture cards · PDF</a>' : '';
  return template.replace('__STYLE__', createHash('sha256').update(style).digest('base64'))
    .replace('__PACKET__', () => packet)
    .replace('__LANGUAGES__', languageGuide ? '<a href="staff/PAE-Language-Guide.pdf"><strong>Open the language guide</strong>Point to a language on page one. Use its number to see the invitation · PDF</a>' : '')
    .replace('__PHRASES__', printPhrases ? '<a href="staff/PAE-Everyday-Phrases.pdf"><strong>Print phrase cards</strong>Choose one page per language · PDF</a>' : '')
    .replace('__TUTOR__', tutorGuide ? '<a href="staff/PAE-Tutor-Companion.pdf"><strong>Print tutor companion</strong>Six 1-on-1 volunteer session sheets · PDF</a>' : '')
    .replace('__IT_BRIEF__', itBrief ? '<a href="staff/PAE-IT-Privacy-Accessibility-Brief.pdf"><strong>Print IT &amp; privacy brief</strong>Personal and guest storage, optional files and access checks · PDF</a>' : '')
    .replace('__POSTER__', lobbyPoster ? '<a href="staff/PAE-Lobby-Poster.pdf"><strong>Preview the poster layout</strong>Placeholder only. Use the lobby poster tool to make a working QR code · PDF</a>' : '')
    .replace('__DIRECTOR_BRIEF__', directorBrief ? '<a href="staff/PAE-Director-Executive-Brief.pdf"><strong>Print director executive brief</strong>One-page leadership overview &amp; 3-minute live demo script · PDF</a>' : '')
    .replace('__NAV__', () => nav.join('\n'))
    .replace('__GUIDE__', () => content);
};
