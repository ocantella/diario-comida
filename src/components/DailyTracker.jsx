import { useState, useCallback } from 'react'
import {
  calcularMetas,
  calcularTotales,
  fechaKey,
  fechaDisplay,
  navegarFecha,
} from '../utils/nutrition'
import { CATEGORIAS } from '../data/foods'
import NutritionProgress from './NutritionProgress'
import FoodSelector from './FoodSelector'

const EMOJI_CATEGORIA = {
  [CATEGORIAS.CARNES]: '🍗',
  [CATEGORIAS.PESCADOS]: '🐟',
  [CATEGORIAS.HUEVOS_LACTEOS]: '🥚',
  [CATEGORIAS.LEGUMINOSAS]: '🫘',
  [CATEGORIAS.FRUTOS_SECOS]: '🥜',
  [CATEGORIAS.GRANOS]: '🌾',
  [CATEGORIAS.VERDURAS]: '🥦',
  [CATEGORIAS.FRUTAS]: '🍎',
  [CATEGORIAS.BATIDO]: '🥤',
  [CATEGORIAS.PERSONALIZADO]: '✏️',
}

function loadDayLog(dateStr) {
  try {
    const raw = localStorage.getItem(`dailyLog_${dateStr}`)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveDayLog(dateStr, items) {
  localStorage.setItem(`dailyLog_${dateStr}`, JSON.stringify(items))
}

export default function DailyTracker({ profile }) {
  const todayStr = fechaKey()
  const [fechaActual, setFechaActual] = useState(todayStr)
  const [log, setLog] = useState(() => loadDayLog(todayStr))
  const [showSelector, setShowSelector] = useState(false)

  const metas = calcularMetas(profile.pesoKg, profile.semanaEmbarazo)
  const totales = calcularTotales(log)

  const cambiarFecha = useCallback(
    (delta) => {
      const nueva = navegarFecha(fechaActual, delta)
      if (nueva > todayStr) return // No permitir fechas futuras
      setFechaActual(nueva)
      setLog(loadDayLog(nueva))
    },
    [fechaActual, todayStr]
  )

  const agregarAlimento = useCallback(
    (item) => {
      const nuevos = [...log, item]
      setLog(nuevos)
      saveDayLog(fechaActual, nuevos)
    },
    [log, fechaActual]
  )

  const eliminarAlimento = useCallback(
    (itemId) => {
      const nuevos = log.filter((i) => i.id !== itemId)
      setLog(nuevos)
      saveDayLog(fechaActual, nuevos)
    },
    [log, fechaActual]
  )

  return (
    <>
      <div className="main-content">
        {/* Navegación de fecha */}
        <div className="date-nav">
          <button
            className="btn-nav"
            onClick={() => cambiarFecha(-1)}
            aria-label="Día anterior"
          >
            ←
          </button>
          <span className="date-nav-label">{fechaDisplay(fechaActual)}</span>
          <button
            className="btn-nav"
            onClick={() => cambiarFecha(1)}
            disabled={fechaActual >= todayStr}
            aria-label="Día siguiente"
          >
            →
          </button>
        </div>

        {/* Metas del día */}
        <div className="card" style={{ paddingBottom: 14 }}>
          <p className="card-title">Metas diarias · {metas.trimestre}</p>
          <div className="metas-resumen">
            <div className="meta-chip">
              <div className="meta-chip-value">{metas.proteina}g</div>
              <div className="meta-chip-label">Proteína</div>
            </div>
            <div className="meta-chip">
              <div className="meta-chip-value">{metas.calorias}</div>
              <div className="meta-chip-label">Calorías</div>
            </div>
            <div className="meta-chip">
              <div className="meta-chip-value">{profile.pesoKg}kg</div>
              <div className="meta-chip-label">Peso actual</div>
            </div>
          </div>
        </div>

        {/* Progreso nutricional */}
        <NutritionProgress totales={totales} metas={metas} />

        {/* Log de alimentos */}
        <div className="card">
          <p className="card-title">
            Alimentos registrados
            {log.length > 0 && (
              <span style={{ marginLeft: 6, color: 'var(--primary)' }}>({log.length})</span>
            )}
          </p>

          {log.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🍽️</div>
              <p>
                Aún no hay alimentos registrados para {fechaDisplay(fechaActual).toLowerCase()}.
                <br />
                Toca el botón <strong>+</strong> para agregar.
              </p>
            </div>
          ) : (
            <div className="food-list">
              {log.map((item) => (
                <div key={item.id} className="food-item">
                  <div className="food-item-icon">
                    {EMOJI_CATEGORIA[item.categoria] || '🍽️'}
                  </div>
                  <div className="food-item-info">
                    <div className="food-item-name">{item.nombre}</div>
                    <div className="food-item-detail">
                      {item.cantidadG} {item.unidad || 'g'}
                    </div>
                  </div>
                  <div className="food-item-nutrients">
                    <div className="food-item-protein">{item.proteina}g prot</div>
                    <div className="food-item-cal">{item.calorias} kcal</div>
                  </div>
                  <button
                    className="btn-delete"
                    onClick={() => eliminarAlimento(item.id)}
                    aria-label={`Eliminar ${item.nombre}`}
                  >
                    🗑️
                  </button>
                </div>
              ))}

              {/* Totales del día */}
              <div
                style={{
                  marginTop: 8,
                  padding: '10px 12px',
                  background: 'var(--bg2)',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  TOTAL DEL DÍA
                </span>
                <div style={{ display: 'flex', gap: 16 }}>
                  <span style={{ fontWeight: 800, color: 'var(--primary)' }}>
                    {Math.round(totales.proteina * 10) / 10}g prot
                  </span>
                  <span style={{ fontWeight: 800, color: 'var(--accent-dark)' }}>
                    {totales.calorias} kcal
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Botón flotante para agregar */}
      <button
        className="fab"
        onClick={() => setShowSelector(true)}
        aria-label="Agregar alimento"
        title="Agregar alimento"
      >
        +
      </button>

      {/* Modal selector de alimentos */}
      {showSelector && (
        <FoodSelector
          onAgregar={agregarAlimento}
          onCerrar={() => setShowSelector(false)}
        />
      )}
    </>
  )
}
