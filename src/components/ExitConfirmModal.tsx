import { useEffect, useRef } from 'react';
import { Home, X } from 'lucide-react';

interface ExitConfirmModalProps {
  open: boolean;
  onConfirmExit: () => void;
  onCancel: () => void;
}

export function ExitConfirmModal({ open, onConfirmExit, onCancel }: ExitConfirmModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Progressive enhancement fallback for light-dismiss when closedby="any" is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="exit-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = '';
        }
        onCancel();
      }}
      className="w-full rounded-3xl"
    >
      <div className="bg-white rounded-3xl shadow-2xl border-2 border-orange-200 p-5 text-slate-900">
        <div className="flex items-center justify-between gap-3 mb-2">
          <h1 id="exit-dialog-title" className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Home className="w-5 h-5 text-orange-500" aria-hidden="true" />
            Exit to Menu?
          </h1>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Keep playing"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm font-semibold text-slate-600 mb-5">
          Your current round progress will be cleared and you&apos;ll return to player setup.
        </p>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onConfirmExit}
            className="rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 px-4 py-2.5 text-sm font-black"
          >
            Exit Game
          </button>
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className="rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-5 py-2.5 text-sm font-black shadow-md"
          >
            Keep Playing
          </button>
        </div>
      </div>
    </dialog>
  );
}
