import { useEffect, useState } from 'react';
import { X, Plus, Loader2, AlertCircle, Sparkles } from 'lucide-react';

const SUGGESTED_TECHS = [
  'Java',
  'Spring Boot',
  'MongoDB',
  'React',
  'TypeScript',
  'Docker',
  'Kubernetes',
  'AWS',
  'Python',
  'PostgreSQL',
];

export function PostJobModal({ isOpen, isSubmitting, error, onClose, onSubmit }) {
  const [profile, setProfile] = useState('');
  const [exp, setExp] = useState('1');
  const [desc, setDesc] = useState('');
  const [techInput, setTechInput] = useState('');
  const [techs, setTechs] = useState(['Java', 'Spring Boot']);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const addTechTag = (rawValue) => {
    const candidates = rawValue
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    if (candidates.length === 0) return;

    setTechs((prev) => {
      const existingLower = new Set(prev.map((t) => t.toLowerCase()));
      const next = [...prev];
      for (const candidate of candidates) {
        if (!existingLower.has(candidate.toLowerCase())) {
          existingLower.add(candidate.toLowerCase());
          next.push(candidate);
        }
      }
      return next;
    });
    setTechInput('');
  };

  const removeTechTag = (target) => {
    setTechs((prev) => prev.filter((item) => item !== target));
  };

  const handleTechKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTechTag(techInput);
    } else if (e.key === 'Backspace' && !techInput && techs.length > 0) {
      setTechs((prev) => prev.slice(0, -1));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    const trimmedProfile = profile.trim();
    const trimmedDesc = desc.trim();
    const parsedExp = Number(exp);

    if (!trimmedProfile) {
      setValidationError('Please enter a job profile or role title.');
      return;
    }
    if (!Number.isInteger(parsedExp) || parsedExp < 0 || parsedExp > 50) {
      setValidationError('Experience must be a whole number between 0 and 50 years.');
      return;
    }
    if (trimmedDesc.length < 10) {
      setValidationError('Please provide a description (at least 10 characters).');
      return;
    }

    const pendingTechs = techInput.trim()
      ? [...techs, ...techInput.split(',').map((t) => t.trim()).filter(Boolean)]
      : techs;

    const uniqueTechs = Array.from(new Set(pendingTechs));
    if (uniqueTechs.length === 0) {
      setValidationError('Add at least one technology or skill.');
      return;
    }

    const ok = await onSubmit({
      profile: trimmedProfile,
      exp: parsedExp,
      desc: trimmedDesc,
      techs: uniqueTechs,
    });

    if (ok) {
      setProfile('');
      setExp('1');
      setDesc('');
      setTechInput('');
      setTechs(['Java', 'Spring Boot']);
    }
  };

  const displayedError = validationError || error;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-job-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="modal-panel post-modal">
        <div className="modal-header">
          <div>
            <h2 id="post-job-title" className="modal-title">
              Post a New Job
            </h2>
            <p className="modal-subtitle">
              Publishes directly to <code>POST /addPost</code> in MongoDB
            </p>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="post-form" noValidate>
          {displayedError && (
            <div className="form-alert" role="alert">
              <AlertCircle size={16} />
              <span>{displayedError}</span>
            </div>
          )}

          <div className="form-grid">
            <div className="form-field form-field-wide">
              <label htmlFor="job-profile" className="field-label">
                Job Profile / Title <span className="req">*</span>
              </label>
              <input
                id="job-profile"
                type="text"
                className="input-field"
                placeholder="e.g. Senior Java Spring Boot Developer"
                value={profile}
                onChange={(e) => setProfile(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="job-exp" className="field-label">
                Experience (Years) <span className="req">*</span>
              </label>
              <input
                id="job-exp"
                type="number"
                min="0"
                max="50"
                step="1"
                className="input-field"
                value={exp}
                onChange={(e) => setExp(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="job-desc" className="field-label">
              Role Description <span className="req">*</span>
            </label>
            <textarea
              id="job-desc"
              rows={4}
              className="input-field textarea-field"
              placeholder="Describe responsibilities, architecture focus, and what the engineer will build..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="job-tech-input" className="field-label">
              Tech Stack <span className="req">*</span>
            </label>
            <div className="tag-composer">
              {techs.map((tech) => (
                <span key={tech} className="tag-chip">
                  <span>{tech}</span>
                  <button
                    type="button"
                    onClick={() => removeTechTag(tech)}
                    aria-label={`Remove ${tech}`}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              <input
                id="job-tech-input"
                type="text"
                className="tag-text-input"
                placeholder="Type a skill & press Enter…"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={handleTechKeyDown}
              />
              {techInput.trim() && (
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => addTechTag(techInput)}
                >
                  <Plus size={12} />
                  Add
                </button>
              )}
            </div>

            <div className="suggested-techs">
              <span className="suggested-label">
                <Sparkles size={12} />
                Quick add:
              </span>
              {SUGGESTED_TECHS.filter(
                (t) => !techs.some((existing) => existing.toLowerCase() === t.toLowerCase())
              )
                .slice(0, 6)
                .map((tech) => (
                  <button
                    key={tech}
                    type="button"
                    className="suggest-pill"
                    onClick={() => addTechTag(tech)}
                  >
                    + {tech}
                  </button>
                ))}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 size={15} className="spin" />
                  <span>Publishing…</span>
                </>
              ) : (
                <>
                  <Plus size={15} />
                  <span>Publish Job Post</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
