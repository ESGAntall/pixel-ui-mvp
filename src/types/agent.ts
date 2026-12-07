export type AgentId = 'orchestrator' | 'designer' | 'qa' | 'secretary';

export type AgentStatus =
  | 'idle'
  | 'debating'
  | 'working'
  | 'reviewing'
  | 'rejected'
  | 'done'
  | 'error';

export interface AgentRule {
  id: string;
  title: string;
  description: string;
  severity: 'must' | 'must_not';
}

export interface AgentSkill {
  id: string;
  name: string;
  description: string;
  checklist: string[];
}

export interface AgentProfile {
  id: AgentId;
  name: string;
  role: string;
  mission: string;
  scopeBoundary: string;
  rules: AgentRule[];
  skills: AgentSkill[];
  outputContract: string;
}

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

export interface PageSpecPlan {
  id: string;
  filename: string;
  title: string;
  platform: string;
  route: string;
  purpose: string;
  keyElements: string[];
}

export interface SpecFile {
  id: string;
  filename: string;
  title: string;
  platform: string;
  route: string;
  content: string;
  qaStatus: 'approved' | 'revised';
}

export interface TaskBreakdown {
  isValidUiRequest: boolean;
  rejectReason?: string;
  projectSummary: string;
  platforms: string[];
  sharedDesignSystem: string;
  pages: PageSpecPlan[];
  designerTask: string;
  qaTask: string;
}

export interface ReviewDecision {
  approved: boolean;
  score: number;
  feedback: string;
  failedFileIds?: string[];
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
      files: SpecFile[];
      result: string;
      secretarySummary: string;
      mode: 'LIVE_AI' | 'MOCK_TEST';
    }
  | { type: 'error'; message: string };

export type EmitFn = (event: PipelineEvent) => void;
