import { useContext } from 'react'
import { FitnessContext } from './fitnessContextDef'

export function useFitness() {
  const context = useContext(FitnessContext)
  if (!context) {
    throw new Error('useFitness must be used within a FitnessProvider')
  }
  return context
}
