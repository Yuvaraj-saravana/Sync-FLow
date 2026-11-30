/**
 * SYNC FLOW – Drift-Free Workout Timer Hook
 * Step 7.3: Interactive Workout Sessions & Real-Time Tracking
 *
 * Implements timestamp-anchored countdown/countup timer mechanics to avoid
 * drift, prevent negative values, and ensure zero timer leaks on unmount.
 */

import { useState, useEffect, useRef, useCallback } from 'react'

export function useWorkoutTimer({
  initialSeconds = 0,
  onComplete = null,
  isSessionPaused = false,
} = {}) {
  const [remainingSeconds, setRemainingSeconds] = useState(() => Math.max(0, Math.round(initialSeconds)))
  const [isRunning, setIsRunning] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)

  // Stable refs to prevent interval recreation
  const intervalRef = useRef(null)
  const targetEndTimeRef = useRef(null)
  const remainingSecondsRef = useRef(remainingSeconds)
  const onCompleteRef = useRef(onComplete)

  // Safely update refs in effects
  useEffect(() => {
    remainingSecondsRef.current = remainingSeconds
  }, [remainingSeconds])

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  // Stop interval cleanly
  const clearActiveTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  // Start timer with timestamp target
  const startTimer = useCallback((secondsToRun) => {
    clearActiveTimer()
    const targetSeconds = typeof secondsToRun === 'number'
      ? Math.max(0, Math.round(secondsToRun))
      : remainingSecondsRef.current

    if (targetSeconds <= 0) {
      setRemainingSeconds(0)
      setIsRunning(false)
      setIsCompleted(true)
      onCompleteRef.current?.()
      return
    }

    setRemainingSeconds(targetSeconds)
    setIsCompleted(false)
    setIsRunning(true)
    targetEndTimeRef.current = Date.now() + targetSeconds * 1000

    intervalRef.current = setInterval(() => {
      if (!targetEndTimeRef.current) return

      const now = Date.now()
      const diffMs = targetEndTimeRef.current - now
      const secondsLeft = Math.max(0, Math.ceil(diffMs / 1000))

      setRemainingSeconds(secondsLeft)

      if (secondsLeft <= 0) {
        clearActiveTimer()
        setIsRunning(false)
        setIsCompleted(true)
        onCompleteRef.current?.()
      }
    }, 150)
  }, [clearActiveTimer])

  // Pause timer
  const pauseTimer = useCallback(() => {
    if (!intervalRef.current) return
    clearActiveTimer()
    if (targetEndTimeRef.current) {
      const now = Date.now()
      const diffMs = targetEndTimeRef.current - now
      const secondsLeft = Math.max(0, Math.ceil(diffMs / 1000))
      setRemainingSeconds(secondsLeft)
    }
    setIsRunning(false)
  }, [clearActiveTimer])

  // Resume timer
  const resumeTimer = useCallback(() => {
    if (isSessionPaused || remainingSecondsRef.current <= 0) return
    startTimer(remainingSecondsRef.current)
  }, [isSessionPaused, startTimer])

  // Reset timer to specified duration
  const resetTimer = useCallback((newSeconds = initialSeconds) => {
    clearActiveTimer()
    const safe = Math.max(0, Math.round(newSeconds))
    setRemainingSeconds(safe)
    setIsRunning(false)
    setIsCompleted(false)
    targetEndTimeRef.current = null
  }, [initialSeconds, clearActiveTimer])

  // Synchronize with external session pause state
  useEffect(() => {
    if (isSessionPaused && intervalRef.current) {
      pauseTimer()
    }
  }, [isSessionPaused, pauseTimer])

  // Global unmount cleanup
  useEffect(() => {
    return () => {
      clearActiveTimer()
    }
  }, [clearActiveTimer])

  return {
    remainingSeconds,
    isRunning,
    isCompleted,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
  }
}
