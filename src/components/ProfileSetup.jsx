import { useState } from 'react'
import { calcularMetas } from '../utils/nutrition'

export default function ProfileSetup({ onSave, existing }) {
  const [nombre, setNombre] = useState(existing?.nombre || '')
  const [peso, setPeso] = useState(existing?.pesoKg || '')
  const [semana, setSemana] = useState(existing?.semanaEmbarazo || 0)

  const metas = peso && semana ? calcularMetas(Number(peso), semana) : null
  const esEdicion = !!existing

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!peso || !semana) return
    onSave({
      nombre: nombre.trim() || 'Mi esposa',
      pesoKg: Number(peso),
      semanaEmbarazo: semana,
    })
  }

  const getTrimestre = (s) => {
    if (s <= 13) return 't1'
    if (s <= 26) return 't2'
    return 't3'
  }

  return (
    <div className="profile-screen">
      <div className="profile-logo">🤰</div>

      <div>
        <h1 className="profile-title">NutriEmbarazo</h1>
        <p className="profile-subtitle">
          {esEdicion
            ? 'Actualiza el perfil nutricional'
            : 'Seguimiento de nutrición durante el embarazo'}
        </p>
      </div>

      <form className="profile-form" onSubmit={handleSubmit}>
        {/* Nombre */}
        <div className="form-field">
          <label>Nombre (opcional)</label>
          <input
            type="text"
            className="form-input"
            placeholder="Nombre de mamá"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
        </div>

        {/* Peso */}
        <div className="form-field">
          <label>Peso actual (kg) *</label>
          <input
            type="number"
            className="form-input"
            placeholder="Ej: 65"
            value={peso}
            onChange={(e) => setPeso(e.target.value)}
            min="30"
            max="150"
            step="0.5"
            required
          />
        </div>

        {/* Semana de embarazo */}
        <div className="form-field">
          <label>
            Semana de embarazo * — Selecciona la semana {semana > 0 ? semana : ''}
            {semana > 0 && (
              <span style={{ marginLeft: 8, color: 'var(--primary)', fontWeight: 700 }}>
                ({semana <= 13 ? '1er' : semana <= 26 ? '2do' : '3er'} trimestre)
              </span>
            )}
          </label>

          <div className="week-selector">
            {Array.from({ length: 40 }, (_, i) => i + 1).map((s) => (
              <button
                key={s}
                type="button"
                className={`week-btn ${getTrimestre(s)} ${semana === s ? 'active' : ''}`}
                onClick={() => setSemana(s)}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="trimestre-leyenda">
            <div className="leyenda-item">
              <div className="leyenda-dot" style={{ background: '#FFD166' }} />
              <span>1er trimestre (1-13)</span>
            </div>
            <div className="leyenda-item">
              <div className="leyenda-dot" style={{ background: '#06D6A0' }} />
              <span>2do (14-26)</span>
            </div>
            <div className="leyenda-item">
              <div className="leyenda-dot" style={{ background: '#EF476F' }} />
              <span>3er (27-40)</span>
            </div>
          </div>
        </div>

        {/* Preview de metas */}
        {metas && (
          <div className="card" style={{ background: 'var(--bg2)' }}>
            <p className="card-title">Tus metas diarias estimadas</p>
            <div className="metas-resumen">
              <div className="meta-chip">
                <div className="meta-chip-value">{metas.proteina}g</div>
                <div className="meta-chip-label">Proteína</div>
              </div>
              <div className="meta-chip">
                <div className="meta-chip-value">{metas.calorias}</div>
                <div className="meta-chip-label">Calorías (kcal)</div>
              </div>
              <div className="meta-chip">
                <div className="meta-chip-value" style={{ fontSize: '0.9rem' }}>
                  {metas.trimestre.split(' ')[0]}
                </div>
                <div className="meta-chip-label">{metas.trimestre.split(' ').slice(1).join(' ')}</div>
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          className="btn-primary"
          disabled={!peso || !semana}
        >
          {esEdicion ? 'Guardar cambios' : 'Comenzar seguimiento'}
        </button>
      </form>
    </div>
  )
}
