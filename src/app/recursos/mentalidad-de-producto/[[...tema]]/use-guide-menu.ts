import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

export function useGuideMenu() {
  const [menuOpen, setMenuOpen] = useState(false);
  const container = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && menuOpen) {
      closeMenu();
      menuButton.current?.focus();
    }
  }

  useEffect(() => {
    if (!menuOpen) return;
    function closeOutside(event: Event) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [menuOpen]);

  return {
    menuOpen,
    closeMenu,
    containerProps: { ref: container, onKeyDown: handleKeyDown },
    buttonProps: {
      ref: menuButton,
      'aria-expanded': menuOpen,
      onClick: () => setMenuOpen(!menuOpen),
    },
  };
}
