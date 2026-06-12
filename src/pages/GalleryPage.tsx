import { Link } from 'react-router-dom'
import { SceneCard } from '../components/gallery/SceneCard'
import { useScenes } from '../hooks/useScenes'

export function GalleryPage() {
  const scenes = useScenes()
  const [featured, ...rest] = scenes

  return (
    <div className="page gallery-page">
      <header className="site-header">
        <div className="site-header__inner">
          <div>
            <p className="site-header__eyebrow">Immersive scenic views</p>
            <h1 className="site-header__title">Living Balcony View</h1>
          </div>
          <nav className="site-header__nav">
            <Link to="/manage" className="site-header__link">
              Manage scenes
            </Link>
          </nav>
        </div>
      </header>

      <section className="gallery-hero">
        <p className="gallery-hero__lead">
          Step onto the balcony. Watch clouds drift, light breathe, and the city soften in haze —
          not a photo gallery, a living window.
        </p>
      </section>

      <main className="gallery-grid">
        {featured && <SceneCard scene={featured} featured />}
        {rest.map((scene) => (
          <SceneCard key={scene.id} scene={scene} />
        ))}
      </main>

      <footer className="site-footer">
        <p>Pan, zoom, and drift inside each scene. Best experienced full screen on mobile.</p>
      </footer>
    </div>
  )
}
