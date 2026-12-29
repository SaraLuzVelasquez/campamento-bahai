import React, { Suspense, lazy } from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'

// /inscripcion es la página de familias (móvil); el resto es la app de organizadores.
const App = lazy(() => import('./Organizadores.jsx'))
const Inscripcion = lazy(() => import('./Inscripcion.jsx'))
const esInscripcion = /^\/inscripcion\/?$/.test(window.location.pathname)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Suspense fallback={null}>{esInscripcion ? <Inscripcion /> : <App />}</Suspense>
  </React.StrictMode>
)
