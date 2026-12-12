/**
 * Automated Test Suite: Step 8 – Mobility AI Assistant & Central AI Orchestrator
 *
 * Verifies:
 * 1. Central AI Orchestrator (single-agent, multi-agent, general, ambiguous, unsupported, fault isolation, schema)
 * 2. Cycle Agent (recorded dates, estimates vs uncertainty rules, missing data, zero fabrication)
 * 3. Nutrition Agent (recorded meals, calorie/macro aggregation, missing nutrients, hydration, catalogue, scanner status)
 * 4. Fitness Agent (exercise discovery, preference-based routines, workout history, analytics, sets count, zero fabrication)
 * 5. Workplace Agent (honest unavailable status, no fabricated tasks, message confirmation rule, future provider contract)
 * 6. Privacy & Safety (domain-level context isolation, no Cycle leakage to Workplace/Fitness, medical boundaries, confirmation protocol)
 * 7. Voice Capabilities & Safety (unsupported fallback, error mapping, explicit trigger requirement, speech text formatting)
 */

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import {
  orchestrateQuery,
  classifyQuery,
  buildScopedAgentContext,
  normalizeAgentResponse,
  ROUTING_OUTCOMES,
} from '../src/services/aiOrchestrator.js'
import { AGENT_REGISTRY, listAgentCapabilities } from '../src/agents/agentRegistry.js'
import { executeCycleAgent } from '../src/agents/cycleAgent.js'
import { executeNutritionAgent } from '../src/agents/nutritionAgent.js'
import { executeFitnessAgent } from '../src/agents/fitnessAgent.js'
import { executeWorkplaceAgent, WORKPLACE_INTENTS } from '../src/agents/workplaceAgent.js'
import {
  getVoiceCapabilities,
  mapSpeechRecognitionError,
  canActivateVoice,
  cleanTextForSpeech,
} from '../src/services/voiceService.js'

const TODAY = '2026-12-12'

function buildSampleContexts() {
  return {
    cycle: {
      profile: {
        isConfigured: true,
        lastPeriodStart: '2026-12-01',
        cycleLengthDays: 29,
        periodLengthDays: 5,
        regularity: 'regular',
      },
      periods: [
        { id: 'p2', startDate: '2026-12-01', endDate: '2026-12-05', flowIntensity: 'Medium' },
        { id: 'p1', startDate: '2026-11-02', endDate: '2026-11-06', flowIntensity: 'Medium' },
      ],
      checkIns: [
        { id: 'c1', date: TODAY, energy: 'High', sleepHours: 8, physicalComfort: 'Comfortable', mood: 'Focused' },
      ],
    },
    nutrition: {
      profile: {
        isConfigured: true,
        age: 29,
        heightCm: 165,
        weightKg: 60,
        dietaryPreference: 'Vegetarian',
        activityLevel: 'Moderate',
        nutritionGoal: 'Balanced Energy',
        allergies: ['Peanuts'],
        preferredCuisines: ['South Indian'],
        notes: 'Private nutrition notes should be stripped from agent context',
      },
      todayDate: TODAY,
      hydrationByDate: { [TODAY]: 1.5 },
      mealRecords: {
        [TODAY]: {
          breakfast: [
            {
              id: 'm1',
              name: 'Idli (Steamed Rice Cake)',
              quantity: 2,
              source: 'ICMR-NIN IFCT 2017',
              isCustom: false,
              nutritionPerUnit: { calories: 58, protein: 2, carbohydrates: 12, fat: 0.2 },
            },
          ],
          lunch: [],
          dinner: [],
          snacks: [],
        },
      },
      customFoods: [],
    },
    fitness: {
      profile: {
        isConfigured: true,
        age: 29,
        heightCm: 165,
        weightKg: 60,
        primaryGoal: 'Improve flexibility',
        experienceLevel: 'Beginner',
        preferredCategories: ['Stretching', 'Yoga'],
        preferredDurationMinutes: 10,
        equipmentAvailability: 'No equipment',
        preferredEnvironment: 'Home',
        accessibilityConsiderations: 'Private medical accessibility notes',
        notes: 'Private fitness notes',
      },
      workoutRecords: [
        {
          id: 'rec_1',
          date: TODAY,
          title: '5-Minute Desk Reset',
          category: 'Stretching',
          durationMinutes: 5,
          status: 'completed',
          exercisesCompleted: 4,
          exercisesSkipped: 0,
          setsCompleted: 4,
          totalRepsCompleted: 13,
          completedAt: `${TODAY}T09:30:00.000Z`,
        },
      ],
    },
    workplace: {
      isAvailable: false,
    },
  }
}

describe('Step 8: Agent Registry & Response Contract', () => {
  it('registers all five specialized agents cleanly', () => {
    const caps = listAgentCapabilities()
    const ids = caps.map((c) => c.id)
    assert.deepStrictEqual(ids, ['cycle', 'nutrition', 'fitness', 'workplace', 'general'])
    assert.strictEqual(AGENT_REGISTRY.workplace.status, 'unavailable')
    assert.strictEqual(AGENT_REGISTRY.cycle.status, 'available')
  })

  it('normalizes partial or malformed agent outputs into consistent schema', () => {
    const normalized = normalizeAgentResponse({ message: 'Hello', status: 'invalid_status' }, 'nutrition')
    assert.strictEqual(normalized.agentId, 'nutrition')
    assert.strictEqual(normalized.agentName, 'Nutrition AI Agent')
    assert.strictEqual(normalized.status, 'error')
    assert.ok(Array.isArray(normalized.actions))
    assert.strictEqual(normalized.clarificationRequired, false)
  })
})

describe('Step 8: Central AI Orchestrator Routing', () => {
  const contexts = buildSampleContexts()

  it('routes single-agent requests accurately without calling unrelated agents', () => {
    const cycleRes = orchestrateQuery({ query: 'What is my current estimated cycle phase?', contexts })
    assert.strictEqual(cycleRes.routingOutcome, ROUTING_OUTCOMES.CYCLE_ONLY)
    assert.deepStrictEqual(cycleRes.routedAgents, ['cycle'])

    const nutritionRes = orchestrateQuery({ query: 'How many calories have I recorded today?', contexts })
    assert.strictEqual(nutritionRes.routingOutcome, ROUTING_OUTCOMES.NUTRITION_ONLY)
    assert.deepStrictEqual(nutritionRes.routedAgents, ['nutrition'])

    const fitnessRes = orchestrateQuery({ query: 'Suggest a workout based on my preferences', contexts })
    assert.strictEqual(fitnessRes.routingOutcome, ROUTING_OUTCOMES.FITNESS_ONLY)
    assert.deepStrictEqual(fitnessRes.routedAgents, ['fitness'])

    const workplaceRes = orchestrateQuery({ query: 'What are my pending tasks?', contexts })
    assert.strictEqual(workplaceRes.routingOutcome, ROUTING_OUTCOMES.WORKPLACE_ONLY)
    assert.deepStrictEqual(workplaceRes.routedAgents, ['workplace'])
  })

  it('routes multi-agent queries to exact relevant domains', () => {
    const r1 = orchestrateQuery({ query: 'Summarize my nutrition and fitness activity.', contexts })
    assert.strictEqual(r1.routingOutcome, ROUTING_OUTCOMES.MULTI_AGENT)
    assert.deepStrictEqual(r1.routedAgents, ['nutrition', 'fitness'])
    assert.strictEqual(r1.agentResponses.length, 2)

    const r2 = orchestrateQuery({ query: 'Show my wellness check-ins and recent workouts.', contexts })
    assert.strictEqual(r2.routingOutcome, ROUTING_OUTCOMES.MULTI_AGENT)
    assert.deepStrictEqual(r2.routedAgents, ['cycle', 'fitness'])

    const r3 = orchestrateQuery({
      query: 'I have 15 minutes. Suggest a meal-planning action and a short workout.',
      contexts,
    })
    assert.strictEqual(r3.routingOutcome, ROUTING_OUTCOMES.MULTI_AGENT)
    assert.deepStrictEqual(r3.routedAgents, ['nutrition', 'fitness'])

    const r4 = orchestrateQuery({ query: 'Show my tasks and recent workouts.', contexts })
    assert.strictEqual(r4.routingOutcome, ROUTING_OUTCOMES.MULTI_AGENT)
    assert.deepStrictEqual([...r4.routedAgents].sort(), ['fitness', 'workplace'])
    assert.strictEqual(r4.status, 'partial_success')
    const wpPart = r4.agentResponses.find((a) => a.agentId === 'workplace')
    const fitPart = r4.agentResponses.find((a) => a.agentId === 'fitness')
    assert.strictEqual(wpPart.status, 'unavailable')
    assert.strictEqual(fitPart.status, 'success')

    const r5 = orchestrateQuery({ query: 'Give me an overview of my wellness activity.', contexts })
    assert.strictEqual(r5.routingOutcome, ROUTING_OUTCOMES.MULTI_AGENT)
    assert.deepStrictEqual(r5.routedAgents, ['cycle', 'nutrition', 'fitness'])
  })

  it('handles general assistance, ambiguous prompts, and unsupported requests cleanly', () => {
    const hello = orchestrateQuery({ query: 'Hello!', contexts })
    assert.strictEqual(hello.routingOutcome, ROUTING_OUTCOMES.GENERAL_ASSISTANCE)
    assert.strictEqual(hello.status, 'success')

    const ambiguous = orchestrateQuery({ query: 'summary', contexts })
    assert.strictEqual(ambiguous.routingOutcome, ROUTING_OUTCOMES.AMBIGUOUS)
    assert.strictEqual(ambiguous.agentResponses[0].clarificationRequired, true)

    const unsupported = orchestrateQuery({ query: 'Book me a flight to London next Friday', contexts })
    assert.strictEqual(unsupported.routingOutcome, ROUTING_OUTCOMES.UNSUPPORTED)
    assert.strictEqual(unsupported.agentResponses[0].status, 'unavailable')
  })

  it('handles individual agent failures without losing sibling responses in multi-agent routing', () => {
    const result = orchestrateQuery({
      query: 'Summarize my nutrition and fitness activity.',
      contexts,
      registryOverrides: {
        nutrition: {
          name: 'Nutrition AI Agent',
          execute: () => {
            throw new Error('Simulated runtime adapter failure')
          },
        },
      },
    })

    assert.strictEqual(result.routingOutcome, ROUTING_OUTCOMES.MULTI_AGENT)
    assert.strictEqual(result.status, 'partial_success')
    const nutPart = result.agentResponses.find((r) => r.agentId === 'nutrition')
    const fitPart = result.agentResponses.find((r) => r.agentId === 'fitness')
    assert.strictEqual(nutPart.status, 'error')
    assert.strictEqual(fitPart.status, 'success')
    assert.ok(fitPart.message.includes('1 session'))
  })
})

describe('Step 8: Cycle AI Agent Accuracy & Uncertainty Rules', () => {
  it('uses recorded cycle data and distinguishes estimates', () => {
    const contexts = buildSampleContexts()
    const res = executeCycleAgent({
      query: 'What is my current estimated cycle phase?',
      scopedContext: { ...contexts.cycle, asOfDate: new Date('2026-12-12T12:00:00') },
    })
    assert.strictEqual(res.status, 'success')
    assert.ok(res.message.includes('2026-12-01') || res.message.includes('Day'))
    assert.ok(res.actions.some((a) => a.path.startsWith('/employee/cycle')))
  })

  it('never assumes default 28-day cycle or invents missing dates when unconfigured', () => {
    const res = executeCycleAgent({
      query: 'What is my current estimated cycle phase?',
      scopedContext: {
        profile: { isConfigured: false, lastPeriodStart: null, cycleLengthDays: null, regularity: 'regular' },
        periods: [],
        checkIns: [],
      },
    })
    assert.strictEqual(res.status, 'success')
    assert.ok(res.message.toLowerCase().includes('not configured') || res.message.toLowerCase().includes('no'))
    assert.ok(!res.message.includes('28 days'))
  })

  it('explains cycle insights and where to update cycle settings accurately', () => {
    const contexts = buildSampleContexts()
    const updateRes = executeCycleAgent({
      query: 'Where can I update my cycle information?',
      scopedContext: contexts.cycle,
    })
    assert.ok(updateRes.actions.some((a) => a.path === '/employee/cycle/settings'))

    const insightsRes = executeCycleAgent({
      query: 'Explain my cycle insights.',
      scopedContext: contexts.cycle,
    })
    assert.strictEqual(insightsRes.status, 'success')
    assert.ok(insightsRes.message.includes('29 days'))
  })
})

describe('Step 8: Nutrition AI Agent Calculations & Honesty', () => {
  it('computes real daily & meal-slot totals from NutritionContext records', () => {
    const contexts = buildSampleContexts()
    const breakfastRes = executeNutritionAgent({
      query: 'What did I record for breakfast?',
      scopedContext: contexts.nutrition,
    })
    assert.strictEqual(breakfastRes.status, 'success')
    assert.ok(breakfastRes.message.includes('116 kcal'))
    assert.ok(breakfastRes.message.includes('Idli'))

    const waterRes = executeNutritionAgent({
      query: 'How much water have I recorded today?',
      scopedContext: contexts.nutrition,
    })
    assert.ok(waterRes.message.includes('1.5 L'))
  })

  it('flags missing nutrients without silently assuming complete totals and never fabricates empty days', () => {
    const incompleteRes = executeNutritionAgent({
      query: 'How many calories have I recorded today?',
      scopedContext: {
        todayDate: TODAY,
        hydrationByDate: {},
        mealRecords: {
          [TODAY]: {
            breakfast: [
              {
                id: 'x1',
                name: 'Homemade Bowl',
                quantity: 1,
                isCustom: true,
                nutritionPerUnit: { calories: 200, protein: null, carbohydrates: 30, fat: null },
              },
            ],
            lunch: [],
            dinner: [],
            snacks: [],
          },
        },
      },
    })
    assert.strictEqual(incompleteRes.data.hasMissingValues, true)
    assert.ok(incompleteRes.message.toLowerCase().includes('incomplete') || incompleteRes.safetyNotice)

    const emptyRes = executeNutritionAgent({
      query: 'How many calories have I recorded today?',
      scopedContext: { todayDate: TODAY, mealRecords: {}, hydrationByDate: {} },
    })
    assert.strictEqual(emptyRes.data.hasAnyMeals, false)
    assert.strictEqual(emptyRes.data.calories, null)
  })

  it('explains food catalogue items as approximate and reports scanner provider status honestly', () => {
    const lookup = executeNutritionAgent({
      query: 'Explain the nutrition information of Idli',
      scopedContext: { todayDate: TODAY, mealRecords: {}, hydrationByDate: {} },
    })
    assert.ok(lookup.message.includes('Idli'))
    assert.ok(lookup.message.includes('Approximate'))

    const scanner = executeNutritionAgent({
      query: 'Can you scan my food photo?',
      scopedContext: { todayDate: TODAY, mealRecords: {}, hydrationByDate: {} },
    })
    assert.strictEqual(scanner.data.providerConfigured, false)
    assert.ok(scanner.message.toLowerCase().includes('not configured'))
  })
})

describe('Step 8: Fitness AI Agent Integration & Non-Fabrication', () => {
  it('uses actual workout records and analytics without fabricating stats when empty', () => {
    const contexts = buildSampleContexts()
    const setsRes = executeFitnessAgent({
      query: 'How many sets did I complete?',
      scopedContext: contexts.fitness,
    })
    assert.strictEqual(setsRes.status, 'success')
    assert.strictEqual(setsRes.data.totalSetsCompleted, 4)

    const emptyWeekly = executeFitnessAgent({
      query: 'Summarize my fitness activity this week.',
      scopedContext: { profile: contexts.fitness.profile, workoutRecords: [] },
    })
    assert.strictEqual(emptyWeekly.data.totalSessions, 0)
    assert.ok(emptyWeekly.message.includes('No workout sessions'))
  })

  it('recommends routines based on stated preferences and returns start_workout action', () => {
    const contexts = buildSampleContexts()
    const res = executeFitnessAgent({
      query: 'Help me start a guided routine',
      scopedContext: contexts.fitness,
    })
    assert.strictEqual(res.status, 'success')
    assert.ok(res.actions.some((a) => a.type === 'start_workout' && a.routineId))
  })
})

describe('Step 8: Workplace Agent Unavailable State & Adapter Contract', () => {
  it('returns honest unavailable response without fabricating tasks or assignments', () => {
    const res = executeWorkplaceAgent({ query: 'What are my pending tasks?' })
    assert.strictEqual(res.agentId, 'workplace')
    assert.strictEqual(res.status, 'unavailable')
    assert.strictEqual(res.data.intent, WORKPLACE_INTENTS.PENDING_TASKS)
    assert.strictEqual(res.data.isAvailable, false)
    assert.ok(res.actions.some((a) => a.path === '/employee/tasks'))
  })

  it('requires explicit confirmation contract for future workplace message drafting and never marks sent', () => {
    const res = executeWorkplaceAgent({ query: 'Draft a message to my manager about deliverables' })
    assert.strictEqual(res.status, 'unavailable')
    assert.strictEqual(res.data.intent, WORKPLACE_INTENTS.DRAFT_MESSAGE)
    assert.strictEqual(res.confirmationRequired?.requiresExplicitApproval, true)
    assert.strictEqual(res.confirmationRequired?.executed, false)
  })
})

describe('Step 8: Domain Privacy Isolation & Safety Guardrails', () => {
  it('isolates contexts per domain and prevents Cycle leakage into Workplace or Fitness', () => {
    const fullContexts = buildSampleContexts()

    const wpScope = buildScopedAgentContext('workplace', fullContexts)
    assert.strictEqual(wpScope.cycle, undefined)
    assert.strictEqual(wpScope.nutrition, undefined)
    assert.strictEqual(wpScope.fitness, undefined)
    assert.strictEqual('periods' in wpScope, false)

    const fitScope = buildScopedAgentContext('fitness', fullContexts)
    assert.strictEqual(fitScope.cycle, undefined)
    // Unnecessary measurements & private notes stripped
    assert.strictEqual(fitScope.profile.age, undefined)
    assert.strictEqual(fitScope.profile.weightKg, undefined)
    assert.strictEqual(fitScope.profile.accessibilityConsiderations, undefined)

    const nutScope = buildScopedAgentContext('nutrition', fullContexts)
    assert.strictEqual(nutScope.cycle, undefined)
    assert.strictEqual(nutScope.profile.age, undefined)
    assert.strictEqual(nutScope.profile.notes, undefined)
  })

  it('never leaks cycle data into workplace responses even if cycle data exists in orchestrator contexts', () => {
    const contexts = buildSampleContexts()
    const res = orchestrateQuery({
      query: 'Show my tasks and workload summary',
      contexts,
    })
    const serialized = JSON.stringify(res).toLowerCase()
    assert.strictEqual(serialized.includes('2026-12-01'), false)
    assert.strictEqual(serialized.includes('menstrual'), false)
    assert.strictEqual(serialized.includes('follicular'), false)
  })

  it('preserves medical safety boundaries and requires confirmation for mutation commands', () => {
    const contexts = buildSampleContexts()

    const injury = orchestrateQuery({ query: 'My knee hurts when squatting, cure my knee pain', contexts })
    assert.strictEqual(injury.status, 'safety_notice')
    assert.ok(injury.safetyNotices.length > 0)

    const mutation = orchestrateQuery({ query: 'Delete my period history now', contexts })
    assert.strictEqual(mutation.confirmationRequired?.requiresExplicitApproval, true)
    assert.strictEqual(mutation.confirmationRequired?.executed, false)

    const cls = classifyQuery('Log 2 idlis for me automatically')
    assert.strictEqual(cls.isMutationRequest, true)
  })
})

describe('Step 8: Progressive Voice Capabilities & Safety Rules', () => {
  it('gracefully handles unsupported browser environments without crashing', () => {
    const caps = getVoiceCapabilities(undefined)
    assert.strictEqual(caps.speechRecognitionSupported, false)
    assert.strictEqual(caps.speechSynthesisSupported, false)
    assert.strictEqual(caps.RecognitionConstructor, null)

    const gate = canActivateVoice({ explicitUserAction: true, supported: caps.speechRecognitionSupported })
    assert.strictEqual(gate.allowed, false)
    assert.ok(gate.reason.includes('not supported'))
  })

  it('enforces explicit employee interaction before activating microphone', () => {
    const unprompted = canActivateVoice({ explicitUserAction: false, supported: true })
    assert.strictEqual(unprompted.allowed, false)

    const explicit = canActivateVoice({ explicitUserAction: true, supported: true })
    assert.strictEqual(explicit.allowed, true)
  })

  it('maps speech recognition errors to helpful fallback guidance and cleans text for TTS', () => {
    assert.ok(mapSpeechRecognitionError('not-allowed').includes('permission was denied'))
    assert.ok(mapSpeechRecognitionError('no-speech').includes('No speech'))
    assert.ok(mapSpeechRecognitionError('audio-capture').includes('No microphone'))

    const cleaned = cleanTextForSpeech('### Summary\n**Cycle Day 12**: Check [Calendar](/employee/cycle/calendar)')
    assert.strictEqual(cleaned, 'Summary Cycle Day 12: Check Calendar')
  })
})
