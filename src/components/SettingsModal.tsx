import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, MessageCircle, X, XCircle } from 'lucide-react';
import type { AppSettings } from '../services/storage';
import { testGeminiApiKey } from '../services/botService';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  onSave: (next: AppSettings) => void;
  onClose: () => void;
}

export function SettingsModal({ open, settings, onSave, onClose }: SettingsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [apiKey, setApiKey] = useState(settings.geminiApiKey);
  const [tableTalk, setTableTalk] = useState(settings.botTableTalk);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    setApiKey(settings.geminiApiKey);
    setTableTalk(settings.botTableTalk);
    setTestResult(null);
  }, [settings, open]);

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

  const handleTestKey = async () => {
    setTesting(true);
    setTestResult(null);
    const result = await testGeminiApiKey(apiKey);
    setTestResult(result);
    setTesting(false);
  };

  const handleSave = () => {
    onSave({
      geminiApiKey: apiKey.trim(),
      botTableTalk: tableTalk,
    });
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="settings-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = '';
        }
        onClose();
      }}
      className="w-full rounded-3xl"
    >
      <div className="bg-white rounded-3xl shadow-2xl border-2 border-orange-200 p-5 text-slate-900">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h1 id="settings-dialog-title" className="text-xl font-black text-slate-900 flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-orange-500" aria-hidden="true" />
            Chef Settings
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5">
          {/* Gemini API Key */}
          <div>
            <label htmlFor="gemini-api-key" className="block text-sm font-extrabold text-slate-800 mb-1">
              Gemini API Key (Optional)
            </label>
            <p className="text-xs text-slate-600 mb-2">
              Stored only on this device in <code className="bg-slate-100 px-1 rounded">localStorage</code>. Without a key (or offline), bots use smart built-in AI automatically.
            </p>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  id="gemini-api-key"
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setTestResult(null);
                  }}
                  placeholder="AIza..."
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-3 py-2.5 pr-11 text-sm font-mono focus:border-orange-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  aria-label={showKey ? 'Hide API key' : 'Show API key'}
                  className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:text-slate-800"
                >
                  {showKey ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
              <button
                type="button"
                onClick={handleTestKey}
                disabled={testing || !apiKey.trim()}
                className="shrink-0 rounded-xl bg-amber-100 hover:bg-amber-200 disabled:opacity-50 text-amber-950 font-extrabold text-xs px-3.5 py-2.5 border-2 border-amber-300 inline-flex items-center gap-1.5"
              >
                {testing && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                Test Key
              </button>
            </div>

            {testResult && (
              <div
                role="status"
                className={`mt-2 flex items-start gap-2 rounded-xl px-3 py-2 text-xs font-bold ${
                  testResult.ok
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}
          </div>

          {/* Bot Table-Talk toggle */}
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-orange-50 border-2 border-orange-100 p-3.5">
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-orange-500" aria-hidden="true" />
                Bot Table-Talk
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Show cheerful 1-line sushi chef quips during card reveals.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={tableTalk}
              aria-label="Toggle Bot Table-Talk"
              onClick={() => setTableTalk((t) => !t)}
              className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors ${
                tableTalk ? 'bg-orange-500' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform ${
                  tableTalk ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-extrabold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-5 py-2.5 text-sm font-black shadow-md"
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
