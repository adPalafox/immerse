import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { GalleryPage } from './pages/GalleryPage'
import { ManagePage } from './pages/ManagePage'
import { ScenePage } from './pages/ScenePage'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<GalleryPage />} />
        <Route path="/scene/:id" element={<ScenePage />} />
        <Route path="/manage" element={<ManagePage />} />
      </Routes>
    </BrowserRouter>
  )
}
