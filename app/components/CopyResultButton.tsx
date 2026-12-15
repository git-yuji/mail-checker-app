"use client";

import { useEffect, useRef, useState } from "react";

type CopyResultButtonProps = {
  text: string;
  label: string;
};

export default function CopyResultButton({
  text,
  label,
}: CopyResultButtonProps) {
  const [feedback, setFeedback] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      window.clearTimeout(timer.current);
      setFeedback("copied");
      timer.current = window.setTimeout(() => setFeedback("idle"), 2000);
    } catch {
      window.clearTimeout(timer.current);
      setFeedback("failed");
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleCopy}
        className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-neutral-500 bg-white px-3 py-2 font-bold! transition-colors hover:border-brand hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand motion-reduce:transition-none md:min-h-13 md:text-xl!"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5 md:size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {feedback === "copied" ? (
            <path d="m4 12 5 5L20 6" />
          ) : (
            <>
              <rect x="3" y="7" width="14" height="14" rx="2" />
              <path d="M7 7V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2" />
            </>
          )}
        </svg>
        <span aria-live="polite">
          {feedback === "copied" ? "コピーしました" : label}
        </span>
      </button>
      {feedback === "failed" && (
        <p role="alert" className="mt-2 text-sm leading-relaxed text-red-800">
          コピーできませんでした。ブラウザのクリップボードの権限を確認して、もう一度お試しください。
        </p>
      )}
    </div>
  );
}
