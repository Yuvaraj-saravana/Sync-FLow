import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Send,
  Trash2,
  AlertTriangle,
  Play,
  ExternalLink,
  Bot,
  User,
  Clock,
  Dumbbell,
  ShieldCheck,
  ChevronRight,
  Info
} from 'lucide-react';
import { useFitness } from '../../../context/useFitness';
import {
  processFitnessAssistantQuery,
  SUGGESTED_ASSISTANT_QUERIES
} from '../../../services/fitnessAssistantService';
import PageContainer from '../../../components/layout/PageContainer';
import Badge from '../../../components/common/Badge';
import FitnessNavigation from '../../../components/fitness/FitnessNavigation';

const INITIAL_WELCOME_MESSAGE = {
  id: 'welcome-1',
  sender: 'assistant',
  text: "Hello! I'm your SYNC FLOW Fitness Assistant. I can guide you through our exercise catalogue, recommend guided routines tailored to your workplace routine, explain movement techniques, and review your workout history. How can I assist your physical well-being today?",
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  intent: 'welcome',
  actions: [
    { type: 'query_chip', label: 'Desk break exercises', query: 'Can you show me quick desk break exercises?' },
    { type: 'query_chip', label: 'Posture stretch routine', query: 'Recommend a gentle posture routine' },
    { type: 'query_chip', label: 'Low impact movements', query: 'Show beginner low impact exercises' },
    { type: 'query_chip', label: 'My workout history', query: 'How many workouts have I completed?' }
  ]
};

export default function FitnessAssistantPage() {
  const navigate = useNavigate();
  const { profile, workoutRecords, startWorkoutSession } = useFitness();

  const [messages, setMessages] = useState([INITIAL_WELCOME_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  const handleSendMessage = (textToSend) => {
    const query = (textToSend || inputValue).trim();
    if (!query || isProcessing) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsProcessing(true);

    // Context-aware processing (in-memory, deterministic)
    setTimeout(() => {
      const response = processFitnessAssistantQuery(query, {
        profile,
        workoutRecords
      });

      const assistantMessage = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        intent: response.intent,
        data: response.data,
        actions: response.actions
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsProcessing(false);
    }, 250);
  };

  const handleClearChat = () => {
    setMessages([
      {
        ...INITIAL_WELCOME_MESSAGE,
        id: `welcome-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const handleStartRoutine = (routine) => {
    if (!routine) return;
    const session = startWorkoutSession(routine.title, routine.exercises, {
      routineId: routine.id,
      category: routine.category,
      estimatedMinutes: routine.estimatedMinutes
    });
    if (session?.id) {
      navigate(`/employee/fitness/session/${session.id}`);
    }
  };

  const handleStartExercise = (exercise) => {
    if (!exercise) return;
    const session = startWorkoutSession(exercise.name, [exercise], {
      exerciseId: exercise.id,
      category: exercise.category,
      isSingleExercise: true
    });
    if (session?.id) {
      navigate(`/employee/fitness/session/${session.id}`);
    }
  };

  return (
    <PageContainer
      title="Fitness AI Assistant"
      subtitle="Personalized workout discovery, movement technique coaching, and session history guidance."
      badge={
        <Badge variant="purple" size="md">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Active Session</span>
        </Badge>
      }
      actions={
        <button
          onClick={handleClearChat}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
          title="Clear in-memory chat session"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear Conversation
        </button>
      }
    >
      <div className="space-y-6">
        {/* Fitness Navigation Tabs */}
        <FitnessNavigation />

        {/* Disclaimer Bar */}
        <div className="p-3.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-600 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-primary-600 shrink-0 mt-0.5" />
          <span>
            <strong>Educational & Wellness Guidance Only:</strong> The Fitness Assistant offers guided movement instructions and workspace ergonomics education. It does not provide medical diagnoses, treatment for injuries, or emergency care. All session state is strictly in-memory.
          </span>
        </div>

        {/* Chat Layout Container */}
        <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-[650px]">
          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-3xl ${
                  msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    msg.sender === 'user'
                      ? 'bg-neutral-800 text-white'
                      : 'bg-primary-600 text-white shadow-sm'
                  }`}
                >
                  {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Bubble Content */}
                <div className="space-y-3 flex-1 min-w-0">
                  <div
                    className={`rounded-2xl p-4 text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-neutral-900 text-white rounded-tr-none'
                        : 'bg-neutral-50 border border-neutral-200/80 text-neutral-900 rounded-tl-none'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    <span
                      className={`text-[10px] mt-2 block font-mono ${
                        msg.sender === 'user' ? 'text-neutral-400 text-right' : 'text-neutral-400'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>

                  {/* Safety Warning Card */}
                  {msg.intent === 'safety_warning' && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-2">
                      <div className="flex items-center gap-2 font-semibold text-amber-950">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Medical & Pain Boundary Protocol</span>
                      </div>
                      <p className="leading-relaxed">
                        Please consult a qualified healthcare provider or physical therapist for any pain, strain, or injury. Do not resume or force movements that provoke physical distress.
                      </p>
                      <div className="pt-2 flex flex-wrap gap-2">
                        <button
                          onClick={() => navigate('/employee/fitness/workouts')}
                          className="px-3 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-lg font-medium transition-colors"
                        >
                          View Gentle Desk Stretches
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Exercise Cards */}
                  {msg.data?.exercises && msg.data.exercises.length > 0 && (
                    <div className="space-y-2.5 pt-1">
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                        Recommended Exercises ({msg.data.exercises.length})
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {msg.data.exercises.map((ex) => (
                          <div
                            key={ex.id}
                            className="bg-white border border-neutral-200 rounded-xl p-3 hover:border-neutral-300 transition-colors shadow-2xs flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-1">
                                <h4 className="text-sm font-semibold text-neutral-900 line-clamp-1">{ex.name}</h4>
                                <Badge variant="neutral" size="sm">{ex.difficulty}</Badge>
                              </div>
                              <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{ex.shortDescription}</p>
                              <div className="flex items-center gap-3 text-[11px] text-neutral-400 mt-2">
                                <span className="flex items-center gap-1">
                                  <Dumbbell className="w-3 h-3" />
                                  {ex.category}
                                </span>
                                <span>•</span>
                                <span>{ex.recommendedSets} sets</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 mt-3 pt-2 border-t border-neutral-100">
                              <button
                                onClick={() => navigate(`/employee/fitness/exercise/${ex.id}`)}
                                className="flex-1 py-1 px-2 text-xs font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors flex items-center justify-center gap-1"
                              >
                                View Details
                                <ChevronRight className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleStartExercise(ex)}
                                className="py-1 px-2.5 text-xs font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors flex items-center justify-center gap-1"
                                title="Start quick single-exercise session"
                              >
                                <Play className="w-3 h-3 fill-current" />
                                Start
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Routine Cards */}
                  {msg.data?.routines && msg.data.routines.length > 0 && (
                    <div className="space-y-2.5 pt-1">
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                        Guided Routines ({msg.data.routines.length})
                      </p>
                      <div className="space-y-2">
                        {msg.data.routines.map((routine) => (
                          <div
                            key={routine.id}
                            className="bg-white border border-neutral-200 rounded-xl p-3.5 hover:border-neutral-300 transition-colors shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-semibold text-neutral-900">{routine.title}</h4>
                                <Badge variant="primary" size="sm">{routine.category}</Badge>
                                <Badge variant="neutral" size="sm">{routine.difficulty}</Badge>
                              </div>
                              <p className="text-xs text-neutral-500">{routine.description}</p>
                              <div className="flex items-center gap-3 text-xs text-neutral-500 pt-0.5">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-neutral-400" />
                                  ~{routine.estimatedMinutes} mins
                                </span>
                                <span>•</span>
                                <span>{routine.exercises?.length || 0} exercises</span>
                              </div>
                            </div>
                            <button
                              onClick={() => handleStartRoutine(routine)}
                              className="px-3.5 py-1.5 text-xs font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 shrink-0"
                            >
                              <Play className="w-3 h-3 fill-current" />
                              Start Routine
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Exercise Technique Detail Card */}
                  {msg.data?.exercise && (
                    <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-2xs space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-sm font-semibold text-neutral-900">{msg.data.exercise.name}</h4>
                          <p className="text-xs text-neutral-500">{msg.data.exercise.shortDescription}</p>
                        </div>
                        <Badge variant="primary" size="sm">{msg.data.exercise.category}</Badge>
                      </div>

                      {msg.data.exercise.instructions && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-medium text-neutral-700">Movement Steps:</p>
                          <ol className="list-decimal list-inside text-xs text-neutral-600 space-y-1 pl-1">
                            {msg.data.exercise.instructions.slice(0, 4).map((step, idx) => (
                              <li key={idx} className="leading-relaxed">{step}</li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {msg.data.exercise.formCues && (
                        <div className="p-2.5 bg-neutral-50 rounded-lg text-xs text-neutral-700 space-y-1">
                          <span className="font-semibold text-neutral-900 flex items-center gap-1">
                            <Info className="w-3.5 h-3.5 text-primary-600" />
                            Key Form Cues:
                          </span>
                          <ul className="list-disc list-inside space-y-0.5 text-neutral-600 pl-1">
                            {msg.data.exercise.formCues.slice(0, 3).map((cue, idx) => (
                              <li key={idx}>{cue}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex items-center gap-2 pt-1 border-t border-neutral-100">
                        <button
                          onClick={() => navigate(`/employee/fitness/exercise/${msg.data.exercise.id}`)}
                          className="px-3 py-1.5 text-xs font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors flex items-center gap-1"
                        >
                          Full Instructions & Alternatives
                          <ExternalLink className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleStartExercise(msg.data.exercise)}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors flex items-center gap-1"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          Start Exercise
                        </button>
                      </div>
                    </div>
                  )}

                  {/* History Summary Stats Card */}
                  {msg.data?.historyTotals && (
                    <div className="bg-white border border-neutral-200 rounded-xl p-3.5 shadow-2xs space-y-2">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                        <div className="p-2 bg-neutral-50 rounded-lg">
                          <p className="text-[10px] text-neutral-500 uppercase font-semibold">Total Sessions</p>
                          <p className="text-base font-bold text-neutral-900">{msg.data.historyTotals.totalSessions}</p>
                        </div>
                        <div className="p-2 bg-neutral-50 rounded-lg">
                          <p className="text-[10px] text-neutral-500 uppercase font-semibold">Total Duration</p>
                          <p className="text-base font-bold text-neutral-900">{msg.data.historyTotals.formattedTotalDuration}</p>
                        </div>
                        <div className="p-2 bg-neutral-50 rounded-lg">
                          <p className="text-[10px] text-neutral-500 uppercase font-semibold">Exercises Done</p>
                          <p className="text-base font-bold text-neutral-900">{msg.data.historyTotals.totalExercisesCompleted}</p>
                        </div>
                        <div className="p-2 bg-neutral-50 rounded-lg">
                          <p className="text-[10px] text-neutral-500 uppercase font-semibold">Sets Completed</p>
                          <p className="text-base font-bold text-neutral-900">{msg.data.historyTotals.totalSetsCompleted}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Navigation Links or Chips */}
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {msg.actions.map((act, idx) => {
                        if (act.type === 'link') {
                          return (
                            <button
                              key={idx}
                              onClick={() => navigate(act.path)}
                              className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium text-primary-700 bg-primary-50 hover:bg-primary-100 border border-primary-200 rounded-lg transition-colors"
                            >
                              {act.label}
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          );
                        }
                        if (act.type === 'query_chip') {
                          return (
                            <button
                              key={idx}
                              onClick={() => handleSendMessage(act.query)}
                              className="px-2.5 py-1 text-xs text-neutral-600 bg-white hover:bg-neutral-100 border border-neutral-200 rounded-lg transition-colors"
                            >
                              {act.label}
                            </button>
                          );
                        }
                        return null;
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isProcessing && (
              <div className="flex gap-3 max-w-md">
                <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-neutral-50 border border-neutral-200 rounded-2xl rounded-tl-none p-3.5 flex items-center gap-2 text-xs text-neutral-500">
                  <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                  <span>Consulting fitness catalogue...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Quick Prompts Bar */}
          <div className="border-t border-neutral-100 bg-neutral-50/50 p-2.5 overflow-x-auto">
            <div className="flex items-center gap-2 min-w-max">
              <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider pl-1">Suggested:</span>
              {SUGGESTED_ASSISTANT_QUERIES.slice(0, 4).map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(prompt)}
                  disabled={isProcessing}
                  className="px-2.5 py-1 text-xs bg-white hover:bg-neutral-100 border border-neutral-200 text-neutral-700 rounded-full transition-colors truncate max-w-xs"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Chat Input Bar */}
          <div className="p-3 border-t border-neutral-200 bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask about exercises, routines, technique (e.g. 'Show me chair squats' or 'Recommend routine')..."
                className="flex-1 px-4 py-2.5 text-sm bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all text-neutral-900 placeholder:text-neutral-400"
                disabled={isProcessing}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isProcessing}
                className="p-2.5 text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition-colors shadow-2xs shrink-0"
                title="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
