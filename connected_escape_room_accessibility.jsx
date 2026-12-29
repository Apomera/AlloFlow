const { useEffect } = window.React;
export function rovingButtonsKeyDown(event) {
  if (event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return;
  if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
  const btns = Array.from(event.currentTarget.querySelectorAll('button:not([disabled])')).filter(b => !b.hidden && b.getAttribute('aria-hidden') !== 'true' && !b.closest('[hidden], [inert]'));
  const cur = btns.indexOf(event.target);
  if (cur < 0 || btns.length < 2) return;
  let rtl = false;
  try { rtl = getComputedStyle(event.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
  let nextIdx = cur;
  if (event.key === 'Home') nextIdx = 0;
  else if (event.key === 'End') nextIdx = btns.length - 1;
  else if ((event.key === 'ArrowRight' && !rtl) || (event.key === 'ArrowLeft' && rtl)) nextIdx = (cur + 1) % btns.length;
  else nextIdx = (cur - 1 + btns.length) % btns.length;
  event.preventDefault();
  btns[nextIdx]?.focus();
}
export function useRoomDialog(dialogRef, closeRef) {
  useEffect(() => {
    const dialog = dialogRef.current, previous = document.activeElement, changed = new Map();
    if (!dialog) return undefined;
    const stack = typeof window !== 'undefined' ? (window.__alloFocusTrapStack = window.__alloFocusTrapStack || []) : [];
    const trap = { root: dialog };
    stack.push(trap);
    const lockState = typeof window !== 'undefined'
      ? (window.__alloScrollLockState = window.__alloScrollLockState || { count: 0, overflow: '' })
      : null;
    if (lockState && typeof document !== 'undefined' && document.body) {
      if (lockState.count === 0) lockState.overflow = document.body.style.overflow;
      lockState.count += 1;
      document.body.style.overflow = 'hidden';
    }
    const isTopTrap = () => !Array.isArray(window.__alloFocusTrapStack) || window.__alloFocusTrapStack.length === 0 || window.__alloFocusTrapStack[window.__alloFocusTrapStack.length - 1] === trap;
    const liveSel = '[aria-live], [role="status"], [role="alert"], [role="log"], [data-toast-region]';
    const isolate = () => {
      for (let branch = dialog; branch?.parentElement && branch !== document.body; branch = branch.parentElement) {
        for (const sibling of branch.parentElement.children) if (sibling !== branch && !changed.has(sibling) && !['SCRIPT', 'STYLE'].includes(sibling.tagName) && !sibling.matches?.(liveSel) && !sibling.querySelector?.(liveSel) && !sibling.matches?.('[data-allo-reading-settings]') && !sibling.querySelector?.('[data-allo-reading-settings]')) { changed.set(sibling, sibling.inert); sibling.inert = true; }
      }
    };
    isolate();
    const observer = new MutationObserver(records => {
      if (records.every(r => dialog && (dialog === r.target || dialog.contains(r.target)))) return;
      isolate();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const focusable = () => [...dialog.querySelectorAll('button,input,select,textarea,summary,a[href],[tabindex]')].filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && !el.hidden && el.getAttribute('aria-hidden') !== 'true' && !el.closest('[inert]') && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && ![...dialog.querySelectorAll('details:not([open])')].some(d => d.contains(el) && el !== d.querySelector('summary')));
    dialog.querySelector('button')?.focus();
    const key = event => {
      if (event.defaultPrevented) return;
      if (event.target?.closest?.('[data-allo-reading-settings]')) return;
      if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (!isTopTrap()) return;
      if (event.key === 'Escape') {
        try { if (event.target?.matches?.('select:open')) return; } catch (_) {}
        const openDetails = event.target?.closest?.('details[open]');
        if (openDetails && dialog.contains(openDetails)) {
          event.preventDefault();
          event.stopPropagation();
          openDetails.open = false;
          openDetails.querySelector(':scope > summary')?.focus({ preventScroll: true });
          return;
        }
        event.preventDefault(); event.stopPropagation(); closeRef.current?.(); return;
      }
      if (event.key !== 'Tab') return;
      const items = focusable(), index = items.indexOf(document.activeElement);
      if (!items.length) { event.preventDefault(); dialog.focus(); }
      else if (event.shiftKey && index <= 0) { event.preventDefault(); items.at(-1).focus(); }
      else if (!event.shiftKey && (index === items.length - 1 || !dialog.contains(document.activeElement))) { event.preventDefault(); items[0].focus(); }
    };
    const contain = event => {
      if (!isTopTrap()) return;
      if (event.target?.closest?.('[data-allo-reading-settings]')) return;
      if (!dialog.contains(event.target)) (focusable()[0] || dialog).focus();
    };
    dialog.addEventListener('keydown', key); document.addEventListener('focusin', contain);
    return () => { observer.disconnect(); dialog.removeEventListener('keydown', key); document.removeEventListener('focusin', contain); const idx = stack.lastIndexOf(trap); const wasTop = stack.length > 0 && idx === stack.length - 1; if (idx !== -1) stack.splice(idx, 1); changed.forEach((value, el) => { el.inert = value; }); if (lockState && typeof document !== 'undefined' && document.body) { lockState.count = Math.max(0, lockState.count - 1); if (lockState.count === 0) document.body.style.overflow = lockState.overflow; } if (wasTop && previous?.isConnected && typeof previous.focus === 'function') previous.focus(); };
  }, []);
}
