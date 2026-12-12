/**
 * SYNC FLOW – Specialized Agent Registry (Step 8)
 *
 * Central modular catalog registering all five specialized agents and their
 * explicit domain boundaries, capabilities, and execution adapters.
 */

import { CYCLE_AGENT_META, executeCycleAgent } from './cycleAgent.js'
import { NUTRITION_AGENT_META, executeNutritionAgent } from './nutritionAgent.js'
import { FITNESS_AGENT_META, executeFitnessAgent } from './fitnessAgent.js'
import { WORKPLACE_AGENT_META, executeWorkplaceAgent } from './workplaceAgent.js'
import { GENERAL_AGENT_META, executeGeneralAgent } from './generalAgent.js'

export const AGENT_REGISTRY = {
  cycle: {
    ...CYCLE_AGENT_META,
    execute: executeCycleAgent,
  },
  nutrition: {
    ...NUTRITION_AGENT_META,
    execute: executeNutritionAgent,
  },
  fitness: {
    ...FITNESS_AGENT_META,
    execute: executeFitnessAgent,
  },
  workplace: {
    ...WORKPLACE_AGENT_META,
    execute: executeWorkplaceAgent,
  },
  general: {
    ...GENERAL_AGENT_META,
    execute: executeGeneralAgent,
  },
}

/**
 * Retrieves an agent definition by identifier.
 */
export function getAgentDefinition(agentId) {
  if (!agentId || typeof agentId !== 'string') return null
  return AGENT_REGISTRY[agentId] || null
}

/**
 * Lists all registered specialized agents.
 */
export function getAllAgents() {
  return Object.values(AGENT_REGISTRY)
}

/**
 * Lists currently operational agents vs upcoming/unavailable adapters.
 */
export function listAgentCapabilities() {
  return Object.values(AGENT_REGISTRY).map((agent) => ({
    id: agent.id,
    name: agent.name,
    shortLabel: agent.shortLabel,
    status: agent.status,
    description: agent.description,
    privacyScope: agent.privacyScope,
  }))
}
