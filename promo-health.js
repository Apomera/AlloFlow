// Keep the links usable when opened from disk or if the release record is unavailable.
if (location.protocol === 'https:' || location.protocol === 'http:') {
    fetch('release.json', { cache: 'no-cache' })
        .then(response => response.ok ? response.json() : null)
        .then(data => {
            if (!data || typeof data.version !== 'string' || !data.released) return;
            const date = new Date(data.released);
            if (!Number.isFinite(date.getTime())) return;
            const record = document.getElementById('release');
            const stamp = date.toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
            record.textContent = 'Site version ' + data.version + ' · ' + stamp + ' · ' + (data.notes || 'See change history.');
            record.className = 'note';
            record.hidden = false;
        })
        .catch(() => { /* Use the static release links. */ });
}
