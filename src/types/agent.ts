export type AgentId = 'pm' | 'designer' | 'qa';
export type AgentStatus = 'idle' | 'working' | 'done' | 'error';

export interface AgentState {
  id: AgentId;
  name: string;
  role: string;
  color: string;
  status: AgentStatus;
  thought: string;
}

export type PipelineEvent =
  | { type: 'agent_update'; agentId: AgentId; status: AgentStatus; thought: string }
  | { type: 'log'; message: string }
  | { type: 'complete'; result: string; mode: 'LIVE_AI' | 'MOCK_TEST' }
  | { type: 'error'; message: string };