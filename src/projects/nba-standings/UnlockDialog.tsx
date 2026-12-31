import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BasketballIcon, PANEL } from "./parts.tsx";
import { checkPasscode } from "./poolData.ts";

/** Asks for the pool password. */
export default function UnlockDialog({
  isOpen,
  onClose,
  onUnlocked,
}: {
  isOpen: boolean;
  onClose: () => void;
  onUnlocked: (passcode: string) => void;
}) {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const raf = window.requestAnimationFrame(() => inputRef.current?.focus());
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!passcode.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      if (!(await checkPasscode(passcode))) {
        setError("That password does not match.");
        return;
      }
      setPasscode("");
      onUnlocked(passcode);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 animate-backdrop-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pool-unlock-title"
        className={`${PANEL} w-full max-w-sm animate-modal-pop p-6`}
      >
        <div className="flex items-center justify-between">
          <BasketballIcon className="size-9 text-accent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-9 cursor-pointer items-center justify-center border border-line text-xl leading-none hover:bg-ink/10"
          >
            ×
          </button>
        </div>
        <h2 id="pool-unlock-title" className="mt-4 text-2xl font-bold">
          Unlock your board
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          Enter the pool password to drag tiles on any board.
        </p>
        <input
          ref={inputRef}
          type="password"
          name="nba-standings-passcode"
          value={passcode}
          onChange={(e) => setPasscode(e.target.value)}
          placeholder="Pool password"
          autoComplete="new-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="mt-4 min-h-11 w-full border border-line bg-ink/5 px-3 placeholder:text-muted focus:border-accent"
        />
        {error && (
          <p role="alert" className="mt-2 text-sm font-semibold">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting || !passcode.trim()}
          className="btn mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Checking…" : "Tip off"}
        </button>
      </form>
    </div>,
    document.body,
  );
}
