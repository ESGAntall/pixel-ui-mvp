import { AgentId, AgentProfile } from '@/types/agent';
import { DESIGNER_PROFILE } from './designer';
import { ORCHESTRATOR_PROFILE } from './orchestrator';
import { QA_PROFILE } from './qa';
import { SECRETARY_PROFILE } from './secretary';

export const AGENT_PROFILES: Record<AgentId, AgentProfile> = {
  orchestrator: ORCHESTRATOR_PROFILE,
  designer: DESIGNER_PROFILE,
  qa: QA_PROFILE,
  secretary: SECRETARY_PROFILE,
};

export function getAgentProfile(id: AgentId): AgentProfile {
  return AGENT_PROFILES[id];
}

export function composeAgentSystemPrompt(
  agentId: AgentId,
  taskInstructions: string
): string {
  const profile = AGENT_PROFILES[agentId];

  const rulesBlock = profile.rules
    .map((rule) => {
      const tag = rule.severity === 'must' ? 'MUST' : 'MUST NOT';
      return `- [${rule.id} | ${tag}] ${rule.title}: ${rule.description}`;
    })
    .join('\n');

  const skillsBlock = profile.skills
    .map((skill) => {
      const checks = skill.checklist.map((c) => `  * ${c}`).join('\n');
      return `- ${skill.name} (${skill.id}): ${skill.description}\n${checks}`;
    })
    .join('\n');

  return `Bạn là ${profile.name} (${profile.role}).
Sứ mệnh: ${profile.mission}
Giới hạn phạm vi: ${profile.scopeBoundary}

QUY TẮC BẮT BUỘC (RULES):
${rulesBlock}

KỸ NĂNG & CHECKLIST (SKILLS):
${skillsBlock}

HỢP ĐỒNG ĐẦU RA (OUTPUT CONTRACT):
${profile.outputContract}

NHIỆM VỤ CỤ THỂ TRONG LƯỢT NÀY:
${taskInstructions.trim()}`;
}
