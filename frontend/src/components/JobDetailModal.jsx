import { useEffect, useState } from 'react';
import { X, Clock, Copy, Check, Search, Briefcase } from 'lucide-react';
import { formatExperience, getExperienceTier } from '../utils/jobFilters';

export function JobDetailModal({ post, onClose, onSearchTech }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!post) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [post, onClose]);

  if (!post) return null;

  const tier = getExperienceTier(post.exp);

  const handleCopy = async () => {
    const summary = `${post.profile} (${formatExperience(post.exp)})\nTech Stack: ${
      post.techs.join(', ') || 'N/A'
    }\n\n${post.desc}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel detail-modal">
        <div className="modal-header">
          <div className="detail-badges">
            <span className={`exp-badge tone-${tier.tone}`}>
              <Clock size={12} />
              <span>{formatExperience(post.exp)}</span>
            </span>
            <span className="tier-pill">{tier.label}</span>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Close job details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="detail-body">
          <div className="detail-role-row">
            <span className="detail-role-icon">
              <Briefcase size={20} />
            </span>
            <h2 id="detail-modal-title" className="detail-title">
              {post.profile}
            </h2>
          </div>

          <div className="detail-section">
            <h3 className="detail-section-label">Role Description</h3>
            <p className="detail-description">
              {post.desc || 'No description was provided for this role.'}
            </p>
          </div>

          <div className="detail-section">
            <h3 className="detail-section-label">
              Tech Stack &amp; Skills ({post.techs.length})
            </h3>
            {post.techs.length > 0 ? (
              <div className="detail-techs">
                {post.techs.map((tech) => (
                  <button
                    key={tech}
                    type="button"
                    className="tech-tag tech-tag-lg"
                    onClick={() => {
                      onSearchTech(tech);
                      onClose();
                    }}
                    title={`Search all posts matching "${tech}"`}
                  >
                    <Search size={12} />
                    <span>{tech}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="muted-note">No specific technologies listed.</p>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={handleCopy}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span>{copied ? 'Copied Summary' : 'Copy Summary'}</span>
          </button>
          {post.techs[0] && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onSearchTech(post.techs[0]);
                onClose();
              }}
            >
              <Search size={15} />
              <span>Find Similar ({post.techs[0]})</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
