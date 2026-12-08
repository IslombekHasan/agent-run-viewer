// The format every run file in data/runs follows. Screenshots are URLs served from /public.

export type AgentAction =
  /** label: the text of what was clicked, when known. kind: a click other than a plain left click. */
  | { type: "click"; x: number; y: number; label?: string; kind?: "right click" | "middle click" | "double click" | "triple click" }
  | { type: "type"; text: string }
  | { type: "key"; key: string }
  | { type: "scroll"; direction: "up" | "down" | "left" | "right"; amount: number; x?: number; y?: number }
  | { type: "navigate"; url: string }
  | { type: "answer"; text: string }
  /** Any other tool call, such as a drag, a wait or a non-computer tool. */
  | { type: "tool"; name: string; summary: string; x?: number; y?: number };

export type AgentActionType = AgentAction["type"];

export type RunStep = {
  index: number;
  /** Milliseconds since the run started. */
  atMs: number;
  /** Screen the agent saw before it acted. Missing when no screenshot had been taken yet. */
  screenshot?: string;
  thought?: string;
  action: AgentAction;
  /** What the environment returned after the action. */
  result?: string;
  error?: string;
};

export type AgentRun = {
  id: string;
  task: { id: string; prompt: string };
  agent: { name: string; model: string };
  startedAt: string;
  durationMs: number;
  outcome: "success" | "failure";
  /** Grader score between 0 and 1. */
  reward: number;
  graderNote?: string;
  /** Screen size the screenshots and click coordinates refer to. */
  viewport: { width: number; height: number };
  steps: RunStep[];
  isSample?: boolean;
};
