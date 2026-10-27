import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Award, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  GraduationCap
} from 'lucide-react';
import { getDaysRemaining, formatDaysRemaining } from '../utils/planner';

export default function ProgressTracker({ subjects = [], tasks = [] }) {
  // Calculate aggregate metrics
  const totalSubjects = subjects.length;
  const avgSyllabus = totalSubjects > 0
    ? Math.round(subjects.reduce((sum, s) => sum + (Number(s.syllabus_completion) || 0), 0) / totalSubjects)
    : 0;

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Composite Readiness Score (60% syllabus weight + 40% task completion weight)
  const readinessScore = Math.round(avgSyllabus * 0.6 + taskCompletionRate * 0.4);

  // Determine upcoming exams (sorted by nearest date)
  const sortedExams = [...subjects].sort((a, b) => {
    return new Date(a.exam_date) - new Date(b.exam_date);
  });

  // Calculate SVG circular donut parameters for Task chart
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (taskCompletionRate / 100) * circumference;

  return (
    <div className="progress-page">
      {/* Header */}
      <div className="section-header">
        <div>
          <h2 className="section-title">Academic Progress & Analytics</h2>
          <p className="section-subtitle">
            Visual breakdown of syllabus coverage, task velocity, and overall exam readiness.
          </p>
        </div>
      </div>

      {totalSubjects === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon-wrap">
            <BarChart3 size={44} />
          </div>
          <h3>No Progress Data Available</h3>
          <p>Add subjects and study tasks to see your visual progress charts and readiness metrics.</p>
        </div>
      ) : (
        <>
          {/* Top Key Metrics Banner */}
          <div className="progress-metrics-grid">
            <div className="metric-box">
              <div className="metric-icon-wrap syllabus-icon">
                <TrendingUp size={22} />
              </div>
              <div className="metric-details">
                <span className="metric-heading">Avg. Syllabus Covered</span>
                <span className="metric-number">{avgSyllabus}%</span>
                <span className="metric-caption">Across {totalSubjects} courses</span>
              </div>
            </div>

            <div className="metric-box">
              <div className="metric-icon-wrap task-icon">
                <CheckCircle2 size={22} />
              </div>
              <div className="metric-details">
                <span className="metric-heading">Task Completion</span>
                <span className="metric-number">{taskCompletionRate}%</span>
                <span className="metric-caption">{completedTasks} of {totalTasks} finished</span>
              </div>
            </div>

            <div className="metric-box">
              <div className="metric-icon-wrap readiness-icon">
                <Award size={22} />
              </div>
              <div className="metric-details">
                <span className="metric-heading">Exam Readiness Index</span>
                <span className="metric-number">{readinessScore}/100</span>
                <span className="metric-caption">
                  {readinessScore >= 75 ? 'Well Prepared' : readinessScore >= 50 ? 'Moderate Preparation' : 'Needs Focus'}
                </span>
              </div>
            </div>
          </div>

          {/* Visual Charts Section */}
          <div className="charts-dual-grid">
            {/* Chart 1: Syllabus Coverage Bar Chart */}
            <div className="chart-card">
              <div className="chart-header">
                <div>
                  <h3 className="chart-title">Syllabus Completion by Subject</h3>
                  <p className="chart-subtitle">Target benchmark is 75% for exam confidence</p>
                </div>
              </div>

              <div className="bar-chart-body">
                {subjects.map((subject) => {
                  const pct = Math.min(100, Math.max(0, Number(subject.syllabus_completion) || 0));
                  return (
                    <div key={subject.id} className="chart-bar-row">
                      <div className="bar-subject-info">
                        <span className="bar-subject-name" title={subject.name}>
                          {subject.name}
                        </span>
                        <span className="bar-subject-pct">{pct}%</span>
                      </div>
                      <div className="bar-track">
                        {/* Target 75% line */}
                        <div className="bar-target-line" style={{ left: '75%' }} title="Target: 75%" />
                        <div
                          className={`bar-fill ${
                            pct >= 75 ? 'fill-high' : pct >= 40 ? 'fill-mid' : 'fill-low'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}

                <div className="chart-legend">
                  <div className="legend-item">
                    <span className="legend-swatch high" />
                    <span>&ge; 75% (Strong)</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-swatch mid" />
                    <span>40-74% (Moderate)</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-swatch low" />
                    <span>&lt; 40% (Urgent)</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-target-line" />
                    <span>75% Benchmark</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Chart 2: Task Completion Donut Chart */}
            <div className="chart-card">
              <div className="chart-header">
                <div>
                  <h3 className="chart-title">Study Task Velocity</h3>
                  <p className="chart-subtitle">Distribution of completed vs pending tasks</p>
                </div>
              </div>

              <div className="donut-chart-container">
                <div className="donut-svg-wrapper">
                  <svg className="donut-svg" width="160" height="160" viewBox="0 0 160 160">
                    <circle
                      className="donut-bg-circle"
                      cx="80"
                      cy="80"
                      r={radius}
                      strokeWidth="16"
                    />
                    <circle
                      className="donut-fill-circle"
                      cx="80"
                      cy="80"
                      r={radius}
                      strokeWidth="16"
                      strokeDasharray={circumference}
                      strokeDashoffset={isNaN(strokeDashoffset) ? circumference : strokeDashoffset}
                    />
                  </svg>
                  <div className="donut-center-label">
                    <span className="donut-pct">{taskCompletionRate}%</span>
                    <span className="donut-sub">Done</span>
                  </div>
                </div>

                <div className="donut-legend-list">
                  <div className="donut-legend-row">
                    <div className="legend-color-dot dot-done" />
                    <div className="legend-row-text">
                      <span className="legend-row-title">Completed Tasks</span>
                      <strong className="legend-row-count">{completedTasks}</strong>
                    </div>
                  </div>

                  <div className="donut-legend-row">
                    <div className="legend-color-dot dot-pending" />
                    <div className="legend-row-text">
                      <span className="legend-row-title">Pending Tasks</span>
                      <strong className="legend-row-count">{totalTasks - completedTasks}</strong>
                    </div>
                  </div>

                  <div className="donut-legend-row">
                    <div className="legend-color-dot dot-total" />
                    <div className="legend-row-text">
                      <span className="legend-row-title">Total Tasks Logged</span>
                      <strong className="legend-row-count">{totalTasks}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Exams Timeline Table */}
          <div className="academic-table-card">
            <h3 className="card-mini-title">
              <Calendar size={18} />
              <span>Upcoming Exam Schedule & Readiness</span>
            </h3>

            <div className="table-responsive">
              <table className="academic-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Exam Date</th>
                    <th>Days Remaining</th>
                    <th>Difficulty</th>
                    <th>Syllabus</th>
                    <th>Readiness Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedExams.map((subj) => {
                    const days = getDaysRemaining(subj.exam_date);
                    const pct = Number(subj.syllabus_completion) || 0;
                    const isUrgent = days >= 0 && days <= 5;
                    const isPassed = days < 0;

                    let statusBadge = { label: 'On Track', class: 'tag-green' };
                    if (isPassed) {
                      statusBadge = { label: 'Concluded', class: 'tag-gray' };
                    } else if (isUrgent && pct < 60) {
                      statusBadge = { label: 'Critical Attention', class: 'tag-red' };
                    } else if (pct < 40) {
                      statusBadge = { label: 'Behind Schedule', class: 'tag-amber' };
                    } else if (pct >= 80) {
                      statusBadge = { label: 'Exam Ready', class: 'tag-blue' };
                    }

                    return (
                      <tr key={subj.id}>
                        <td>
                          <strong>{subj.name}</strong>
                        </td>
                        <td>
                          <span className="table-date-cell">{subj.exam_date}</span>
                        </td>
                        <td>
                          <span
                            className={`days-pill ${
                              isPassed ? 'days-passed' : isUrgent ? 'days-urgent' : 'days-normal'
                            }`}
                          >
                            <Clock size={12} />
                            <span>{formatDaysRemaining(days)}</span>
                          </span>
                        </td>
                        <td>
                          <span className={`badge-pill diff-${subj.difficulty.toLowerCase()}`}>
                            {subj.difficulty}
                          </span>
                        </td>
                        <td>
                          <div className="table-progress-cell">
                            <div className="mini-progress-track">
                              <div
                                className={`mini-progress-fill ${
                                  pct >= 75 ? 'fill-high' : pct >= 40 ? 'fill-mid' : 'fill-low'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="mini-progress-num">{pct}%</span>
                          </div>
                        </td>
                        <td>
                          <span className={`priority-tag ${statusBadge.class}`}>
                            {statusBadge.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
