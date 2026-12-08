import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadRun } from "@/lib/runs";
import { CompareRuns } from "@/components/compare-runs";

async function ComparePageContent({ searchParams }: PageProps<"/compare">) {
  const { a, b, step } = await searchParams;

  const bothRunsNamed = typeof a === "string" && typeof b === "string";
  if (!bothRunsNamed) {
    notFound();
  }

  const [first, second] = await Promise.all([loadRun(a), loadRun(b)]);
  if (!first || !second) {
    notFound();
  }

  const initialStepIndex = Number(step ?? 1) - 1 || 0;

  return (
    <div className="space-y-4">
      <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-100">
        ← All runs
      </Link>
      <CompareRuns first={first} second={second} initialStepIndex={initialStepIndex} />
    </div>
  );
}

export default function ComparePage(props: PageProps<"/compare">) {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-400">Loading runs…</p>}>
      <ComparePageContent {...props} />
    </Suspense>
  );
}
