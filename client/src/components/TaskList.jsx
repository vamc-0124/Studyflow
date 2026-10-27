import React, { useState } from 'react';
import { 
  CheckSquare, 
  Square, 
  Plus, 
  Trash2, 
  Calendar, 
  BookOpen, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Filter
} from 'lucide-react';
import { getDaysRemaining, formatDaysRemaining } from '../utils/planner';

export default function TaskList({ 
  tasks = [], 
  subjects = [], 
  onAddTask, 
  onToggleTask, 
  onDeleteTask,
  filterSubjectId = null,
  onClearSubjectFilter = () => {}
}) {
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState(filterSubjectId || '');
  const [dueDate, setDueDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'pending', 'completed'
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState(filterSubjectId ? String(filterSubjectId) : 'all');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Handle task submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Please enter a task description.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await onAddTask({
        title: title.trim(),
        subject_id: subjectId ? parseInt(subjectId, 10) : null,
        due_date: dueDate || null,
        completed: 0
      });
      setTitle('');
      setDueDate('');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to add task.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter tasks based on status and subject selection
  const filteredTasks = tasks.filter((task) => {
    // Status filter
    if (statusFilter === 'pending' && task.completed) return false;
    if (statusFilter === 'completed' && !task.completed) return false;

    // Subject filter
    if (selectedSubjectFilter !== 'all') {
      if (task.subject_id !== parseInt(selectedSubjectFilter, 10)) return false;
    }

    return true;
  });

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = totalCount - completedCount;

  return (
    <div className="tasks-page">
      {/* Header */}
      <div className="section-header">
        <div>
          <h2 className="section-title">Study Tasks</h2>
          <p className="section-subtitle">
            Break down your syllabus into focused daily study tasks, track deadlines, and monitor your study velocity.
          </p>
        </div>
        <div className="task-stats-pills">
          <span className="stat-pill">
            <strong>{pendingCount}</strong> Pending
          </span>
          <span className="stat-pill completed">
            <strong>{completedCount}</strong> Completed
          </span>
        </div>
      </div>

      {/* Quick Add Task Form */}
      <div className="add-task-card">
        <h3 className="card-mini-title">
          <Plus size={18} />
          <span>Add New Study Task</span>
        </h3>

        {errorMsg && <div className="form-alert error">{errorMsg}</div>}

        <form onSubmit={handleSubmit} className="task-form-grid">
          <div className="task-input-col-main">
            <input
              type="text"
              placeholder="What do you need to study? (e.g., Solve 5 Graph problems, Revise Chapter 3)..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="task-input-col-sub">
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="form-select"
            >
              <option value="">General / No Subject</option>
              {subjects.map((subj) => (
                <option key={subj.id} value={subj.id}>
                  {subj.name} ({subj.difficulty})
                </option>
              ))}
            </select>
          </div>

          <div className="task-input-col-date">
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="form-input"
              title="Target Due Date (Optional)"
            />
          </div>

          <div className="task-input-col-btn">
            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Adding...' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>

      {/* Filter and View Bar */}
      <div className="task-filter-bar">
        <div className="status-tabs">
          <button
            className={`status-tab ${statusFilter === 'all' ? 'active' : ''}`}
            onClick={() => setStatusFilter('all')}
          >
            All Tasks ({totalCount})
          </button>
          <button
            className={`status-tab ${statusFilter === 'pending' ? 'active' : ''}`}
            onClick={() => setStatusFilter('pending')}
          >
            Pending ({pendingCount})
          </button>
          <button
            className={`status-tab ${statusFilter === 'completed' ? 'active' : ''}`}
            onClick={() => setStatusFilter('completed')}
          >
            Completed ({completedCount})
          </button>
        </div>

        <div className="subject-filter-dropdown">
          <Filter size={15} className="filter-dropdown-icon" />
          <select
            value={selectedSubjectFilter}
            onChange={(e) => {
              setSelectedSubjectFilter(e.target.value);
              if (e.target.value === 'all') onClearSubjectFilter();
            }}
            className="filter-select"
          >
            <option value="all">Filter: All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tasks List */}
      {filteredTasks.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon-wrap">
            <CheckCircle2 size={44} />
          </div>
          <h3>No Tasks Found</h3>
          <p>
            {tasks.length === 0
              ? 'Your task list is empty. Add your first study task above to get started!'
              : statusFilter === 'pending'
              ? 'Awesome! You have completed all your pending tasks.'
              : 'No tasks match the selected filter criteria.'}
          </p>
        </div>
      ) : (
        <div className="task-items-list">
          {filteredTasks.map((task) => {
            const isCompleted = Boolean(task.completed);
            const days = task.due_date ? getDaysRemaining(task.due_date) : null;
            const isOverdue = days !== null && days < 0 && !isCompleted;
            const isDueToday = days === 0 && !isCompleted;

            return (
              <div
                key={task.id}
                className={`task-item-card ${isCompleted ? 'task-completed' : ''} ${
                  isOverdue ? 'task-overdue' : ''
                }`}
              >
                {/* Checkbox */}
                <button
                  type="button"
                  className="task-checkbox-btn"
                  onClick={() => onToggleTask(task.id, !isCompleted)}
                  title={isCompleted ? 'Mark as pending' : 'Mark as complete'}
                >
                  {isCompleted ? (
                    <CheckSquare size={22} className="check-icon-done" />
                  ) : (
                    <Square size={22} className="check-icon-empty" />
                  )}
                </button>

                {/* Content */}
                <div className="task-content">
                  <span className={`task-title-text ${isCompleted ? 'strikethrough' : ''}`}>
                    {task.title}
                  </span>

                  <div className="task-tags-row">
                    {task.subject_name && (
                      <span className="task-subject-tag">
                        <BookOpen size={13} />
                        <span>{task.subject_name}</span>
                      </span>
                    )}

                    {task.due_date && (
                      <span
                        className={`task-due-tag ${
                          isOverdue ? 'due-overdue' : isDueToday ? 'due-today' : 'due-future'
                        }`}
                      >
                        <Calendar size={13} />
                        <span>
                          {isOverdue
                            ? `Overdue (${Math.abs(days)}d)`
                            : isDueToday
                            ? 'Due Today'
                            : `Due ${task.due_date}`}
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Delete button */}
                <button
                  type="button"
                  className="task-delete-btn"
                  onClick={() => onDeleteTask(task.id, task.title)}
                  title="Delete task"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
