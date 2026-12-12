import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import SubjectList from './components/SubjectList';
import SubjectModal from './components/SubjectModal';
import SmartPlanner from './components/SmartPlanner';
import TaskList from './components/TaskList';
import ProgressTracker from './components/ProgressTracker';
import { 
  CheckCircle, 
  AlertCircle, 
  X, 
  RefreshCw, 
  WifiOff 
} from 'lucide-react';
import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(false);
  const [toast, setToast] = useState(null);

  // Subject Modal state
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [subjectToEdit, setSubjectToEdit] = useState(null);

  // Task filter state (when navigating from Planner or Subject cards)
  const [taskSubjectFilter, setTaskSubjectFilter] = useState(null);

  // Toast notification helper
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    const timer = setTimeout(() => {
      setToast(null);
    }, 3500);
    return () => clearTimeout(timer);
  }, []);

  // Check Backend Health
  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch('https://studyflow-icwd.onrender.com/api/health');
      if (res.ok) {
        setApiOnline(true);
        return true;
      }
      setApiOnline(false);
      return false;git add .
git commit -m "Fix Render backend URL"
git push
    } catch (err) {
      setApiOnline(false);
      return false;
    }
  }, []);

  // Fetch all Subjects from Backend
  const fetchSubjects = useCallback(async () => {
    try {
      const res = await fetch('https://studyflow-icwd.onrender.com/api/subjects');
      if (!res.ok) throw new Error('Failed to load subjects');
      const data = await res.json();
      setSubjects(data);
    } catch (err) {
      console.error('Error fetching subjects:', err);
    }

  }, []);

  // Fetch all Tasks from Backend
  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch('https://studyflow-icwd.onrender.com/api/tasks');
      if (!res.ok) throw new Error('Failed to load tasks');
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error('Error fetching tasks:', err);
    }
  }, []);

  // Initial load
  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    const healthy = await checkHealth();
    if (healthy) {
      await Promise.all([fetchSubjects(), fetchTasks()]);
    }
    setIsLoading(false);
  }, [checkHealth, fetchSubjects, fetchTasks]);

  useEffect(() => {
    loadInitialData();

    // Periodic health poll every 20 seconds
    const interval = setInterval(checkHealth, 20000);
    return () => clearInterval(interval);
  }, [loadInitialData, checkHealth]);

  // ==========================================
  // SUBJECT ACTIONS
  // ==========================================

  // Open modal for new subject
  const handleOpenAddSubject = () => {
    setSubjectToEdit(null);
    setIsSubjectModalOpen(true);
  };

  // Open modal to edit existing subject
  const handleOpenEditSubject = (subject) => {
    setSubjectToEdit(subject);
    setIsSubjectModalOpen(true);
  };

  // Save subject (Add or Update)
  const handleSaveSubject = async (formData) => {
    if (subjectToEdit) {
      // PUT update
      const res = await fetch(`/api/subjects/${subjectToEdit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to update subject');
      }
      const updated = await res.json();
      setSubjects((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      // Also refresh tasks to get updated subject details if any
      fetchTasks();
      showToast(`Subject "${updated.name}" updated successfully!`, 'success');
    } else {
      // POST create
      const res = await fetch('https://studyflow-icwd.onrender.com/api/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to create subject');
      }
      const created = await res.json();
      setSubjects((prev) => [...prev, created]);
      showToast(`Subject "${created.name}" created successfully!`, 'success');
    }
  };

  // Delete subject
  const handleDeleteSubject = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"? Associated tasks will remain.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/subjects/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to delete subject');
      }
      setSubjects((prev) => prev.filter((s) => s.id !== id));
      fetchTasks();
      showToast(`Subject "${name}" deleted.`, 'info');
    } catch (err) {
      showToast(err.message || 'Error deleting subject', 'error');
    }
  };

  // ==========================================
  // TASK ACTIONS
  // ==========================================

  // Add task
  const handleAddTask = async (taskData) => {
    const res = await fetch('https://studyflow-icwd.onrender.com/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskData)
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Failed to create task');
    }

    const created = await res.json();
    setTasks((prev) => [created, ...prev]);
    showToast(`Task added: "${created.title}"`, 'success');
  };

  // Toggle task completed status
  const handleToggleTask = async (id, newCompletedStatus) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: newCompletedStatus ? 1 : 0 })
      });

      if (!res.ok) throw new Error('Failed to update task status');
      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));

      showToast(
        newCompletedStatus ? 'Task marked as completed! 🎉' : 'Task marked as pending.',
        'success'
      );
    } catch (err) {
      showToast('Error updating task status', 'error');
    }
  };

  // Delete task
  const handleDeleteTask = async (id, title) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete task');
      setTasks((prev) => prev.filter((t) => t.id !== id));
      showToast(`Task deleted.`, 'info');
    } catch (err) {
      showToast('Error deleting task', 'error');
    }
  };

  // Navigation Helper
  const navigateToTasksWithFilter = (subjectId) => {
    setTaskSubjectFilter(subjectId);
    setActiveTab('tasks');
  };

  return (
    <div className="app-layout">
      {/* Toast Notification Banner */}
      {toast && (
        <div className={`toast-notification toast-${toast.type}`}>
          <div className="toast-icon">
            {toast.type === 'success' ? (
              <CheckCircle size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
          </div>
          <span className="toast-message">{toast.message}</span>
          <button className="toast-close" onClick={() => setToast(null)}>
            <X size={15} />
          </button>
        </div>
      )}

      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSubjectModal={handleOpenAddSubject}
        apiOnline={apiOnline}
      />

      {/* Backend Disconnected Warning Banner */}
      {!apiOnline && !isLoading && (
        <div className="offline-banner">
          <WifiOff size={18} />
          <span>
            Unable to connect to the StudyFlow server at <code>//https://studyflow-icwd.onrender.com</code>. Please ensure the backend is running.
          </span>
          <button className="btn btn-outline btn-xs btn-white" onClick={loadInitialData}>
            <RefreshCw size={14} />
            <span>Retry Connection</span>
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="main-content-area">
        <div className="content-container">
          {isLoading ? (
            <div className="loading-container">
              <div className="loading-spinner" />
              <p className="loading-text">Loading your study dashboard...</p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <Dashboard
                  subjects={subjects}
                  tasks={tasks}
                  onNavigate={setActiveTab}
                  onOpenSubjectModal={handleOpenAddSubject}
                  onToggleTask={handleToggleTask}
                />
              )}

              {activeTab === 'subjects' && (
                <SubjectList
                  subjects={subjects}
                  tasks={tasks}
                  onAddSubject={handleOpenAddSubject}
                  onEditSubject={handleOpenEditSubject}
                  onDeleteSubject={handleDeleteSubject}
                  onNavigateToPlanner={() => setActiveTab('planner')}
                />
              )}

              {activeTab === 'planner' && (
                <SmartPlanner
                  subjects={subjects}
                  tasks={tasks}
                  onNavigateToTasks={navigateToTasksWithFilter}
                  onAddSubject={handleOpenAddSubject}
                />
              )}

              {activeTab === 'tasks' && (
                <TaskList
                  tasks={tasks}
                  subjects={subjects}
                  onAddTask={handleAddTask}
                  onToggleTask={handleToggleTask}
                  onDeleteTask={handleDeleteTask}
                  filterSubjectId={taskSubjectFilter}
                  onClearSubjectFilter={() => setTaskSubjectFilter(null)}
                />
              )}

              {activeTab === 'progress' && (
                <ProgressTracker
                  subjects={subjects}
                  tasks={tasks}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* Subject Add/Edit Modal */}
      <SubjectModal
        isOpen={isSubjectModalOpen}
        onClose={() => setIsSubjectModalOpen(false)}
        onSave={handleSaveSubject}
        subjectToEdit={subjectToEdit}
      />

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-content">
          <p className="footer-text">
            <strong>StudyFlow</strong> &mdash; Smart Study Planner &bull; College Mini Project
          </p>
          <p className="footer-subtext">
            Built with React.js, Node.js, Express.js &amp; SQLite. Rule-based exam prioritization.
          </p>
        </div>
      </footer>
    </div>
  );
}
