const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export type Workflow = {
  id: string;
  status: string;
  user_input: string;
  tasks?: Task[];
  artifacts?: Artifact[];
  events?: EventRecord[];
};

export type Task = {
  id: string;
  agent_type: string;
  status: string;
  result?: Record<string, unknown>;
};

export type Artifact = {
  id: string;
  artifact_type: string;
  title?: string;
  content: string;
};

export type EventRecord = {
  id: string;
  event_type: string;
  payload: Record<string, unknown>;
  timestamp?: string;
};

export type GraphNode = {
  id: string;
  label: string;
  agent: string;
  status: string;
};

export async function createWorkflow(idea: string, asyncMode = true) {
  const res = await fetch(`${API_URL}/api/workflows`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idea, async_mode: asyncMode }),
  });
  if (!res.ok) {
    const text = await res.text();
    try {
      const j = JSON.parse(text);
      throw new Error(j.detail || text);
    } catch {
      throw new Error(text || `HTTP ${res.status}`);
    }
  }
  return res.json() as Promise<{ workflow_id: string; status: string }>;
}

export async function getWorkflow(id: string) {
  const res = await fetch(`${API_URL}/api/workflows/${id}`);
  if (!res.ok) throw new Error("Workflow not found");
  return res.json() as Promise<Workflow>;
}

export async function getWorkflowGraph(id: string) {
  const res = await fetch(`${API_URL}/api/workflows/${id}/graph`);
  if (!res.ok) throw new Error("Graph not found");
  return res.json() as Promise<{ nodes: GraphNode[]; status: string }>;
}

export async function getTraces(id: string) {
  const res = await fetch(`${API_URL}/api/workflows/${id}/traces`);
  return res.json() as Promise<{ traces: TraceSpan[] }>;
}

export type TraceSpan = {
  id: string;
  name: string;
  agent?: string;
  status: string;
  duration_ms?: number;
  tool_calls?: { tool: string; input: unknown; output: unknown }[];
};

export function wsUrl(workflowId: string) {
  const base = API_URL.replace("http", "ws");
  return `${base}/api/ws/workflows/${workflowId}`;
}

// --------------------------------------------------------------------------
// Scriptorium — research & synthesis
// --------------------------------------------------------------------------

export type ResearchSource = {
  index: number;
  title: string;
  url: string;
  snippet: string;
};

export type ResearchResult = {
  topic: string;
  briefing: string;
  sources: ResearchSource[];
  metrics: {
    elapsed_seconds: number;
    sources_found: number;
    word_count: number;
    format: string;
    depth: number;
  };
};

export type ResearchOptions = {
  response_format?: string;
  depth?: number;
  citations?: boolean;
  related_topics?: boolean;
  time_filter?: string;
};

export async function runResearch(topic: string, options: ResearchOptions = {}) {
  const res = await fetch(`${API_URL}/api/scriptorium/research`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      topic,
      response_format: options.response_format ?? "Detailed Analysis",
      depth: options.depth ?? 3,
      citations: options.citations ?? true,
      related_topics: options.related_topics ?? true,
      time_filter: options.time_filter ?? "Any Time",
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    try {
      const j = JSON.parse(text);
      throw new Error(j.detail || text);
    } catch {
      throw new Error(text || `HTTP ${res.status}`);
    }
  }
  return res.json() as Promise<ResearchResult>;
}
