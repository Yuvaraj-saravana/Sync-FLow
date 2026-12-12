/**
 * SYNC FLOW – Mobility AI Central Assistant Page (Step 8)
 *
 * Unified conversational interface backed by the Central AI Orchestrator
 * and five specialized domain agents:
 * - Cycle AI Agent (Employee-Private, Session-Only)
 * - Nutrition AI Agent (Session-Only)
 * - Fitness AI Agent (Session-Only)
 * - Workplace AI Agent (Upcoming Module Adapter)
 * - Mobility Coordinator Agent (Capabilities & Safety)
 *
 * Includes progressive browser-native Voice Input (STT with review-before-send)
 * and Voice Output (TTS with explicit play/stop & enable/disable toggle).
 */

import { useState, useRef, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bot,
  Send,
  Trash2,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Square,
  Play,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  ExternalLink,
  User,
  Clock,
  Info,
  Lock,
  Layers,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react'

import PageContainer from '../../../components/layout/PageContainer'
import Badge from '../../../components/common/Badge'
import { useCycle } from '../../../context/useCycle'
import { useNutrition } from '../../../context/useNutrition'
import { useFitness } from '../../../context/useFitness'
import { useWorkplace } from '../../../context/useWorkplace'
import { useVoiceAssistant } from '../../../hooks/useVoiceAssistant'
import {
  orchestrateQuery,
  MOBILITY_SUGGESTED_PROMPTS,
} from '../../../services/aiOrchestrator'
import { listAgentCapabilities } from '../../../agents/agentRegistry'
import { getRoutineById, getExerciseById } from '../../../services/exerciseService'
import { getTodayDateString } from '../../../utils/dateUtils'

const AGENT_BADGE_VARIANTS = {
  cycle: 'purple',
  nutrition: 'teal',
  fitness: 'rose',
  workplace: 'amber',
  general: 'slate',
}

function formatMessageTime(date = new Date()) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function buildWelcomeMessage() {
  return {
    id: 'mobility-welcome',
    sender: 'assistant',
    timestamp: formatMessageTime(),
    routingOutcome: 'general_assistance',
    summaryMessage:
      "Hello! I'm your SYNC FLOW Mobility AI Assistant. I can help you understand your wellness information, explore nutrition, plan workouts, and navigate your workplace activities.",
    capabilitiesOverview: true,
    agentResponses: [],
    actions: [
      { type: 'prompt', label: 'Summarize nutrition & fitness', query: 'Summarize my nutrition and fitness activity' },
      { type: 'prompt', label: 'Estimated cycle phase', query: 'What is my current estimated cycle phase?' },
      { type: 'prompt', label: '15-min meal & workout idea', query: 'I have 15 minutes. Suggest a meal-planning action and a short workout' },
      { type: 'prompt', label: 'Tasks & recent workouts', query: 'Show my tasks and recent workouts' },
    ],
  }
}

/**
 * Lightweight inline text renderer supporting **bold** and line breaks safely without dangerouslySetInnerHTML.
 */
function FormattedText({ text }) {
  if (!text) return null
  const lines = String(text).split('\n')

  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, lineIdx) => {
        if (!line.trim()) {
          return <div key={lineIdx} className="h-1" />
        }
        const parts = line.split(/(\*\*.*?\*\*)/g)
        return (
          <p key={lineIdx}>
            {parts.map((part, pIdx) => {
              if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
                return (
                  <strong key={pIdx} className="font-semibold text-slate-900">
                    {part.slice(2, -2)}
                  </strong>
                )
              }
              return <span key={pIdx}>{part}</span>
            })}
          </p>
        )
      })}
    </div>
  )
}

export default function MobilityAssistantPage() {
  const navigate = useNavigate()

  // Live session-only contexts (scoped inside orchestrator before passing to agents)
  const { profile: cycleProfile, periods, checkIns } = useCycle()
  const {
    profile: nutritionProfile,
    mealRecords,
    customFoods,
    hydrationByDate,
  } = useNutrition()
  const {
    profile: fitnessProfile,
    workoutRecords,
    activitySummary,
    createWorkoutSession,
  } = useFitness()
  const {
    tasks: workplaceTasks,
    availabilityPreferences: workplacePreferences,
  } = useWorkplace()

  const agentCapabilities = useMemo(() => listAgentCapabilities(), [])

  const [messages, setMessages] = useState(() => [buildWelcomeMessage()])
  const [inputValue, setInputValue] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [showAgentsPanel, setShowAgentsPanel] = useState(false)

  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const {
    speechRecognitionSupported,
    speechSynthesisSupported,
    isListening,
    interimTranscript,
    voiceError,
    clearVoiceError,
    startListening,
    stopListening,
    voiceOutputEnabled,
    toggleVoiceOutput,
    speakingMessageId,
    speak,
    stopSpeaking,
  } = useVoiceAssistant({
    // Progressive enhancement: place recognized transcript in editable input for review before submit
    onTranscriptReady: (recognizedText) => {
      setInputValue((prev) => {
        const trimmedPrev = prev.trim()
        return trimmedPrev ? `${trimmedPrev} ${recognizedText}` : recognizedText
      })
      inputRef.current?.focus()
    },
  })

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isProcessing])

  const submitQuery = (explicitText) => {
    const query = String(explicitText !== undefined ? explicitText : inputValue).trim()
    if (!query || isProcessing) return

    if (isListening) {
      stopListening()
    }
    clearVoiceError()

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: formatMessageTime(),
    }

    setMessages((prev) => [...prev, userMsg])
    if (explicitText === undefined) {
      setInputValue('')
    }
    setIsProcessing(true)

    setTimeout(() => {
      const todayDate = getTodayDateString()
      const orchestrated = orchestrateQuery({
        query,
        contexts: {
          cycle: {
            profile: cycleProfile,
            periods,
            checkIns,
          },
          nutrition: {
            profile: nutritionProfile,
            mealRecords,
            customFoods,
            hydrationByDate: hydrationByDate || {},
            todayDate,
          },
          fitness: {
            profile: fitnessProfile,
            workoutRecords,
            activitySummary,
          },
          workplace: {
            isAvailable: true,
            tasks: workplaceTasks,
            availabilityPreferences: workplacePreferences,
          },
        },
      })

      const assistantMsg = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        timestamp: formatMessageTime(),
        routingOutcome: orchestrated.routingOutcome,
        routedAgents: orchestrated.routedAgents,
        status: orchestrated.status,
        summaryMessage: orchestrated.summaryMessage,
        agentResponses: orchestrated.agentResponses,
        actions: orchestrated.actions,
        safetyNotices: orchestrated.safetyNotices,
        confirmationRequired: orchestrated.confirmationRequired,
      }

      setMessages((prev) => [...prev, assistantMsg])
      setIsProcessing(false)
    }, 180)
  }

  const handleClearConversation = () => {
    stopSpeaking()
    if (isListening) stopListening()
    setMessages([buildWelcomeMessage()])
  }

  const handleAction = (action) => {
    if (!action) return

    if (action.type === 'prompt' && action.query) {
      submitQuery(action.query)
      return
    }

    if (action.type === 'start_workout') {
      if (action.routineId) {
        const routine = getRoutineById(action.routineId)
        if (routine) {
          const movementsWithRef = (routine.movements || []).map((m) => ({
            ...m,
            exerciseRef: getExerciseById(m.exerciseId),
          }))
          const res = createWorkoutSession({
            routine: { ...routine, movements: movementsWithRef },
          })
          if (res.success && res.session) {
            navigate(`/employee/fitness/session/${res.session.id}`)
            return
          }
        }
      }
      if (action.exerciseId) {
        const exercise = getExerciseById(action.exerciseId)
        if (exercise) {
          const res = createWorkoutSession({ exercise })
          if (res.success && res.session) {
            navigate(`/employee/fitness/session/${res.session.id}`)
            return
          }
        }
      }
    }

    if (action.path) {
      navigate(action.path)
    }
  }

  const getSpeakableText = (msg) => {
    if (msg.agentResponses && msg.agentResponses.length > 0) {
      return msg.agentResponses.map((r) => `${r.agentName}: ${r.message}`).join('. ')
    }
    return msg.summaryMessage || ''
  }

  return (
    <PageContainer
      title="Mobility AI Assistant"
      subtitle="Central rule-based orchestrator coordinating your private wellness, nutrition, fitness, and workspace guidance"
      badge={
        <Badge variant="purple" size="md">
          <Bot className="w-3.5 h-3.5 text-purple-600" />
          <span>Multi-Agent Orchestrator v1</span>
        </Badge>
      }
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAgentsPanel((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200/80 rounded-xl transition-colors cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{showAgentsPanel ? 'Hide Agents' : '5 Agents Status'}</span>
          </button>

          {speechSynthesisSupported && (
            <button
              type="button"
              onClick={toggleVoiceOutput}
              aria-pressed={voiceOutputEnabled}
              title={voiceOutputEnabled ? 'Disable spoken audio controls' : 'Enable spoken audio controls'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                voiceOutputEnabled
                  ? 'text-teal-700 bg-teal-50 border-teal-200/80 hover:bg-teal-100'
                  : 'text-slate-600 bg-slate-100 border-slate-200 hover:bg-slate-200'
              }`}
            >
              {voiceOutputEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{voiceOutputEnabled ? 'Voice Audio Ready' : 'Voice Audio Off'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleClearConversation}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Chat</span>
          </button>
        </div>
      }
    >
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Privacy & Deterministic Architecture Notice */}
        <div className="bg-purple-50/70 border border-purple-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-purple-950">
          <div className="flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-purple-700 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Employee-Private &amp; Session-Only:</strong> Mobility AI routes queries deterministically across scoped domain adapters in React memory only. No external AI provider is connected, no audio is stored or transmitted externally, and conversations clear when the page reloads.
            </p>
          </div>
          <Badge variant="sage" size="sm" className="shrink-0 self-start sm:self-center">
            <ShieldCheck className="w-3 h-3" />
            <span>Domain Isolated</span>
          </Badge>
        </div>

        {/* Expandable 5 Specialized Agents Registry Panel */}
        {showAgentsPanel && (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-600" />
                <span>Registered Domain Agents (Strict Context Boundaries)</span>
              </h2>
              <span className="text-[11px] text-slate-500">5 Modular Adapters</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {agentCapabilities.map((agent) => (
                <div
                  key={agent.id}
                  className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-slate-900">{agent.name}</span>
                      <Badge
                        variant={agent.status === 'available' ? 'sage' : 'amber'}
                        size="sm"
                      >
                        {agent.status === 'available' ? 'Active' : 'Upcoming'}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{agent.description}</p>
                  </div>
                  <p className="text-[10px] text-slate-500 border-t border-slate-200/70 pt-1.5">
                    {agent.privacyScope}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Main Chat Workspace */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden flex flex-col h-[660px]">
          {/* Messages Thread */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-slate-50/30">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user'

              if (isUser) {
                return (
                  <div key={msg.id} className="flex gap-3 max-w-2xl ml-auto flex-row-reverse">
                    <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="bg-slate-900 text-white rounded-2xl rounded-tr-none px-4 py-3 text-sm leading-relaxed shadow-2xs">
                      <p className="whitespace-pre-line">{msg.text}</p>
                      <span className="text-[10px] text-slate-400 mt-1.5 block text-right">
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                )
              }

              const speakable = getSpeakableText(msg)
              const isCurrentlySpeaking = speakingMessageId === msg.id

              return (
                <div key={msg.id} className="flex gap-3 max-w-4xl mr-auto">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-700 to-indigo-800 text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <Bot className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0 space-y-3">
                    {/* Orchestrator Header Strip + Summary */}
                    <div className="bg-white border border-slate-200/80 rounded-2xl rounded-tl-none p-4 shadow-2xs space-y-3">
                      {/* Participating Agent Chips & Audio Controls */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {msg.agentResponses?.length > 0 ? (
                            msg.agentResponses.map((resp) => (
                              <Badge
                                key={resp.agentId}
                                variant={AGENT_BADGE_VARIANTS[resp.agentId] || 'purple'}
                                size="sm"
                              >
                                <Sparkles className="w-3 h-3" />
                                <span>{resp.agentName}</span>
                              </Badge>
                            ))
                          ) : (
                            <Badge variant="purple" size="sm">
                              <Sparkles className="w-3 h-3" />
                              <span>Mobility AI Central Orchestrator</span>
                            </Badge>
                          )}

                          {msg.routingOutcome === 'multi_agent' && (
                            <Badge variant="slate" size="sm">Multi-Agent</Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {speechSynthesisSupported && voiceOutputEnabled && speakable && (
                            <button
                              type="button"
                              onClick={() =>
                                isCurrentlySpeaking ? stopSpeaking() : speak(speakable, msg.id)
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                                isCurrentlySpeaking
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                              title={isCurrentlySpeaking ? 'Stop audio playback' : 'Read response aloud'}
                            >
                              {isCurrentlySpeaking ? (
                                <>
                                  <Square className="w-3 h-3 fill-current" />
                                  <span>Stop</span>
                                </>
                              ) : (
                                <>
                                  <Play className="w-3 h-3 fill-current" />
                                  <span>Listen</span>
                                </>
                              )}
                            </button>
                          )}
                          <span className="text-[10px] text-slate-400 font-mono">{msg.timestamp}</span>
                        </div>
                      </div>

                      {/* Welcome Screen Capabilities Overview */}
                      {msg.capabilitiesOverview ? (
                        <div className="space-y-3">
                          <FormattedText text={msg.summaryMessage} />
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                            <div className="p-3 rounded-xl bg-purple-50/60 border border-purple-100 text-xs">
                              <div className="flex items-center gap-1.5 font-bold text-purple-900 mb-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />
                                <span>Active Wellness Modules</span>
                              </div>
                              <p className="text-purple-800/90 text-[11px] leading-relaxed">
                                Cycle &amp; Bio-Rhythm, Nutrition Meal Logs &amp; Catalogue, and Fitness Workouts &amp; Analytics.
                              </p>
                            </div>
                            <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200/70 text-xs">
                              <div className="flex items-center gap-1.5 font-bold text-teal-900 mb-1">
                                <Clock className="w-3.5 h-3.5 text-teal-600" />
                                <span>Employee Workplace &amp; Tasks</span>
                              </div>
                              <p className="text-teal-800 text-[11px] leading-relaxed">
                                Assigned tasks, deadlines, workload summaries, and availability preferences are active (Team Leader assignment &amp; messaging upcoming).
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : msg.agentResponses?.length === 1 ? (
                        /* Single-Agent Response Content */
                        <div className="space-y-3 text-slate-700">
                          {msg.agentResponses[0].status === 'unavailable' && (
                            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900 flex items-center gap-2">
                              <Info className="w-4 h-4 text-amber-600 shrink-0" />
                              <span className="font-medium">Capability Not Yet Available</span>
                            </div>
                          )}

                          {msg.agentResponses[0].status === 'needs_clarification' && (
                            <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-200/80 text-xs text-purple-900 flex items-center gap-2">
                              <HelpCircle className="w-4 h-4 text-purple-600 shrink-0" />
                              <span className="font-medium">
                                {msg.agentResponses[0].clarificationPrompt || 'Clarification or Confirmation Needed'}
                              </span>
                            </div>
                          )}

                          <FormattedText text={msg.agentResponses[0].message} />

                          {/* Structured Factual Cards if provided */}
                          {msg.agentResponses[0].data?.cards?.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                              {msg.agentResponses[0].data.cards.map((card, cIdx) => (
                                <div key={cIdx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                    {card.label}
                                  </p>
                                  <p className="text-xs font-bold text-slate-800 mt-0.5">{card.value}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="text-[11px] text-slate-400 pt-1">
                            Source: {msg.agentResponses[0].source}
                          </div>
                        </div>
                      ) : (
                        /* Multi-Agent Coordinated Breakdown */
                        <div className="space-y-3">
                          <div className="text-xs text-slate-600">
                            <FormattedText text={msg.summaryMessage} />
                          </div>

                          <div className="grid grid-cols-1 gap-3">
                            {msg.agentResponses?.map((resp) => (
                              <div
                                key={resp.agentId}
                                className={`p-3.5 rounded-xl border space-y-2 ${
                                  resp.status === 'unavailable'
                                    ? 'bg-amber-50/50 border-amber-200/80'
                                    : resp.status === 'error'
                                    ? 'bg-rose-50/50 border-rose-200/80'
                                    : 'bg-slate-50/70 border-slate-200/80'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <Badge
                                    variant={AGENT_BADGE_VARIANTS[resp.agentId] || 'purple'}
                                    size="sm"
                                  >
                                    {resp.agentName}
                                  </Badge>
                                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                    {resp.status === 'unavailable'
                                      ? 'Unavailable'
                                      : resp.status === 'error'
                                      ? 'Error'
                                      : 'Verified'}
                                  </span>
                                </div>

                                <div className="text-slate-700">
                                  <FormattedText text={resp.message} />
                                </div>

                                <p className="text-[10px] text-slate-400">Source: {resp.source}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Safety Notices */}
                      {msg.safetyNotices?.length > 0 && (
                        <div className="p-3 bg-rose-50/70 border border-rose-200/80 rounded-xl text-xs text-rose-900 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <span>{msg.safetyNotices.join(' ')}</span>
                        </div>
                      )}

                      {/* Confirmation Safeguard Banner */}
                      {msg.confirmationRequired && (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2">
                          <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>
                            <strong>Action Confirmation Policy:</strong> {msg.confirmationRequired.description} (No changes were executed automatically.)
                          </span>
                        </div>
                      )}

                      {/* Working Navigation / Prompt / Workout Actions */}
                      {msg.actions?.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                          {msg.actions.map((act, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleAction(act)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                                act.type === 'start_workout'
                                  ? 'bg-purple-700 text-white hover:bg-purple-800 shadow-2xs'
                                  : act.type === 'prompt'
                                  ? 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                                  : 'bg-purple-50 text-purple-700 border border-purple-200/80 hover:bg-purple-100'
                              }`}
                            >
                              {act.type === 'start_workout' && <Play className="w-3 h-3 fill-current" />}
                              <span>{act.label}</span>
                              {act.type === 'navigate' && <ExternalLink className="w-3 h-3" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}

            {isProcessing && (
              <div className="flex gap-3 max-w-md">
                <div className="w-8 h-8 rounded-full bg-purple-700 text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-2 text-xs text-slate-500 shadow-2xs">
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce [animation-delay:0.3s]" />
                  <span>Routing request through specialized agents...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Voice Status & Error Feedback Banner */}
          {(isListening || voiceError || !speechRecognitionSupported) && (
            <div className="px-4 py-2 bg-slate-50 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
              {isListening ? (
                <div className="flex items-center gap-2 text-purple-800 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                  <span>
                    Listening... {interimTranscript ? `"${interimTranscript}"` : 'Speak clearly, then review your recognized text below before sending.'}
                  </span>
                </div>
              ) : voiceError ? (
                <div className="flex items-center gap-2 text-rose-700">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{voiceError}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-slate-500">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>Browser speech recognition is unavailable in this environment—text input is active.</span>
                </div>
              )}

              {voiceError && (
                <button
                  type="button"
                  onClick={clearVoiceError}
                  className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Dismiss
                </button>
              )}
            </div>
          )}

          {/* Suggested Prompts Bar */}
          <div className="border-t border-slate-100 bg-white px-4 py-2.5 overflow-x-auto">
            <div className="flex items-center gap-2 min-w-max">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Try asking:
              </span>
              {MOBILITY_SUGGESTED_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => submitQuery(prompt)}
                  className="px-3 py-1 text-xs font-medium bg-slate-50 hover:bg-purple-50 text-slate-700 hover:text-purple-800 border border-slate-200 hover:border-purple-200 rounded-full transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Input Bar with Optional Voice Control */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submitQuery()
            }}
            className="p-3.5 border-t border-slate-200/80 bg-white flex items-center gap-2"
          >
            <button
              type="button"
              disabled={!speechRecognitionSupported || isProcessing}
              onClick={() => (isListening ? stopListening() : startListening())}
              aria-label={isListening ? 'Stop voice listening' : 'Start voice input'}
              title={
                !speechRecognitionSupported
                  ? 'Voice recognition unavailable in this browser'
                  : isListening
                  ? 'Stop listening'
                  : 'Speak your question (review text before sending)'
              }
              className={`p-2.5 rounded-xl border transition-all shrink-0 ${
                !speechRecognitionSupported
                  ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                  : isListening
                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs cursor-pointer'
                  : 'bg-slate-50 text-slate-600 hover:text-purple-700 hover:bg-purple-50 border-slate-200 cursor-pointer'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask Mobility AI about cycle phase, nutrition, workouts, or multi-domain summaries..."
              aria-label="Message Mobility AI Assistant"
              disabled={isProcessing}
              className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all text-slate-900 placeholder:text-slate-400"
            />

            <button
              type="submit"
              disabled={!inputValue.trim() || isProcessing}
              aria-label="Send message"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition-colors shadow-2xs shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </PageContainer>
  )
}
