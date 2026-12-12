// Bundled with Analysis and the leveled reader. No additional request to render citations.
// The fallback parser also supports legacy packs and unavailable TextPipelineHelpers.
window.AlloModules = window.AlloModules || {};
const readReferenceBalancedSpan = (text, start, openChar, closeChar) => {
    if (typeof text !== 'string' || text[start] !== openChar) return null;
    let depth = 0;
    let escaped = false;
    for (let i = start; i < text.length; i++) {
        const char = text[i];
        if (escaped) { escaped = false; continue; }
        if (char === '\\') { escaped = true; continue; }
        if (char === openChar) depth++;
        else if (char === closeChar && --depth === 0) return { start, end: i + 1, content: text.slice(start + 1, i) };
    }
    return null;
};
const readReferenceMarkdownLinkAt = (text, start) => {
    const title = readReferenceBalancedSpan(text, start, '[', ']');
    if (!title || text[title.end] !== '(') return null;
    const destination = readReferenceBalancedSpan(text, title.end, '(', ')');
    if (!destination) return null;
    return { start, end: destination.end, title: title.content, url: destination.content, raw: text.slice(start, destination.end) };
};
const parseReferenceItems = (referencesText) => {
    if (!referencesText) return [];
    const source = String(referencesText);
    const shared = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.TextPipelineHelpers;
    if (shared && typeof shared.parseReferenceItems === 'function') {
        try {
            const result = shared.parseReferenceItems(source);
            if (Array.isArray(result) && result.length > 0) return result;
        } catch (_) { /* Fall through to the conservative legacy parser. */ }
    }
    const items = [];
    const occupied = [];
    const isOccupied = (index) => occupied.some(range => index >= range.start && index < range.end);
    const numberedPrefix = /(^|[\r\n]|[ \t])(\d+)\.[ \t]*/gm;
    let match;
    while ((match = numberedPrefix.exec(source)) !== null) {
        const linkStart = match.index + match[0].length;
        const link = readReferenceMarkdownLinkAt(source, linkStart);
        if (!link) continue;
        const entryStart = match.index + match[1].length;
        items.push({ num: match[2], title: link.title.trim(), url: link.url.trim(), raw: source.slice(entryStart, link.end), index: entryStart });
        occupied.push({ start: entryStart, end: link.end });
        numberedPrefix.lastIndex = link.end;
    }
    const lines = source.match(/[^\r\n]*(?:\r\n|\n|\r|$)/g) || [];
    let lineOffset = 0;
    lines.forEach(rawLine => {
        const line = rawLine.replace(/(?:\r\n|\n|\r)$/, '');
        const plain = line.match(/^[ \t]*(\d+)\.[ \t]+(.+?)[ \t]*$/);
        const numberOffset = plain ? lineOffset + line.indexOf(plain[1]) : -1;
        if (plain && !isOccupied(numberOffset)) {
            const entryStart = lineOffset + line.search(/\S/);
            items.push({ num: plain[1], title: plain[2].trim(), url: '', raw: line.trim(), index: entryStart });
            occupied.push({ start: entryStart, end: lineOffset + line.length });
        }
        lineOffset += rawLine.length;
    });
    for (let cursor = 0; cursor < source.length;) {
        const start = source.indexOf('[', cursor);
        if (start === -1) break;
        const link = readReferenceMarkdownLinkAt(source, start);
        if (!link) { cursor = start + 1; continue; }
        if (!isOccupied(start)) items.push({ num: '', title: link.title.trim(), url: link.url.trim(), raw: link.raw, index: start });
        cursor = link.end;
    }
    return items.sort((a, b) => a.index - b.index);
};
const getReferenceSupplementaryText = (referencesText, items, headerPattern) => {
    const source = String(referencesText || '');
    if (!source) return '';
    const characters = source.split('');
    const mask = (start, end) => {
        for (let i = Math.max(0, start); i < Math.min(characters.length, end); i++) {
            if (characters[i] !== '\r' && characters[i] !== '\n') characters[i] = ' ';
        }
    };
    headerPattern.lastIndex = 0;
    const header = headerPattern.exec(source);
    if (header) mask(header.index, header.index + header[0].length);
    (Array.isArray(items) ? items : []).forEach(item => {
        if (!item || typeof item.raw !== 'string' || !item.raw) return;
        let start = Number.isSafeInteger(item.index) ? item.index : source.indexOf(item.raw);
        if (start < 0 || source.slice(start, start + item.raw.length) !== item.raw) start = source.indexOf(item.raw);
        if (start < 0) return;
        let end = start + item.raw.length;
        const lineEnd = source.slice(end).search(/[\r\n]/);
        const suffix = source.slice(end, lineEnd === -1 ? source.length : end + lineEnd);
        if (/^[ \t]*[.,;:]?[ \t]*$/.test(suffix)) end += suffix.length;
        mask(start, end);
    });
    return characters.join('').split(/\r\n|\n|\r/).map(line => line.trim())
        .filter(line => line && !/^[.,;:]+$/.test(line)).join('\n').replace(/\n{3,}/g, '\n\n').trim();
};
const toSafeReferenceHref = (value) => {
    const raw = String(value || '').trim();
    if (!raw) return '';
    try {
        const parsed = new URL(raw);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? raw : '';
    } catch (_) { return ''; }
};
window.AlloModules.renderSourceReferences = function renderSourceReferences({ referencesText, className, t, headerPattern }) {
  if (!referencesText) return null;
  const items = parseReferenceItems(referencesText);
  const supplementaryText = getReferenceSupplementaryText(referencesText, items, headerPattern);
  return (
      <div className={`mt-6 p-5 rounded-xl border border-indigo-200 bg-indigo-50/50 ${className}`}>
          <div className="text-xs font-black text-indigo-700 uppercase tracking-widest mb-3 pb-2 border-b border-indigo-200">
              {t('output.source_references') || 'Source Text References'}
          </div>
          {supplementaryText && (
              <div className={`text-sm text-slate-700 leading-relaxed whitespace-pre-wrap ${items.length ? 'mb-4' : ''}`}>
                  {supplementaryText}
              </div>
          )}
          {items.length > 0 && (
              <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 leading-relaxed marker:text-indigo-500 marker:font-bold">
                  {items.map((item, i) => {
                      const parsedNumber = Number(item.num);
                      const itemNumber = /^\d+$/.test(String(item.num || '')) && Number.isSafeInteger(parsedNumber) ? parsedNumber : undefined;
                      const safeHref = toSafeReferenceHref(item.url);
                      const label = String(item.title || item.url || '');
                      return (
                          <li key={`${item.index ?? 'legacy'}:${i}`} value={itemNumber} className="ps-1">
                              {safeHref ? (
                                  <a href={safeHref} target="_blank" rel="noopener noreferrer"
                                     className="text-indigo-700 underline hover:text-indigo-900 break-words">
                                      {label}
                                  </a>
                              ) : (
                                  <span className="text-slate-700 break-words">{label}</span>
                              )}
                          </li>
                      );
                  })}
              </ol>
          )}
      </div>
  );
};
