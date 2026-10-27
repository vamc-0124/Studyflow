import React from 'react';
import { 
  Sparkles, 
  Flame, 
  Clock, 
  Award, 
  AlertTriangle, 
  CheckCircle, 
  ArrowRight, 
  HelpCircle,
  Calendar,
  Layers,
  Compass
} from 'lucide-react';
import { getSmartRecommendations, formatDaysRemaining } from '../utils/planner';

export default function SmartPlanner({ subjects = [], tasks = [], onNavigateToTasks, onAddSubject }) {
  const recommendations = getSmartRecommendations(subjects, tasks);
  const topSubject = recommendations.length > 0 ? recommendations[0] : null;

  return (
    <div className="planner-page">
      {/* Header Banner */}
      <div className="section-header">
        <div>
          <div className="badge-chip smart-chip">
            <Sparkles size={14} />
            <span>Rule-Based Decision Engine</span>
          </div>
          <h2 className="section-title">Smart Study Planner</h2>
          <p className="section-subtitle">
            Algorithmic study recommendations based on exam urgency, subject difficulty, and syllabus gap.
          </p>
        </div>
      </div>

      {recommendations.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon-wrap smart-empty">
            <Compass size={44} />
          </div>
          <h3>No Study Recommendations Yet</h3>
          <p>
            Please add at least one subject with an exam date and difficulty level so the Smart Planner can analyze your priorities.
          </p>
          <button className="btn btn-primary" onClick={onAddSubject}>
            Add Your First Subject
          </button>
        </div>
      ) : (
        <>
          {/* #1 Top Recommended Subject Spotlight Card */}
          {topSubject && (
            <div className="hero-recommendation-card">
              <div className="hero-top-bar">
                <div className="recommendation-badge">
                  <Flame size={16} />
                  <span>#1 Top Study Priority Today</span>
                </div>
                <div className={`priority-tag tag-${topSubject.badgeColor}`}>
                  {topSubject.priorityLevel} Priority
                </div>
              </div>

              <div className="hero-main-content">
                <div className="hero-left">
                  <h3 className="hero-subject-name">{topSubject.name}</h3>
                  <p className="hero-reason">
                    <strong>Why this subject first:</strong> {topSubject.reason}
                  </p>

                  <div className="hero-meta-row">
                    <div className="meta-metric">
                      <span className="metric-label">Exam Countdown</span>
                      <span className="metric-value urgent-date">
                        <Calendar size={15} />
                        {topSubject.exam_date} ({formatDaysRemaining(topSubject.daysRemaining)})
                      </span>
                    </div>

                    <div className="meta-metric">
                      <span className="metric-label">Difficulty</span>
                      <span className={`metric-value diff-text-${topSubject.difficulty.toLowerCase()}`}>
                        {topSubject.difficulty}
                      </span>
                    </div>

                    <div className="meta-metric">
                      <span className="metric-label">Syllabus Covered</span>
                      <span className="metric-value">
                        {topSubject.syllabus_completion}% ({topSubject.syllabusGap}% remaining)
                      </span>
                    </div>

                    <div className="meta-metric">
                      <span className="metric-label">Pending Tasks</span>
                      <span className="metric-value">
                        {topSubject.pendingTasksCount} task{topSubject.pendingTasksCount === 1 ? '' : 's'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="hero-right">
                  <div className="duration-recommendation-box">
                    <Clock size={28} className="duration-icon" />
                    <span className="duration-label">Suggested Daily Study</span>
                    <span className="duration-value">{topSubject.suggestedDuration}</span>
                    <span className="duration-sub">Recommended for maximum retention</span>
                  </div>
                  <button 
                    className="btn btn-primary btn-block"
                    onClick={() => onNavigateToTasks(topSubject.id)}
                  >
                    <span>View & Add Tasks</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Full Prioritized Study List */}
          <div className="prioritized-list-section">
            <h3 className="sub-section-title">
              <Layers size={20} />
              <span>Complete Subject Priority Ranking</span>
            </h3>
            <p className="sub-section-desc">
              All your courses sorted by urgency score. Focus on higher-ranking subjects to avoid last-minute exam stress.
            </p>

            <div className="ranked-subjects-table-wrap">
              <table className="ranked-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Subject</th>
                    <th>Difficulty</th>
                    <th>Exam In</th>
                    <th>Syllabus Progress</th>
                    <th>Priority</th>
                    <th>Recommended Time</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recommendations.map((item, index) => (
                    <tr key={item.id} className={index === 0 ? 'top-ranked-row' : ''}>
                      <td>
                        <span className={`rank-badge ${index === 0 ? 'rank-first' : ''}`}>
                          #{index + 1}
                        </span>
                      </td>
                      <td>
                        <div className="table-subject-cell">
                          <strong className="subject-cell-name">{item.name}</strong>
                          {index === 0 && <span className="urgent-badge-inline">Study First</span>}
                        </div>
                      </td>
                      <td>
                        <span className={`badge-pill diff-${item.difficulty.toLowerCase()}`}>
                          {item.difficulty}
                        </span>
                      </td>
                      <td>
                        <span className="table-date-text">
                          {formatDaysRemaining(item.daysRemaining)}
                        </span>
                      </td>
                      <td>
                        <div className="table-progress-cell">
                          <div className="mini-progress-track">
                            <div 
                              className={`mini-progress-fill ${
                                item.syllabus_completion >= 75 ? 'fill-high' : item.syllabus_completion >= 40 ? 'fill-mid' : 'fill-low'
                              }`} 
                              style={{ width: `${item.syllabus_completion}%` }}
                            />
                          </div>
                          <span className="mini-progress-num">{item.syllabus_completion}%</span>
                        </div>
                      </td>
                      <td>
                        <span className={`priority-tag tag-${item.badgeColor}`}>
                          {item.priorityLevel}
                        </span>
                      </td>
                      <td>
                        <span className="duration-cell-text">
                          {item.suggestedDuration}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-outline btn-xs"
                          onClick={() => onNavigateToTasks(item.id)}
                        >
                          Tasks
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Academic & Viva Explanation Card */}
          <div className="algorithm-explanation-card">
            <div className="explanation-header">
              <HelpCircle size={22} className="explanation-icon" />
              <div>
                <h4 className="explanation-title">How Does the Smart Study Planner Work? (Viva Explanation)</h4>
                <p className="explanation-sub">
                  A transparent, deterministic rule-based prioritization algorithm designed specifically for academic scheduling.
                </p>
              </div>
            </div>

            <div className="explanation-grid">
              <div className="rule-card">
                <div className="rule-num">1</div>
                <div className="rule-content">
                  <h5>Exam Proximity (Urgency)</h5>
                  <p>
                    Subjects with upcoming exams within 1 to 5 days are assigned the highest weight (up to 50 points). As exam days decrease, urgency increases exponentially.
                  </p>
                </div>
              </div>

              <div className="rule-card">
                <div className="rule-num">2</div>
                <div className="rule-content">
                  <h5>Subject Difficulty (Complexity)</h5>
                  <p>
                    Subjects rated as <strong>Hard</strong> require more cognitive processing time (+30 pts), <strong>Medium</strong> (+20 pts), and <strong>Easy</strong> (+10 pts).
                  </p>
                </div>
              </div>

              <div className="rule-card">
                <div className="rule-num">3</div>
                <div className="rule-content">
                  <h5>Syllabus Gap (Incompletion)</h5>
                  <p>
                    The remaining syllabus gap <code>(100% - Syllabus Covered)</code> contributes up to +30 points, ensuring students don't neglect subjects where they have covered less material.
                  </p>
                </div>
              </div>
            </div>

            <div className="explanation-formula-box">
              <code>
                Total Priority Score = Urgency_Weight(Days) + Difficulty_Weight(Easy|Med|Hard) + SyllabusGap_Weight(100 - Completion) + TaskBonus
              </code>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
