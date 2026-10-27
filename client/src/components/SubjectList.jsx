import React, { useState } from 'react';
import { 
  BookOpen, 
  Plus, 
  Calendar, 
  Edit3, 
  Trash2, 
  Search, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import { getDaysRemaining, formatDaysRemaining } from '../utils/planner';

export default function SubjectList({ 
  subjects = [], 
  tasks = [], 
  onAddSubject, 
  onEditSubject, 
  onDeleteSubject,
  onNavigateToPlanner 
}) {
  const [filterDifficulty, setFilterDifficulty] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Count tasks per subject
  const getSubjectTaskStats = (subjectId) => {
    const subjectTasks = tasks.filter((t) => t.subject_id === subjectId);
    const completed = subjectTasks.filter((t) => t.completed).length;
    return {
      total: subjectTasks.length,
      completed,
      pending: subjectTasks.length - completed
    };
  };

  // Filter subjects based on search query and difficulty
  const filteredSubjects = subjects.filter((subject) => {
    const matchesSearch = subject.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDiff = filterDifficulty === 'All' || subject.difficulty === filterDifficulty;
    return matchesSearch && matchesDiff;
  });

  return (
    <div className="subjects-page">
      {/* Top Header & Actions Bar */}
      <div className="section-header">
        <div>
          <h2 className="section-title">Academic Subjects</h2>
          <p className="section-subtitle">
            Manage your courses, track syllabus milestones, and monitor upcoming exam dates.
          </p>
        </div>
        <button className="btn btn-primary" onClick={onAddSubject}>
          <Plus size={18} />
          <span>Add Subject</span>
        </button>
      </div>

      {/* Filter and Search Controls */}
      <div className="filter-bar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search subjects by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button className="clear-search-btn" onClick={() => setSearchQuery('')}>
              ×
            </button>
          )}
        </div>

        <div className="difficulty-filter-pills">
          {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
            <button
              key={diff}
              className={`filter-pill ${filterDifficulty === diff ? 'active' : ''}`}
              onClick={() => setFilterDifficulty(diff)}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* Subjects Cards Grid */}
      {filteredSubjects.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon-wrap">
            <BookOpen size={44} />
          </div>
          <h3>No Subjects Found</h3>
          <p>
            {subjects.length === 0
              ? 'You have not added any subjects yet. Click below to add your first course!'
              : 'No subjects match your current search or difficulty filter.'}
          </p>
          {subjects.length === 0 ? (
            <button className="btn btn-primary" onClick={onAddSubject}>
              <Plus size={18} />
              <span>Add Your First Subject</span>
            </button>
          ) : (
            <button 
              className="btn btn-outline" 
              onClick={() => { setSearchQuery(''); setFilterDifficulty('All'); }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="subjects-grid">
          {filteredSubjects.map((subject) => {
            const days = getDaysRemaining(subject.exam_date);
            const taskStats = getSubjectTaskStats(subject.id);
            const isExamSoon = days >= 0 && days <= 5;
            const isExamPassed = days < 0;

            return (
              <div key={subject.id} className="subject-card">
                <div className="subject-card-header">
                  <div className="subject-title-area">
                    <h3 className="subject-name">{subject.name}</h3>
                    <span className={`badge-pill diff-${subject.difficulty.toLowerCase()}`}>
                      {subject.difficulty}
                    </span>
                  </div>
                  <div className="subject-card-actions">
                    <button
                      className="icon-action-btn edit-btn"
                      onClick={() => onEditSubject(subject)}
                      title="Edit subject"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      className="icon-action-btn delete-btn"
                      onClick={() => onDeleteSubject(subject.id, subject.name)}
                      title="Delete subject"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Exam Countdown & Date */}
                <div className="subject-exam-info">
                  <div className="info-row">
                    <Calendar size={16} className="info-icon" />
                    <span className="exam-date-text">
                      Exam: <strong>{subject.exam_date}</strong>
                    </span>
                  </div>
                  <span
                    className={`days-pill ${
                      isExamPassed ? 'days-passed' : isExamSoon ? 'days-urgent' : 'days-normal'
                    }`}
                  >
                    <Clock size={13} />
                    <span>{formatDaysRemaining(days)}</span>
                  </span>
                </div>

                {/* Syllabus Completion Bar */}
                <div className="syllabus-progress-section">
                  <div className="progress-info-row">
                    <span className="progress-label">Syllabus Progress</span>
                    <span className="progress-val-text">{subject.syllabus_completion}%</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${
                        subject.syllabus_completion >= 80
                          ? 'fill-high'
                          : subject.syllabus_completion >= 40
                          ? 'fill-mid'
                          : 'fill-low'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(0, subject.syllabus_completion))}%` }}
                    />
                  </div>
                </div>

                {/* Associated Tasks summary */}
                <div className="subject-tasks-summary">
                  <div className="task-count-label">
                    <CheckCircle2 size={15} />
                    <span>
                      {taskStats.total > 0
                        ? `${taskStats.completed} of ${taskStats.total} tasks completed`
                        : 'No tasks assigned yet'}
                    </span>
                  </div>
                  {taskStats.pending > 0 && (
                    <span className="pending-indicator">
                      {taskStats.pending} pending
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
