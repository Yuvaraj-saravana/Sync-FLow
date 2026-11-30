/**
 * SYNC FLOW – Fitness Analytics Domain Service
 * Step 7.4: Fitness History, Progress & Analytics
 *
 * Pure, non-mutating analytics functions operating on session-only workout records.
 * Generates verified aggregations, weekly/monthly groupings, and chart-ready datasets.
 * Zero fabricated metrics (no calories, VO2 max, heart rates, or diagnostic scores).
 */

/**
 * Format total minutes into a human-readable duration string (e.g. "1h 25m" or "45m")
 */
export function formatMinutesFriendly(totalMinutes = 0) {
  const safe = Math.max(0, Math.round(Number(totalMinutes) || 0))
  if (safe < 60) {
    return `${safe}m`
  }
  const hours = Math.floor(safe / 60)
  const mins = safe % 60
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
}

/**
 * Parse an ISO date or YYYY-MM-DD string into a local Date object without timezone shift
 */
export function parseLocalDate(dateStr) {
  if (!dateStr) return null
  if (dateStr instanceof Date) return isNaN(dateStr.getTime()) ? null : dateStr

  const str = String(dateStr).trim()
  // YYYY-MM-DD
  const ymdMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (ymdMatch) {
    const year = parseInt(ymdMatch[1], 10)
    const month = parseInt(ymdMatch[2], 10) - 1
    const day = parseInt(ymdMatch[3], 10)
    const d = new Date(year, month, day)
    return isNaN(d.getTime()) ? null : d
  }

  // Full ISO string
  const d = new Date(str)
  return isNaN(d.getTime()) ? null : d
}

/**
 * Filter workout records by date range or preset
 */
export function filterRecordsByDate(records = [], options = {}) {
  if (!Array.isArray(records)) return []
  const { startDate = null, endDate = null, preset = 'all' } = options

  if (preset === 'all' && !startDate && !endDate) {
    return [...records]
  }

  const now = new Date()
  let rangeStart = startDate ? parseLocalDate(startDate) : null
  let rangeEnd = endDate ? parseLocalDate(endDate) : null

  if (preset === 'last_7_days') {
    rangeStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0)
    rangeEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59)
  } else if (preset === 'last_30_days') {
    rangeStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29, 0, 0, 0)
    rangeEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59)
  } else if (preset === 'last_90_days') {
    rangeStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 89, 0, 0, 0)
    rangeEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59)
  }

  return records.filter((record) => {
    if (!record) return false
    const recDate = parseLocalDate(record.completedAt || record.date)
    if (!recDate) return false

    if (rangeStart && recDate < rangeStart) return false
    if (rangeEnd) {
      const endOfDay = new Date(rangeEnd.getFullYear(), rangeEnd.getMonth(), rangeEnd.getDate(), 23, 59, 59, 999)
      if (recDate > endOfDay) return false
    }

    return true
  })
}

/**
 * Filter records by completion status ('all', 'completed', 'partially_completed')
 */
export function filterRecordsByStatus(records = [], status = 'all') {
  if (!Array.isArray(records)) return []
  if (!status || status === 'all') return [...records]

  const normalized = status.toLowerCase()
  return records.filter((r) => (r?.status || 'completed').toLowerCase() === normalized)
}

/**
 * Search records by workout name, category, or movement keyword
 */
export function searchRecords(records = [], query = '') {
  if (!Array.isArray(records)) return []
  const q = String(query).trim().toLowerCase()
  if (!q) return [...records]

  return records.filter((r) => {
    if (!r) return false
    const matchTitle = (r.title || '').toLowerCase().includes(q)
    const matchCat = (r.category || '').toLowerCase().includes(q)
    const matchNotes = (r.notes || '').toLowerCase().includes(q)
    const matchMovements = Array.isArray(r.movements)
      ? r.movements.some((m) => (m?.name || '').toLowerCase().includes(q))
      : false
    return matchTitle || matchCat || matchNotes || matchMovements
  })
}

/**
 * Sort records by date ('desc' = newest first, 'asc' = oldest first)
 */
export function sortRecords(records = [], direction = 'desc') {
  if (!Array.isArray(records)) return []
  const isAsc = direction === 'asc'

  return [...records].sort((a, b) => {
    const dateA = parseLocalDate(a?.completedAt || a?.date)?.getTime() || 0
    const dateB = parseLocalDate(b?.completedAt || b?.date)?.getTime() || 0
    return isAsc ? dateA - dateB : dateB - dateA
  })
}

/**
 * Compute high-level cumulative activity totals
 */
export function calculateActivityTotals(records = []) {
  if (!Array.isArray(records) || records.length === 0) {
    return {
      hasData: false,
      totalSessions: 0,
      completedSessions: 0,
      partiallyCompletedSessions: 0,
      totalDurationMinutes: 0,
      totalDurationSeconds: 0,
      formattedDuration: '0m',
      totalExercisesCompleted: 0,
      totalExercisesSkipped: 0,
      totalSetsCompleted: 0,
      totalRepsCompleted: 0,
      completionRate: 0,
    }
  }

  let completedSessions = 0
  let partiallyCompletedSessions = 0
  let totalDurationMinutes = 0
  let totalDurationSeconds = 0
  let totalExercisesCompleted = 0
  let totalExercisesSkipped = 0
  let totalSetsCompleted = 0
  let totalRepsCompleted = 0

  records.forEach((r) => {
    if (!r) return
    const isPartial = r.status === 'partially_completed'
    if (isPartial) {
      partiallyCompletedSessions += 1
    } else {
      completedSessions += 1
    }

    const mins = Number(r.durationMinutes) || Math.round((Number(r.totalElapsedSeconds) || 0) / 60) || 0
    totalDurationMinutes += mins
    totalDurationSeconds += Number(r.totalElapsedSeconds) || mins * 60

    totalExercisesCompleted += Number(r.exercisesCompleted) || 0
    totalExercisesSkipped += Number(r.exercisesSkipped) || 0
    totalSetsCompleted += Number(r.setsCompleted) || 0
    totalRepsCompleted += Number(r.totalRepsCompleted) || 0
  })

  const totalSessions = records.length
  const completionRate = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0

  return {
    hasData: totalSessions > 0,
    totalSessions,
    completedSessions,
    partiallyCompletedSessions,
    totalDurationMinutes,
    totalDurationSeconds,
    formattedDuration: formatMinutesFriendly(totalDurationMinutes),
    totalExercisesCompleted,
    totalExercisesSkipped,
    totalSetsCompleted,
    totalRepsCompleted,
    completionRate,
  }
}

/**
 * Group sessions by calendar week (Monday to Sunday)
 */
export function groupSessionsByWeek(records = []) {
  if (!Array.isArray(records) || records.length === 0) {
    return []
  }

  const weekMap = new Map()

  records.forEach((record) => {
    if (!record) return
    const date = parseLocalDate(record.completedAt || record.date)
    if (!date) return

    // Calculate start of week (Monday)
    const dayOfWeek = (date.getDay() + 6) % 7 // Monday = 0, Sunday = 6
    const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - dayOfWeek)
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6)

    const weekKey = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`

    if (!weekMap.has(weekKey)) {
      const monthShort = monday.toLocaleString('en-US', { month: 'short' })
      const label = `Week of ${monthShort} ${monday.getDate()}`
      weekMap.set(weekKey, {
        weekKey,
        label,
        startDate: monday,
        endDate: sunday,
        sessionCount: 0,
        completedCount: 0,
        partialCount: 0,
        totalMinutes: 0,
        dailyMinutes: { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 },
        dailySessions: { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 },
        records: [],
      })
    }

    const weekData = weekMap.get(weekKey)
    const mins = Number(record.durationMinutes) || Math.round((Number(record.totalElapsedSeconds) || 0) / 60) || 0

    weekData.sessionCount += 1
    if (record.status === 'partially_completed') {
      weekData.partialCount += 1
    } else {
      weekData.completedCount += 1
    }
    weekData.totalMinutes += mins
    weekData.records.push(record)

    const dayName = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][dayOfWeek]
    if (dayName) {
      weekData.dailyMinutes[dayName] = (weekData.dailyMinutes[dayName] || 0) + mins
      weekData.dailySessions[dayName] = (weekData.dailySessions[dayName] || 0) + 1
    }
  })

  // Return sorted by start date ascending (or chronological)
  return Array.from(weekMap.values()).sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
}

/**
 * Compare the current calendar week with the previous calendar week
 */
export function getWeeklyComparison(records = []) {
  if (!Array.isArray(records) || records.length === 0) {
    return {
      hasEnoughData: false,
      currentWeekMinutes: 0,
      previousWeekMinutes: 0,
      currentWeekSessions: 0,
      previousWeekSessions: 0,
      differenceMinutes: 0,
      trend: 'no_prior_data',
      message: 'No workout activity recorded in the past two weeks. Complete additional workout sessions over consecutive weeks to generate comparative trends.',
    }
  }

  const now = new Date()
  const currentDayOfWeek = (now.getDay() + 6) % 7
  const currentMonday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - currentDayOfWeek)
  const prevMonday = new Date(currentMonday.getFullYear(), currentMonday.getMonth(), currentMonday.getDate() - 7)
  const prevSunday = new Date(currentMonday.getFullYear(), currentMonday.getMonth(), currentMonday.getDate() - 1, 23, 59, 59, 999)

  let currentWeekMinutes = 0
  let currentWeekSessions = 0
  let previousWeekMinutes = 0
  let previousWeekSessions = 0

  records.forEach((record) => {
    if (!record) return
    const date = parseLocalDate(record.completedAt || record.date)
    if (!date) return

    const mins = Number(record.durationMinutes) || Math.round((Number(record.totalElapsedSeconds) || 0) / 60) || 0

    if (date >= currentMonday) {
      currentWeekMinutes += mins
      currentWeekSessions += 1
    } else if (date >= prevMonday && date <= prevSunday) {
      previousWeekMinutes += mins
      previousWeekSessions += 1
    }
  })

  const hasPriorData = previousWeekSessions > 0
  const hasCurrentData = currentWeekSessions > 0

  if (!hasPriorData && !hasCurrentData) {
    return {
      hasEnoughData: false,
      currentWeekMinutes: 0,
      previousWeekMinutes: 0,
      currentWeekSessions: 0,
      previousWeekSessions: 0,
      differenceMinutes: 0,
      trend: 'no_prior_data',
      message: 'No workout activity recorded in the past two weeks.',
    }
  }

  const diff = currentWeekMinutes - previousWeekMinutes
  let trend = 'equal'
  if (!hasPriorData) {
    trend = 'first_week_active'
  } else if (diff > 0) {
    trend = 'increase'
  } else if (diff < 0) {
    trend = 'decrease'
  }

  return {
    hasEnoughData: hasPriorData && hasCurrentData,
    currentWeekMinutes,
    previousWeekMinutes,
    currentWeekSessions,
    previousWeekSessions,
    differenceMinutes: diff,
    trend,
    message: hasPriorData
      ? diff >= 0
        ? `You completed ${diff} more minutes of movement than last week.`
        : `You completed ${Math.abs(diff)} fewer minutes of movement than last week.`
      : `First week of active logging: ${currentWeekMinutes} minutes across ${currentWeekSessions} sessions.`,
  }
}

/**
 * Group sessions by calendar month (YYYY-MM)
 */
export function groupSessionsByMonth(records = []) {
  if (!Array.isArray(records) || records.length === 0) {
    return []
  }

  const monthMap = new Map()

  records.forEach((record) => {
    if (!record) return
    const date = parseLocalDate(record.completedAt || record.date)
    if (!date) return

    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

    if (!monthMap.has(monthKey)) {
      const label = date.toLocaleString('en-US', { month: 'long', year: 'numeric' })
      monthMap.set(monthKey, {
        monthKey,
        label,
        year: date.getFullYear(),
        monthIndex: date.getMonth(),
        sessionCount: 0,
        completedCount: 0,
        partialCount: 0,
        totalMinutes: 0,
        records: [],
      })
    }

    const monthData = monthMap.get(monthKey)
    const mins = Number(record.durationMinutes) || Math.round((Number(record.totalElapsedSeconds) || 0) / 60) || 0

    monthData.sessionCount += 1
    if (record.status === 'partially_completed') {
      monthData.partialCount += 1
    } else {
      monthData.completedCount += 1
    }
    monthData.totalMinutes += mins
    monthData.records.push(record)
  })

  return Array.from(monthMap.values()).sort((a, b) => a.monthKey.localeCompare(b.monthKey))
}

/**
 * Calculate distribution across exercise categories
 */
export function calculateCategoryDistribution(records = []) {
  if (!Array.isArray(records) || records.length === 0) {
    return []
  }

  const categoryMap = new Map()
  let grandTotalMinutes = 0

  records.forEach((record) => {
    if (!record) return
    const category = record.category || 'General'
    const mins = Number(record.durationMinutes) || Math.round((Number(record.totalElapsedSeconds) || 0) / 60) || 0

    grandTotalMinutes += mins

    if (!categoryMap.has(category)) {
      categoryMap.set(category, {
        category,
        sessionCount: 0,
        totalMinutes: 0,
        setsDone: 0,
      })
    }

    const entry = categoryMap.get(category)
    entry.sessionCount += 1
    entry.totalMinutes += mins
    entry.setsDone += Number(record.setsCompleted) || 0
  })

  return Array.from(categoryMap.values()).map((item) => ({
    ...item,
    percentage: grandTotalMinutes > 0 ? Math.round((item.totalMinutes / grandTotalMinutes) * 100) : 0,
  })).sort((a, b) => b.totalMinutes - a.totalMinutes)
}

/**
 * Identify most frequently completed exercises from recorded movement breakdowns
 */
export function getFrequentExercises(records = [], limit = 5) {
  if (!Array.isArray(records) || records.length === 0) {
    return []
  }

  const exerciseMap = new Map()

  records.forEach((record) => {
    if (!record || !Array.isArray(record.movements)) return

    record.movements.forEach((movement) => {
      if (!movement || !movement.isCompleted) return

      const key = movement.exerciseId || movement.name
      if (!key) return

      if (!exerciseMap.has(key)) {
        exerciseMap.set(key, {
          exerciseId: movement.exerciseId || key,
          name: movement.name || key,
          category: movement.category || 'Movement',
          completedCount: 0,
          totalSetsDone: 0,
        })
      }

      const entry = exerciseMap.get(key)
      entry.completedCount += 1

      if (Array.isArray(movement.sets)) {
        const completedSets = movement.sets.filter((s) => s?.isCompleted).length
        entry.totalSetsDone += completedSets
      } else {
        entry.totalSetsDone += Number(movement.totalSets) || 1
      }
    })
  })

  return Array.from(exerciseMap.values())
    .sort((a, b) => b.completedCount - a.completedCount || b.totalSetsDone - a.totalSetsDone)
    .slice(0, limit)
}

/**
 * Identify workout routine usage frequencies
 */
export function getRoutineUsage(records = []) {
  if (!Array.isArray(records) || records.length === 0) {
    return []
  }

  const usageMap = new Map()

  records.forEach((record) => {
    if (!record) return
    const key = record.workoutId || record.title || 'Custom Session'
    const title = record.title || key

    if (!usageMap.has(key)) {
      usageMap.set(key, {
        workoutId: key,
        title,
        category: record.category || 'General',
        count: 0,
        totalMinutes: 0,
      })
    }

    const entry = usageMap.get(key)
    entry.count += 1
    entry.totalMinutes += Number(record.durationMinutes) || 0
  })

  return Array.from(usageMap.values()).sort((a, b) => b.count - a.count)
}
