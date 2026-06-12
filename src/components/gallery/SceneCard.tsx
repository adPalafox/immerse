import { Link } from 'react-router-dom'
import type { Scene } from '../../types/scene'

interface SceneCardProps {
  scene: Scene
  featured?: boolean
}

export function SceneCard({ scene, featured }: SceneCardProps) {
  return (
    <article className={`scene-card ${featured ? 'scene-card--featured' : ''}`}>
      <div className="scene-card__media">
        <img src={scene.thumbnail} alt="" loading="lazy" />
        <div className="scene-card__shimmer" />
        <span className="scene-card__badge">Living view</span>
      </div>
      <div className="scene-card__body">
        <h2 className="scene-card__title">{scene.title}</h2>
        {scene.description && (
          <p className="scene-card__subtitle">{scene.description}</p>
        )}
        {scene.tags.length > 0 && (
          <ul className="scene-card__tags">
            {scene.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
        <Link to={`/scene/${scene.id}`} className="scene-card__cta">
          Enter View
        </Link>
      </div>
    </article>
  )
}
