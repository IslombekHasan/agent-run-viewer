import type { AgentRun } from "@/lib/run-types";

export function OutcomeBadge({ outcome, reward }: Pick<AgentRun, "outcome" | "reward">) {
  const isSuccess = outcome === "success";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${
        isSuccess ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"
      }`}
    >
      <span className={`size-1.5 rounded-full ${isSuccess ? "bg-emerald-400" : "bg-rose-400"}`} />
      {isSuccess ? "Success" : "Failure"} · {reward.toFixed(2)}
    </span>
  );
}
