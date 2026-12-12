/**
 * SYNC FLOW – Team Communication Page (Step 10)
 * Route: /leader/messages
 *
 * Session-only in-memory workplace messaging interface.
 * Does not claim external email/Slack delivery.
 */

import { useState } from 'react'
import {
  MessageSquare,
  Send,
  Info,
  CheckCircle2,
  MailOpen,
  Mail,
} from 'lucide-react'
import PageContainer from '../../components/layout/PageContainer'
import Badge from '../../components/common/Badge'
import LeaderNavigation from '../../components/leader/LeaderNavigation'
import { useWorkplace } from '../../context/useWorkplace'

export default function LeaderMessagesPage() {
  const { teamMembers, messages, sendTeamMessage, markMessageRead } = useWorkplace()

  const [recipientIds, setRecipientIds] = useState([])
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [errors, setErrors] = useState({})
  const [sentNotice, setSentNotice] = useState(false)
  const [selectedMsgId, setSelectedMsgId] = useState(null)

  const toggleRecipient = (id) => {
    setRecipientIds((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    )
    setSentNotice(false)
  }

  const handleSend = (e) => {
    e.preventDefault()
    setSentNotice(false)

    const res = sendTeamMessage({ recipientIds, subject, body })
    if (!res.success) {
      setErrors(res.errors || {})
      return
    }

    setErrors({})
    setRecipientIds([])
    setSubject('')
    setBody('')
    setSentNotice(true)
    setSelectedMsgId(res.message.id)
  }

  const selectedMessage = messages.find((m) => m.id === selectedMsgId) || null

  return (
    <PageContainer
      title="Team Communication"
      subtitle="Compose and review workplace updates with team members inside your active session"
      badge={
        <Badge variant="teal" size="md">
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Session Messages</span>
        </Badge>
      }
    >
      <LeaderNavigation />

      <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 mb-6 flex items-start gap-3 text-xs text-amber-950">
        <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Session-Only Messaging:</strong> Messages are stored in React application memory only and are not transmitted via external email or Slack services. Reloading the browser clears session messages.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Composer */}
        <form onSubmit={handleSend} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
            Compose Workplace Update
          </h2>

          {sentNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Message recorded in session outbox (not delivered externally).</span>
            </div>
          )}

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Recipients *
            </span>
            <div className="flex flex-wrap gap-2">
              {teamMembers.map((m) => {
                const active = recipientIds.includes(m.id)
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleRecipient(m.id)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-purple-50 border-purple-400 text-purple-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {active ? '✓ ' : ''}{m.name}
                  </button>
                )
              })}
            </div>
            {errors.recipientIds && <p className="text-xs text-rose-600 mt-1">{errors.recipientIds}</p>}
          </div>

          <div>
            <label htmlFor="msg-subject" className="block text-xs font-semibold text-slate-700 mb-1">
              Subject *
            </label>
            <input
              id="msg-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Sprint Milestone Check-In"
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            {errors.subject && <p className="text-xs text-rose-600 mt-1">{errors.subject}</p>}
          </div>

          <div>
            <label htmlFor="msg-body" className="block text-xs font-semibold text-slate-700 mb-1">
              Message Body *
            </label>
            <textarea
              id="msg-body"
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write a clear, supportive workplace update..."
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            {errors.body && <p className="text-xs text-rose-600 mt-1">{errors.body}</p>}
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl shadow-2xs cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Record Message</span>
            </button>
          </div>
        </form>

        {/* Message List & Detail View */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
            Session Messages ({messages.length})
          </h2>

          {messages.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <MessageSquare className="w-7 h-7 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500">
                No workplace messages sent in this session yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => {
                    setSelectedMsgId(msg.id)
                    if (!msg.isRead) markMessageRead(msg.id)
                  }}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    selectedMsgId === msg.id
                      ? 'border-purple-400 bg-purple-50/40'
                      : 'border-slate-200/80 bg-slate-50/50 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      {msg.isRead ? (
                        <MailOpen className="w-3.5 h-3.5 text-slate-400" />
                      ) : (
                        <Mail className="w-3.5 h-3.5 text-purple-600" />
                      )}
                      {msg.subject}
                    </span>
                    <Badge variant={msg.isRead ? 'slate' : 'purple'} size="sm">
                      {msg.isRead ? 'Read' : 'Unread'}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    To: {msg.recipients.map((r) => r.name).join(', ')}
                  </p>
                </div>
              ))}

              {selectedMessage && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">{selectedMessage.subject}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(selectedMessage.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    From: {selectedMessage.senderName} • To: {selectedMessage.recipients.map((r) => r.name).join(', ')}
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line pt-1">
                    {selectedMessage.body}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  )
}
