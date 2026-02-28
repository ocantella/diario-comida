import { useState } from 'react'
import './App.css'
import ProfileSetup from './components/ProfileSetup'
import DailyTracker from './components/DailyTracker'

function loadProfile() {
  try {
    const raw = localStorage.getItem('pregnancyProfile')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveProfile(profileData) {
  localStorage.setItem('pregnancyProfile', JSON.stringify(profileData))
}

export default function App() {
  const [profile, setProfile] = useState(() => loadProfile())
  const [editandoPerfil, setEditandoPerfil] = useState(false)

  const handleSaveProfile = (data) => {
    saveProfile(data)
    setProfile(data)
    setEditandoPerfil(false)
  }

  // Sin perfil → pantalla de configuración inicial
  if (!profile || editandoPerfil) {
    return (
      <div className="app-shell">
        <ProfileSetup
          onSave={handleSaveProfile}
          existing={editandoPerfil ? profile : null}
        />
      </div>
    )
  }

  // Con perfil → tracker principal
  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>🤰 NutriEmbarazo</h1>
          <div className="header-subtitle">
            {profile.nombre} · Semana {profile.semanaEmbarazo}
          </div>
        </div>
        <div className="header-actions">
          <button
            className="btn-icon"
            onClick={() => setEditandoPerfil(true)}
            title="Editar perfil"
            aria-label="Editar perfil"
          >
            ⚙️
          </button>
        </div>
      </header>

      <DailyTracker profile={profile} />
    </div>
  )
}
