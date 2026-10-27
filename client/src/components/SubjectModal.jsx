import React, { useState, useEffect } from 'react';
import { X, BookOpen, Calendar, Gauge, Check } from 'lucide-react';

export default function SubjectModal({ isOpen, onClose, onSave, subjectToEdit }) {
  const [name, setName] = useState('');
  const [examDate, setExamDate] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [syllabusCompletion, setSyllabusCompletion] = useState(0);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pre-fill fields when editing
  useEffect(() => {
    if (subjectToEdit) {
      setName(subjectToEdit.name || '');
      setExamDate(subjectToEdit.exam_date || '');
      setDifficulty(subjectToEdit.difficulty || 'Medium');
      setSyllabusCompletion(subjectToEdit.syllabus_completion || 0);
      setErrors({});
    } else {
      // Default empty form for new subject
      setName('');
      // Default to 1 week from now
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 7);
      setExamDate(defaultDate.toISOString().split('T')[0]);
      setDifficulty('Medium');
      setSyllabusCompletion(0);
      setErrors({});
    }
  }, [subjectToEdit, isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const newErrors = {};
    if (!name.trim()) {
      newErrors.name = 'Subject name is required.';
    } else if (name.trim().length < 2) {
      newErrors.name = 'Name should be at least 2 characters.';
    }

    if (!examDate) {
      newErrors.examDate = 'Exam date is required.';
    }

    const completionNum = Number(syllabusCompletion);
    if (isNaN(completionNum) || completionNum < 0 || completionNum > 100) {
      newErrors.syllabusCompletion = 'Completion must be between 0 and 100%.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSave({
        name: name.trim(),
        exam_date: examDate,
        difficulty,
        syllabus_completion: Number(syllabusCompletion)
      });
      onClose();
    } catch (err) {
      setErrors({ form: err.message || 'Failed to save subject. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon-badge">
              <BookOpen size={20} />
            </div>
            <h3>{subjectToEdit ? 'Edit Subject' : 'Add New Subject'}</h3>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="modal-form">
          {errors.form && <div className="form-alert error">{errors.form}</div>}

          {/* Subject Name */}
          <div className="form-group">
            <label className="form-label" htmlFor="subject-name">
              Subject Name <span className="required-star">*</span>
            </label>
            <input
              id="subject-name"
              type="text"
              className={`form-input ${errors.name ? 'input-error' : ''}`}
              placeholder="e.g. Operating Systems, Microprocessors"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
            {errors.name && <span className="field-error-msg">{errors.name}</span>}
          </div>

          {/* Exam Date */}
          <div className="form-group">
            <label className="form-label" htmlFor="exam-date">
              Exam Date <span className="required-star">*</span>
            </label>
            <div className="input-with-icon">
              <Calendar size={18} className="input-icon" />
              <input
                id="exam-date"
                type="date"
                className={`form-input icon-padded ${errors.examDate ? 'input-error' : ''}`}
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
              />
            </div>
            {errors.examDate && <span className="field-error-msg">{errors.examDate}</span>}
          </div>

          {/* Difficulty Selection */}
          <div className="form-group">
            <label className="form-label">
              Subject Difficulty <span className="required-star">*</span>
            </label>
            <div className="difficulty-selector">
              {['Easy', 'Medium', 'Hard'].map((diff) => {
                const isSelected = difficulty === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    className={`difficulty-pill-btn ${diff.toLowerCase()} ${isSelected ? 'selected' : ''}`}
                    onClick={() => setDifficulty(diff)}
                  >
                    {isSelected && <Check size={14} className="diff-check-icon" />}
                    <span>{diff}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Syllabus Completion */}
          <div className="form-group">
            <div className="form-label-row">
              <label className="form-label" htmlFor="syllabus-slider">
                Syllabus Covered: <strong className="highlight-text">{syllabusCompletion}%</strong>
              </label>
            </div>
            <div className="slider-container">
              <input
                id="syllabus-slider"
                type="range"
                min="0"
                max="100"
                step="5"
                value={syllabusCompletion}
                onChange={(e) => setSyllabusCompletion(Number(e.target.value))}
                className="range-slider"
              />
              <div className="slider-ticks">
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
                <span>100%</span>
              </div>
            </div>
            {errors.syllabusCompletion && (
              <span className="field-error-msg">{errors.syllabusCompletion}</span>
            )}
          </div>

          {/* Footer Actions */}
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : subjectToEdit ? 'Save Changes' : 'Create Subject'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
