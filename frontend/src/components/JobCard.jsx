import { ArrowUpRight, Clock, Layers } from 'lucide-react';
import { formatExperience, getExperienceTier } from '../utils/jobFilters';

export function JobCard({ post, onSelect, onTechClick }) {
  const tier = getExperienceTier(post.exp);
  const visibleTechs = post.techs.slice(0, 5);
  const extraCount = post.techs.length - visibleTechs.length;

  return (
    <article
      className="job-card"
      tabIndex={0}
      onClick={() => onSelect(post)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(post);
        }
      }}
      aria-label={`${post.profile}, ${formatExperience(post.exp)}`}
    >
      <div className="job-card-top">
        <span className={`exp-badge tone-${tier.tone}`}>
          <Clock size={12} />
          <span>{formatExperience(post.exp)}</span>
        </span>
        <span className="tier-label">{tier.label}</span>
      </div>

      <h2 className="job-title">{post.profile}</h2>

      <p className="job-desc">
        {post.desc || 'No description provided for this position.'}
      </p>

      <div className="job-techs" aria-label="Required technologies">
        {visibleTechs.length > 0 ? (
          <>
            {visibleTechs.map((tech) => (
              <button
                key={tech}
                type="button"
                className="tech-tag"
                onClick={(e) => {
                  e.stopPropagation();
                  onTechClick(tech);
                }}
                title={`Search jobs with ${tech}`}
              >
                {tech}
              </button>
            ))}
            {extraCount > 0 && <span className="tech-tag tech-more">+{extraCount}</span>}
          </>
        ) : (
          <span className="tech-empty">
            <Layers size={12} />
            <span>General Engineering</span>
          </span>
        )}
      </div>

      <div className="job-card-footer">
        <span className="view-role-link">
          <span>View role details</span>
          <ArrowUpRight size={15} />
        </span>
      </div>
    </article>
  );
}
