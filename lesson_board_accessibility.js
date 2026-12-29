const { useLayoutEffect, useRef } = window.React;

// Handle nested dismissal before the setup dialog's native Escape listener.
export function useBoardEscape(ref, onEscape, active = true) {
  const callback = useRef(onEscape); callback.current = onEscape;
  useLayoutEffect(() => {
    const element = ref.current; if (!active || !element) return;
    const key = event => {
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key !== 'Escape') return;
      if (typeof document !== 'undefined' && document.querySelector('[data-allo-reading-settings]')) return;
      try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
      event.preventDefault(); event.stopPropagation(); callback.current?.();
    };
    element.addEventListener('keydown', key);
    return () => element.removeEventListener('keydown', key);
  }, [ref, active]);
}
