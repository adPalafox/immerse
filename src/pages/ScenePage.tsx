import { useNavigate, useParams } from 'react-router-dom'
import { ImmersiveViewer } from '../components/viewer/ImmersiveViewer'
import { getAdjacentScenes, getSceneById } from '../lib/sceneStore'

export function ScenePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  if (!id) {
    return <MissingScene />
  }

  const scene = getSceneById(id)
  if (!scene) {
    return <MissingScene />
  }

  const { prev, next } = getAdjacentScenes(id)

  return (
    <ImmersiveViewer
      scene={scene}
      onPrev={prev ? () => navigate(`/scene/${prev.id}`) : undefined}
      onNext={next ? () => navigate(`/scene/${next.id}`) : undefined}
    />
  )
}

function MissingScene() {
  return (
    <div className="page missing-page">
      <h1>Scene not found</h1>
      <p>This view may have been removed or the link is incorrect.</p>
      <a href="/">Return to gallery</a>
    </div>
  )
}
