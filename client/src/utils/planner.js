/**
 * StudyFlow Smart Study Planner - Rule-Based Priority Calculator
 * 
 * NOTE: This is a transparent rule-based algorithm (NOT machine learning).
 * It evaluates three key educational factors:
 * 1. Urgency: Days remaining until the exam.
 * 2. Complexity: Difficulty level (Hard, Medium, Easy).
 * 3. Syllabus Gap: Percentage of syllabus remaining to study (100 - completion).
 */

// Helper to calculate days between today and target date
export function getDaysRemaining(targetDateStr) {
  if (!targetDateStr) return 0;
  const target = new Date(targetDateStr);
  const today = new Date();
  
  // Set both to midnight for accurate day comparison
  target.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const diffTime = target - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Format days remaining into a friendly human-readable badge
export function formatDaysRemaining(days) {
  if (days < 0) return `${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'} ago`;
  if (days === 0) return 'Today!';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}

// Calculate priority score, recommended duration, and human reason for a single subject
export function calculateSubjectPriority(subject, pendingTasksCount = 0) {
  const days = getDaysRemaining(subject.exam_date);
  const completion = Number(subject.syllabus_completion) || 0;
  const gap = Math.max(0, 100 - completion);

  // 1. Days Urgency Score (max 50 points)
  let daysScore = 0;
  if (days <= 0) {
    daysScore = 50;
  } else if (days <= 2) {
    daysScore = 48;
  } else if (days <= 5) {
    daysScore = 40;
  } else if (days <= 10) {
    daysScore = 30;
  } else if (days <= 20) {
    daysScore = 20;
  } else {
    daysScore = 10;
  }

  // 2. Difficulty Score (max 30 points)
  let difficultyScore = 10;
  if (subject.difficulty === 'Hard') {
    difficultyScore = 30;
  } else if (subject.difficulty === 'Medium') {
    difficultyScore = 20;
  } else if (subject.difficulty === 'Easy') {
    difficultyScore = 10;
  }

  // 3. Syllabus Gap Score (max 30 points)
  // The less completed, the higher the points
  const syllabusScore = Math.round((gap / 100) * 30);

  // 4. Pending Tasks Bonus (max 10 points)
  const taskBonus = Math.min(10, pendingTasksCount * 3);

  // Total Priority Score (0 to 120)
  const totalScore = daysScore + difficultyScore + syllabusScore + taskBonus;

  // Determine Priority Level and Study Duration Recommendation
  let priorityLevel = 'Low';
  let badgeColor = 'green';
  let suggestedDuration = '45 Minutes';

  if (totalScore >= 75) {
    priorityLevel = 'Critical';
    badgeColor = 'red';
    suggestedDuration = '2.5 - 3.0 Hours';
  } else if (totalScore >= 55) {
    priorityLevel = 'High';
    badgeColor = 'amber';
    suggestedDuration = '2.0 Hours';
  } else if (totalScore >= 35) {
    priorityLevel = 'Medium';
    badgeColor = 'blue';
    suggestedDuration = '1.0 - 1.5 Hours';
  } else {
    priorityLevel = 'Low';
    badgeColor = 'green';
    suggestedDuration = '45 Minutes';
  }

  // Generate plain-English reason for student viva presentation
  let urgencyText = '';
  if (days < 0) {
    urgencyText = 'Exam date has passed; focus on post-exam review.';
  } else if (days === 0) {
    urgencyText = 'Exam is TODAY! Final revision of key formulas and summary sheets.';
  } else if (days === 1) {
    urgencyText = 'Exam is TOMORROW! High-intensity revision required.';
  } else if (days <= 4) {
    urgencyText = `Exam is in only ${days} days! Immediate dedicated study required.`;
  } else if (days <= 10) {
    urgencyText = `Exam is approaching in ${days} days.`;
  } else {
    urgencyText = `Exam is in ${days} days.`;
  }

  const syllabusText =
    gap > 50
      ? `Large syllabus gap (${gap}% remaining).`
      : gap > 20
      ? `Moderate syllabus coverage (${gap}% remaining).`
      : `Good syllabus progress (${completion}% completed).`;

  const taskText =
    pendingTasksCount > 0 ? ` Has ${pendingTasksCount} pending study task${pendingTasksCount === 1 ? '' : 's'}.` : '';

  const reason = `${urgencyText} Rated as ${subject.difficulty} difficulty with ${syllabusText}${taskText}`;

  return {
    ...subject,
    daysRemaining: days,
    syllabusGap: gap,
    pendingTasksCount,
    scores: {
      daysScore,
      difficultyScore,
      syllabusScore,
      taskBonus,
      totalScore
    },
    priorityLevel,
    badgeColor,
    suggestedDuration,
    reason
  };
}

// Rank and sort subjects to recommend which to study first
export function getSmartRecommendations(subjects = [], tasks = []) {
  if (!subjects || subjects.length === 0) return [];

  // Group pending tasks by subject_id
  const pendingTaskCountBySubject = {};
  tasks.forEach((task) => {
    if (!task.completed && task.subject_id) {
      pendingTaskCountBySubject[task.subject_id] = (pendingTaskCountBySubject[task.subject_id] || 0) + 1;
    }
  });

  const evaluated = subjects.map((subj) =>
    calculateSubjectPriority(subj, pendingTaskCountBySubject[subj.id] || 0)
  );

  // Sort descending by totalScore (highest urgency first)
  // If tied, prioritize subject with fewer days remaining
  evaluated.sort((a, b) => {
    if (b.scores.totalScore !== a.scores.totalScore) {
      return b.scores.totalScore - a.scores.totalScore;
    }
    return a.daysRemaining - b.daysRemaining;
  });

  return evaluated;
}
