/**
 * SYNC FLOW – Progressive Voice Assistant Hook (Step 8)
 *
 * Provides optional browser-native speech recognition (input) and speech synthesis (output).
 * Privacy & Safety Guarantees:
 * - Never starts microphone automatically on mount or page load.
 * - Starts listening ONLY upon explicit employee button press.
 * - Places recognized speech into an editable draft so employees can review before sending.
 * - Never speaks automatically without explicit user toggle/play control.
 * - Cleans up recognition instances and active speech synthesis on unmount.
 */

import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import {
  getVoiceCapabilities,
  mapSpeechRecognitionError,
  canActivateVoice,
  cleanTextForSpeech,
} from '../services/voiceService'

export function useVoiceAssistant({ onTranscriptReady } = {}) {
  const capabilities = useMemo(() => getVoiceCapabilities(), [])

  const [isListening, setIsListening] = useState(false)
  const [interimTranscript, setInterimTranscript] = useState('')
  const [voiceError, setVoiceError] = useState(null)

  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(true)
  const [speakingMessageId, setSpeakingMessageId] = useState(null)

  const recognitionRef = useRef(null)

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        // Ignore already-stopped state
      }
      recognitionRef.current = null
    }
    setIsListening(false)
    setInterimTranscript('')
  }, [])

  const startListening = useCallback(() => {
    setVoiceError(null)
    const gate = canActivateVoice({
      explicitUserAction: true,
      supported: capabilities.speechRecognitionSupported,
    })

    if (!gate.allowed) {
      setVoiceError(gate.reason)
      return false
    }

    // Prevent duplicate instances
    if (recognitionRef.current) {
      stopListening()
    }

    try {
      const RecognitionCtor = capabilities.RecognitionConstructor
      const recognition = new RecognitionCtor()
      recognition.continuous = false
      recognition.interimResults = true
      recognition.lang = 'en-US'

      recognition.onstart = () => {
        setIsListening(true)
        setVoiceError(null)
      }

      recognition.onresult = (event) => {
        let interim = ''
        let finalText = ''

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const chunk = event.results[i][0]?.transcript || ''
          if (event.results[i].isFinal) {
            finalText += chunk
          } else {
            interim += chunk
          }
        }

        setInterimTranscript(interim.trim())

        if (finalText.trim() && typeof onTranscriptReady === 'function') {
          onTranscriptReady(finalText.trim())
        }
      }

      recognition.onerror = (event) => {
        setVoiceError(mapSpeechRecognitionError(event?.error))
        setIsListening(false)
        recognitionRef.current = null
      }

      recognition.onend = () => {
        setIsListening(false)
        setInterimTranscript('')
        recognitionRef.current = null
      }

      recognitionRef.current = recognition
      recognition.start()
      return true
    } catch {
      setVoiceError('Unable to initialize browser microphone listening. Please type your query.')
      setIsListening(false)
      return false
    }
  }, [capabilities, onTranscriptReady, stopListening])

  const stopSpeaking = useCallback(() => {
    if (capabilities.speechSynthesisSupported && typeof window !== 'undefined') {
      try {
        window.speechSynthesis.cancel()
      } catch {
        // Ignore synthesis cancel errors
      }
    }
    setSpeakingMessageId(null)
  }, [capabilities.speechSynthesisSupported])

  const speak = useCallback(
    (text, messageId = null) => {
      if (!voiceOutputEnabled || !capabilities.speechSynthesisSupported || !text) {
        return false
      }

      try {
        window.speechSynthesis.cancel()
        const clean = cleanTextForSpeech(text)
        if (!clean) return false

        const utterance = new window.SpeechSynthesisUtterance(clean)
        utterance.rate = 1.0
        utterance.pitch = 1.0

        utterance.onstart = () => setSpeakingMessageId(messageId)
        utterance.onend = () => setSpeakingMessageId(null)
        utterance.onerror = () => setSpeakingMessageId(null)

        setSpeakingMessageId(messageId)
        window.speechSynthesis.speak(utterance)
        return true
      } catch {
        setSpeakingMessageId(null)
        return false
      }
    },
    [voiceOutputEnabled, capabilities.speechSynthesisSupported]
  )

  const toggleVoiceOutput = useCallback(() => {
    setVoiceOutputEnabled((prev) => {
      const next = !prev
      if (!next) {
        stopSpeaking()
      }
      return next
    })
  }, [stopSpeaking])

  useEffect(() => {
    return () => {
      stopListening()
      stopSpeaking()
    }
  }, [stopListening, stopSpeaking])

  return {
    speechRecognitionSupported: capabilities.speechRecognitionSupported,
    speechSynthesisSupported: capabilities.speechSynthesisSupported,
    isListening,
    interimTranscript,
    voiceError,
    clearVoiceError: () => setVoiceError(null),
    startListening,
    stopListening,
    voiceOutputEnabled,
    toggleVoiceOutput,
    speakingMessageId,
    speak,
    stopSpeaking,
  }
}
