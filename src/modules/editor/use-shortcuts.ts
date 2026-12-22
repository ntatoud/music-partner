import { useEffect } from "react";

const TYPING = "input:not([type=range]), textarea, [role=alertdialog] *";

interface Shortcuts {
  readonly onDelete: (() => void) | undefined;
  readonly onRedo: (() => void) | undefined;
  readonly onUndo: (() => void) | undefined;
}

const actionOf = (
  { ctrlKey, key, metaKey, shiftKey }: KeyboardEvent,
  { onDelete, onRedo, onUndo }: Shortcuts
) => {
  const command = ctrlKey || metaKey;

  if (command && key.toLowerCase() === "z") {
    return shiftKey ? onRedo : onUndo;
  }

  return !command && (key === "Delete" || key === "Backspace")
    ? onDelete
    : undefined;
};

/** Delete, Ctrl+Z and Ctrl+Shift+Z, except where a text is being typed. */
export const useShortcuts = (shortcuts: Shortcuts) => {
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.target instanceof Element && event.target.matches(TYPING)) {
        return;
      }

      const action = actionOf(event, shortcuts);

      if (action !== undefined) {
        event.preventDefault();
        action();
      }
    };

    document.addEventListener("keydown", press);

    return () => {
      document.removeEventListener("keydown", press);
    };
  }, [shortcuts]);
};
