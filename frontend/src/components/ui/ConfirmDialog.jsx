import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle } from "lucide-react";

import Button from "./Button";
import Card from "./Card";

function ConfirmDialog({ open, title, description, confirmLabel = "Confirm", cancelLabel = "Cancel", busy = false, error = "", onConfirm, onCancel }) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    cancelRef.current?.focus();
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        if (!busy) onCancelRef.current?.();
      }
      if (event.key === "Tab") {
        const focusable = dialogRef.current?.querySelectorAll("button:not(:disabled), a[href], input:not(:disabled)");
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [open, busy]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/45 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onCancel?.(); }}>
      <Card ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-description" className="w-full max-w-md p-6 shadow-lg sm:p-7">
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive"><AlertTriangle size={19} /></span>
          <div className="min-w-0"><h2 id="confirm-dialog-title" className="text-lg font-semibold text-foreground">{title}</h2><p id="confirm-dialog-description" className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p></div>
        </div>
        {error && <p role="alert" className="mt-4 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <Button ref={cancelRef} type="button" variant="secondary" disabled={busy} onClick={onCancel}>{cancelLabel}</Button>
          <Button type="button" variant="destructive" disabled={busy} onClick={onConfirm}>{busy ? "Working..." : confirmLabel}</Button>
        </div>
      </Card>
    </div>,
    document.body
  );
}

export default ConfirmDialog;
