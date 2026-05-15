export const DIFFICULTY_CFG = {
  Easy:     { base: 10, speedBonus: 1.5, latePenalty: 1.0, color: '#10b981', bg: 'rgba(16,185,129,0.12)',  label: 'Easy'     },
  Medium:   { base: 25, speedBonus: 2.0, latePenalty: 1.5, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', label: 'Medium'   },
  Hard:     { base: 40, speedBonus: 3.0, latePenalty: 2.0, color: '#f97316', bg: 'rgba(249,115,22,0.12)', label: 'Hard'     },
  Critical: { base: 60, speedBonus: 4.0, latePenalty: 2.5, color: '#f43f5e', bg: 'rgba(244,63,94,0.12)',  label: 'Critical' },
};

export const QUALITY_PTS = { 5: 10, 4: 5, 3: 0, 2: -5, 1: -10 };

export const PRIORITY_CFG = {
  Low:    { color: '#64748b', bg: 'rgba(100,116,139,0.12)' },
  Normal: { color: '#3b82f6', bg: 'rgba(59,130,246,0.12)'  },
  Urgent: { color: '#ec4899', bg: 'rgba(236,72,153,0.12)'  },
};

export function getStreakMultiplier(streak) {
  if (streak >= 10) return { mult: 1.50, label: '🔥 Legendary (+50%)' };
  if (streak >= 5)  return { mult: 1.35, label: '⚡ On Fire (+35%)'   };
  if (streak >= 3)  return { mult: 1.20, label: '✨ Hot Streak (+20%)' };
  return              { mult: 1.00, label: null };
}

/**
 * Calculate points for a completed task.
 * @returns { base, speedPts, qualityPts, streakBonus, total, earlyCompletion, hourDiff }
 */
export function calculateTaskPoints({ difficulty, etaHours }, actualHours, reviewRating, currentStreak) {
  const cfg = DIFFICULTY_CFG[difficulty] || DIFFICULTY_CFG.Medium;
  const base = cfg.base;
  const hourDiff = Math.round((etaHours - actualHours) * 10) / 10; // positive = finished early

  let speedPts = 0;
  if (hourDiff > 0) speedPts = Math.round(hourDiff * cfg.speedBonus);
  else if (hourDiff < 0) speedPts = Math.round(hourDiff * cfg.latePenalty); // negative

  const qualityPts = QUALITY_PTS[reviewRating] ?? 0;
  const earlyCompletion = hourDiff >= 0;
  const { mult } = getStreakMultiplier(earlyCompletion ? currentStreak : 0);

  const subtotal = Math.max(0, base + speedPts + qualityPts);
  const streakBonus = earlyCompletion ? Math.round(subtotal * (mult - 1)) : 0;
  const total = subtotal + streakBonus;

  return { base, speedPts, qualityPts, streakBonus, total, earlyCompletion, hourDiff };
}

export function generatePerformanceReport(employee, tasks, gracePtsList) {
  const myTasks = tasks.filter(t => t.assigneeId === employee.id && (t.status === 'Reviewed' || t.status === 'AwaitingHRApproval'));
  const totalTasks = myTasks.length;
  const onTime = myTasks.filter(t => t.pointsBreakdown?.earlyCompletion).length;
  const late = totalTasks - onTime;
  const totalTaskPts = myTasks.reduce((a, t) => a + (t.pointsBreakdown?.total || 0), 0);
  const totalGrace = gracePtsList.reduce((a, g) => a + g.amount, 0);
  const avgHourDiff = totalTasks
    ? Math.round((myTasks.reduce((a, t) => a + (t.pointsBreakdown?.hourDiff || 0), 0) / totalTasks) * 10) / 10
    : 0;
  const avgRating = totalTasks
    ? Math.round((myTasks.reduce((a, t) => a + (t.reviewRating || 3), 0) / totalTasks) * 10) / 10
    : 0;

  return {
    employee,
    period: 'May 2026',
    totalTasks,
    onTime,
    late,
    totalTaskPts,
    totalGrace,
    grandTotal: totalTaskPts + totalGrace + employee.points,
    avgHourDiff,
    avgRating,
    streak: employee.streak,
    longestStreak: employee.longestStreak,
    tasks: myTasks,
    gracePts: gracePtsList,
    generatedAt: new Date().toLocaleString(),
  };
}
