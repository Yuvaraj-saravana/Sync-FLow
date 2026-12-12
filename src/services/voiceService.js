/**
 * SYNC FLOW – Progressive Voice Capability & Helper Service (Step 8)
 *
 * Pure browser-feature inspection, error translation, and speech-text helpers.
 * Enables deterministic testing of unsupported browser fallbacks, error mapping,
 * and safe explicit activation rules without requiring live audio hardware.
 */

/**
 * Inspects browser support for Web Speech Recognition (STT) and Speech Synthesis (TTS).
 */
export function getVoiceCapabilities(win = typeof window !== 'undefined' ? window : undefined) {
  if (!win) {
    return {
      speechRecognitionSupported: false,
      speechSynthesisSupported: false,
      RecognitionConstructor: null,
    }
  }

  const RecognitionConstructor =
    win.SpeechRecognition || win.webkitSpeechRecognition || null

  const speechSynthesisSupported = Boolean(
    win.speechSynthesis && typeof win.SpeechSynthesisUtterance === 'function'
  )

  return {
    speechRecognitionSupported: Boolean(RecognitionConstructor),
    speechSynthesisSupported,
    RecognitionConstructor,
  }
}

/**
 * Maps Web Speech Recognition error codes into clear employee-facing messages.
 */
export function mapSpeechRecognitionError(errorCode) {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone permission was denied. Please enable microphone access in your browser settings or type your message below.'
    case 'no-speech':
      return 'No speech was detected. Please try speaking clearly near your microphone or type your query.'
    case 'audio-capture':
      return 'No microphone device was found. Please check your audio input device or use text input.'
    case 'network':
      return 'Browser speech recognition encountered a network issue. Text input remains fully available.'
    case 'aborted':
      return 'Voice listening was cancelled.'
    default:
      return 'Voice recognition is temporarily unavailable. Please type your question below.'
  }
}

/**
 * Validates that voice listening or speaking starts ONLY from an explicit employee trigger.
 */
export function canActivateVoice({ explicitUserAction = false, supported = false } = {}) {
  if (!explicitUserAction) {
    return {
      allowed: false,
      reason: 'Voice activation requires an explicit employee interaction.',
    }
  }
  if (!supported) {
    return {
      allowed: false,
      reason: 'Speech recognition is not supported in this browser. Use text input instead.',
    }
  }
  return {
    allowed: true,
    reason: null,
  }
}

/**
 * Cleans markdown formatting for natural browser text-to-speech playback.
 */
export function cleanTextForSpeech(rawText = '') {
  return String(rawText || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/#{1,6}\s*/g, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/•/g, ', ')
    .replace(/\s+/g, ' ')
    .trim()
}
