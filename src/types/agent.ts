export type AgentId = 'orchestrator' | 'designer' | 'qa' | 'secretary';

export type AgentStatus =
  | 'idle'
  | 'debating'
  | 'working'
  | 'reviewing'
  | 'rejected'
  | 'done'
  | 'error';

export interface AgentState {
  id: AgentId;
  name: string;
  role: string;
  color: string;
  status: AgentStatus;
  thought: string;
}

export interface DebateTurn {
  speakerId: AgentId;
  targetId?: AgentId;
  stance: 'propose' | 'object' | 'counter' | 'conclude';
  message: string;
}

export interface TaskBreakdown {
  isValidUiRequest: boolean;
  rejectReason?: string;
  projectSummary: string;
  platforms: string[];
  designerTask: string;
  qaTask: string;
}

export interface ReviewDecision {
  approved: boolean;
  score: number;
  feedback: string;
}

export interface SecretaryNote {
  time: string;
  title: string;
  detail: string;
  level: 'info' | 'warning' | 'success';
}

export type PipelineEvent =
  | { type: 'agent_update'; agentId: AgentId; status: AgentStatus; thought: string }
  | { type: 'debate_message'; turn: DebateTurn }
  | { type: 'secretary_note'; note: SecretaryNote }
  | { type: 'log'; message: string }
  | {
      type: 'complete';
      result: string;
      secretarySummary: string;
      mode: 'LIVE_AI' | 'MOCK_TEST';
    }
  | { type: 'error'; message: string };

export type EmitFn = (event: PipelineEvent) => void;
