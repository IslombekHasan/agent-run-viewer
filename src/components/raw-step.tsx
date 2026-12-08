"use client";

import { useState } from "react";
import type { RunStep } from "@/lib/run-types";

// The step exactly as the run file stores it, for debugging the importer or the agent.
export function RawStep({ step }: { step: RunStep }) {
  const [copied, setCopied] = useState(false);
  const json = JSON.stringify(step, null, 2);

  const copy = async () => {
    await navigator.clipboard.writeText(json);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={copy}
        className="absolute top-3 right-3 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-200 hover:bg-zinc-800 active:translate-y-px"
      >
        {copied ? "Copied" : "Copy JSON"}
      </button>
      <pre className="max-h-[32rem] overflow-auto p-4 font-mono text-xs leading-relaxed text-zinc-300">{json}</pre>
    </div>
  );
}
