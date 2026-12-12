import { useContext } from 'react'
import { WorkplaceContext } from './workplaceContextDef'

export function useWorkplace() {
  const context = useContext(WorkplaceContext)
  if (!context) {
    throw new Error('useWorkplace must be used within a WorkplaceProvider')
  }
  return context
}

export default useWorkplace
