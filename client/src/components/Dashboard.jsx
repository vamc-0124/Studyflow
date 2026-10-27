import React from 'react';
import { 
  BookOpen, 
  CheckSquare, 
  Clock, 
  Calendar, 
  TrendingUp, 
  Sparkles, 
  ArrowRight, 
  Plus, 
  Flame,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { getDaysRemaining, formatDaysRemaining, getSmartRecommendations } from '../utils/planner';

export default function Dashboard({ 
  subjects = [], 
  tasks = [], 
  onNavigate, 
  onOpenSubjectModal, 
  onToggleTask 
}) {
  // Aggregate stats
  const totalSubjects = subjects.length;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const avgSyllabus = totalSubjects > 0
    ? Math.round(subjects.reduce((sum, s) => sum + (Number(s.syllabus_completion) || 0), 0) / totalSubjects)
    : 0;

  // Find nearest upcoming exam
  const upcomingSubjects = subjects
    .map((s) => ({ ...s, days: getDaysRemaining(s.exam_date) }))
    .filter((s) => s.days >= 0)
    .sort((a, b) => a.days - b.days);

  const nearestExam = upcomingSubjects.length > 0 ? upcomingSubjects[0] : null;

  // Smart Study Recommendation
  const recommendations = getSmartRecommendations(subjects, tasks);
  const topRecommendation = recommendations.length > 0 ? recommendations[0] : null;

  // Pending tasks list (recent 5)
  const recentPendingTasks = tasks.filter((t) => !t.completed).slice(0, 5);

  return (
    <div className="dashboard-page">
      {/* Welcome Banner */}
      <div className="welcome-banner">
        <div className="welcome-text">
          <h2 className="welcome-title">Welcome back, Student! 👋</h2>
          <p className="welcome-subtitle">
            Here is your daily study overview. Keep momentum high and tackle your high-priority subjects first!
          </p>
        </div>
        <div className="welcome-actions">
          <button className="btn btn-primary" onClick={onOpenSubjectModal}>
            <Plus size={16} />
            <span>New Subject</span>
          </button>
          <button className="btn btn-outline" onClick={() => onNavigate('tasks')}>
            <span>Manage Tasks</span>
          </button>
        </div>
      </div>

      {/* Top 6 Stat Summary Cards */}
      <div className="stats-cards-grid">
        {/* Total Subjects */}
        <div className="stat-card" onClick={() => onNavigate('subjects')} role="button" tabIndex={0}>
          <div className="stat-card-header">
            <span className="stat-title">Total Subjects</span>
            <div className="stat-icon-wrapper bg-blue">
              <BookOpen size={20} />
            </div>
          </div>
          <div className="stat-value">{totalSubjects}</div>
          <div className="stat-footer text-muted">Courses enrolled</div>
        </div>

        {/* Total Tasks */}
        <div className="stat-card" onClick={() => onNavigate('tasks')} role="button" tabIndex={0}>
          <div className="stat-card-header">
            <span className="stat-title">Total Study Tasks</span>
            <div className="stat-icon-wrapper bg-indigo">
              <CheckSquare size={20} />
            </div>
          </div>
          <div className="stat-value">{totalTasks}</div>
          <div className="stat-footer text-muted">Across all subjects</div>
        </div>

        {/* Completed Tasks */}
        <div className="stat-card" onClick={() => onNavigate('tasks')} role="button" tabIndex={0}>
          <div className="stat-card-header">
            <span className="stat-title">Completed Tasks</span>
            <div className="stat-icon-wrapper bg-emerald">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div className="stat-value-group">
            <span className="stat-value">{completedTasks}</span>
            <span className="stat-badge-inline tag-green">{taskCompletionRate}% Done</span>
          </div>
          <div className="stat-footer text-muted">{pendingTasks} tasks remaining</div>
        </div>

        {/* Pending Tasks */}
        <div className="stat-card" onClick={() => onNavigate('tasks')} role="button" tabIndex={0}>
          <div className="stat-card-header">
            <span className="stat-title">Pending Tasks</span>
            <div className="stat-icon-wrapper bg-amber">
              <Clock size={20} />
            </div>
          </div>
          <div className="stat-value">{pendingTasks}</div>
          <div className="stat-footer text-muted">Awaiting completion</div>
        </div>

        {/* Upcoming Exam */}
        <div className="stat-card" onClick={() => onNavigate('subjects')} role="button" tabIndex={0}>
          <div className="stat-card-header">
            <span className="stat-title">Nearest Exam</span>
            <div className="stat-icon-wrapper bg-rose">
              <Calendar size={20} />
            </div>
          </div>
          <div className="stat-value-custom">
            {nearestExam ? (
              <>
                <span className="nearest-exam-name">{nearestExam.name}</span>
                <span className="nearest-exam-countdown">{formatDaysRemaining(nearestExam.days)}</span>
              </>
            ) : (
              <span className="text-muted">No upcoming exams</span>
            )}
          </div>
          <div className="stat-footer text-muted">
            {nearestExam ? `Exam date: ${nearestExam.exam_date}` : 'All caught up!'}
          </div>
        </div>

        {/* Overall Syllabus Progress */}
        <div className="stat-card" onClick={() => onNavigate('progress')} role="button" tabIndex={0}>
          <div className="stat-card-header">
            <span className="stat-title">Overall Syllabus</span>
            <div className="stat-icon-wrapper bg-purple">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="stat-value">{avgSyllabus}%</div>
          <div className="stat-footer">
            <div className="mini-progress-track">
              <div
                className="mini-progress-fill fill-primary"
                style={{ width: `${avgSyllabus}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Smart Study Recommendation Spotlight Banner */}
      {topRecommendation && (
        <div className="dashboard-recommendation-banner">
          <div className="banner-left">
            <div className="banner-tag">
              <Sparkles size={16} />
              <span>Smart Study Recommendation</span>
            </div>
            <h3 className="banner-subject-title">
              Study Next: <span className="highlight-purple">{topRecommendation.name}</span>
            </h3>
            <p className="banner-reason-text">
              {topRecommendation.reason}
            </p>
            <div className="banner-meta-pills">
              <span className={`badge-pill diff-${topRecommendation.difficulty.toLowerCase()}`}>
                {topRecommendation.difficulty} Difficulty
              </span>
              <span className="badge-pill bg-subtle">
                Exam in {formatDaysRemaining(topRecommendation.daysRemaining)}
              </span>
              <span className="badge-pill bg-subtle">
                Suggested: {topRecommendation.suggestedDuration}
              </span>
            </div>
          </div>

          <div className="banner-right">
            <button
              className="btn btn-primary btn-lg"
              onClick={() => onNavigate('planner')}
            >
              <span>View Full Study Plan</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Two Column Grid: Upcoming Exams & Pending Tasks */}
      <div className="dashboard-dual-columns">
        {/* Left: Upcoming Exams Schedule */}
        <div className="dashboard-panel">
          <div className="panel-header">
            <div className="panel-title-group">
              <Calendar size={18} className="panel-icon" />
              <h3>Upcoming Exams</h3>
            </div>
            <button className="panel-link-btn" onClick={() => onNavigate('subjects')}>
              View All ({totalSubjects})
            </button>
          </div>

          {upcomingSubjects.length === 0 ? (
            <div className="panel-empty">
              <p>No exams currently scheduled.</p>
              <button className="btn btn-outline btn-xs" onClick={onOpenSubjectModal}>
                + Add Subject
              </button>
            </div>
          ) : (
            <div className="panel-list">
              {upcomingSubjects.slice(0, 4).map((subj) => (
                <div key={subj.id} className="upcoming-exam-item">
                  <div className="exam-item-main">
                    <span className="exam-item-name">{subj.name}</span>
                    <span className="exam-item-date">{subj.exam_date}</span>
                  </div>
                  <div className="exam-item-meta">
                    <span
                      className={`days-pill ${
                        subj.days <= 3 ? 'days-urgent' : 'days-normal'
                      }`}
                    >
                      {formatDaysRemaining(subj.days)}
                    </span>
                    <div className="exam-mini-progress" title={`${subj.syllabus_completion}% covered`}>
                      <div
                        className="mini-progress-fill fill-primary"
                        style={{ width: `${subj.syllabus_completion}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Active / Pending Tasks Preview */}
        <div className="dashboard-panel">
          <div className="panel-header">
            <div className="panel-title-group">
              <CheckSquare size={18} className="panel-icon" />
              <h3>Pending Tasks Checklist</h3>
            </div>
            <button className="panel-link-btn" onClick={() => onNavigate('tasks')}>
              View All ({pendingTasks})
            </button>
          </div>

          {recentPendingTasks.length === 0 ? (
            <div className="panel-empty">
              <CheckCircle2 size={32} className="text-emerald" />
              <p>Great job! No pending tasks remaining.</p>
              <button className="btn btn-outline btn-xs" onClick={() => onNavigate('tasks')}>
                + Add New Task
              </button>
            </div>
          ) : (
            <div className="panel-list">
              {recentPendingTasks.map((task) => (
                <div key={task.id} className="dashboard-task-item">
                  <button
                    className="task-mini-checkbox"
                    onClick={() => onToggleTask(task.id, true)}
                    title="Mark task as complete"
                  >
                    <div className="mini-box-empty" />
                  </button>
                  <div className="task-mini-content">
                    <span className="task-mini-title">{task.title}</span>
                    <div className="task-mini-meta">
                      {task.subject_name && (
                        <span className="task-mini-subject">{task.subject_name}</span>
                      )}
                      {task.due_date && (
                        <span className="task-mini-date">Due: {task.due_date}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
