import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadRun } from "@/lib/runs";
import { RunReplay } from "@/components/run-replay";

async function RunPageContent({ params, searchParams }: PageProps<"/runs/[runId]">) {
  const { runId } = await params;
  const { step } = await searchParams;

  const run = await loadRun(runId);
  if (!run) {
    notFound();
  }

  const initialStepIndex = Number(step ?? 1) - 1 || 0;

  return (
    <div className="space-y-4">
      <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-100">
        ← All runs
      </Link>
      <RunReplay run={run} initialStepIndex={initialStepIndex} />
    </div>
  );
}

export default function RunPage(props: PageProps<"/runs/[runId]">) {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-400">Loading runs…</p>}>
      <RunPageContent {...props} />
    </Suspense>
  );
}
