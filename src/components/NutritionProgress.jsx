import {
  calcularPorcentaje,
  colorProgreso,
  mensajeProteina,
  mensajeCalorias,
} from '../utils/nutrition'

function ProgressBar({ label, actual, meta, unidad, color, mensaje }) {
  const pct = Math.min(calcularPorcentaje(actual, meta), 100)

  return (
    <div className="progress-item">
      <div className="progress-header">
        <span className="progress-label">{label}</span>
        <span className="progress-values">
          <strong>{Math.round(actual * 10) / 10}{unidad}</strong>
          {' '}/ {meta}{unidad}
        </span>
      </div>
      <div className="progress-bar-track">
        <div
          className={`progress-bar-fill ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className={`progress-mensaje ${color}`}>{mensaje}</p>
    </div>
  )
}

export default function NutritionProgress({ totales, metas }) {
  const { proteina: protTotal, calorias: calTotal } = totales
  const { proteina: protMeta, calorias: calMeta } = metas

  const pctProt = calcularPorcentaje(protTotal, protMeta)
  const pctCal = calcularPorcentaje(calTotal, calMeta)
  const colorProt = colorProgreso(pctProt)
  const colorCal = colorProgreso(pctCal)
  const ambosCompletos = pctProt >= 100 && pctCal >= 100

  return (
    <div className="card">
      <p className="card-title">Progreso de hoy</p>
      <div className="progress-section">
        <ProgressBar
          label="Proteína"
          actual={protTotal}
          meta={protMeta}
          unidad="g"
          color={colorProt}
          mensaje={mensajeProteina(protTotal, protMeta)}
        />
        <ProgressBar
          label="Calorías"
          actual={calTotal}
          meta={calMeta}
          unidad=" kcal"
          color={colorCal}
          mensaje={mensajeCalorias(calTotal, calMeta)}
        />
      </div>

      {ambosCompletos && (
        <div className="objetivo-cumplido-banner" style={{ marginTop: 14 }}>
          ¡Felicidades! Cumpliste todos tus objetivos del día 🎉
        </div>
      )}
    </div>
  )
}
