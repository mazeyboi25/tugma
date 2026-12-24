import { useEffect, useEffectEvent, useLayoutEffect, useRef } from "react";
import { motion } from "motion/react";

import "./Dialog.css";

// A panel over the page. The browser keeps focus inside it, closes it on Escape and
// returns focus to whatever opened it. Render it inside AnimatePresence, with a short
// exit: the page underneath can't be used until the panel is gone.
function Dialog({ className, label, onClose, children, ...animation }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  // Back closes the panel instead of leaving the page, so an open panel has its own history entry.
  const closeOnBack = useEffectEvent(onClose);
  useEffect(() => {
    let isOpen = true;
    const addEntry = () => window.history.state?.dialog || window.history.pushState({ dialog: true }, "");

    function handleBack() {
      closeOnBack();
      setTimeout(() => isOpen && addEntry()); // still open when they chose to keep unsaved changes
    }

    addEntry();
    window.addEventListener("popstate", handleBack);
    return () => {
      isOpen = false;
      window.removeEventListener("popstate", handleBack);
      setTimeout(() => {
        if (window.history.state?.dialog && !document.querySelector(".dialog[open]")) window.history.back();
      });
    };
  }, []);

  function handleMouseDown({ target, currentTarget, clientX, clientY }) {
    const { left, right, top, bottom } = currentTarget.getBoundingClientRect();
    const inside = clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;
    if (target === currentTarget && !inside) onClose();
  }

  return (
    <>
      <motion.div
        className="dialog-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16 }}
      />

      <motion.dialog
        ref={ref}
        className={`dialog ${className}`}
        aria-label={label}
        onMouseDown={handleMouseDown}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          onClose();
        }}
        // The Back button on Android. A second press closes it without asking, so reopen it first.
        onCancel={(event) => {
          event.preventDefault();
          onClose();
        }}
        onClose={({ currentTarget }) => {
          if (currentTarget.open) return;
          currentTarget.showModal();
          onClose();
        }}
        {...animation}
      >
        {children}
      </motion.dialog>
    </>
  );
}

export default Dialog;
