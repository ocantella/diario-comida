import { useState, useMemo } from 'react'
import { FOODS, CATEGORIAS, buscarAlimentos, PORCIONES_RAPIDAS } from '../data/foods'
import { calcularAporte } from '../utils/nutrition'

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

// --- Tab: Buscar alimento de la BD ---
function TabBuscar({ onAgregar }) {
  const [query, setQuery] = useState('')
  const [seleccionado, setSeleccionado] = useState(null)
  const [cantidad, setCantidad] = useState(100)

  const resultados = useMemo(() => buscarAlimentos(query), [query])

  // Agrupar por categoría
  const agrupados = useMemo(() => {
    const map = {}
    resultados.forEach((f) => {
      if (!map[f.categoria]) map[f.categoria] = []
      map[f.categoria].push(f)
    })
    return map
  }, [resultados])

  const aporte = seleccionado ? calcularAporte(seleccionado, cantidad) : null

  const handleAgregar = () => {
    if (!seleccionado || !cantidad) return
    const item = {
      id: `${seleccionado.id}_${Date.now()}`,
      nombre: seleccionado.nombre,
      categoria: seleccionado.categoria,
      cantidadG: cantidad,
      unidad: seleccionado.unidad || 'g',
      proteina: aporte.proteina,
      calorias: aporte.calorias,
    }
    onAgregar(item)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Buscador */}
      <div className="search-box">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Buscar alimento..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setSeleccionado(null)
          }}
          autoFocus
        />
        {query && (
          <button
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            onClick={() => { setQuery(''); setSeleccionado(null) }}
          >
            ✕
          </button>
        )}
      </div>

      {/* Lista de resultados */}
      {!seleccionado && (
        <div style={{ maxHeight: 280, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {Object.entries(agrupados).map(([cat, items]) => (
            <div key={cat}>
              <div className="categoria-label">
                {EMOJI_CATEGORIA[cat] || '🍽️'} {cat}
              </div>
              {items.map((f) => (
                <div
                  key={f.id}
                  className={`food-option ${seleccionado?.id === f.id ? 'selected' : ''}`}
                  onClick={() => {
                    setSeleccionado(f)
                    setCantidad(f.porcion_comun || 100)
                  }}
                >
                  <span style={{ fontSize: '1.2rem' }}>{EMOJI_CATEGORIA[f.categoria] || '🍽️'}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="food-option-name">{f.nombre}</div>
                    {f.nota && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{f.nota}</div>
                    )}
                  </div>
                  <div className="food-option-macros">
                    <div className="food-option-protein">{f.proteina_100g}g prot</div>
                    <div>{f.calorias_100g} kcal</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>por 100{f.unidad || 'g'}</div>
                  </div>
                </div>
              ))}
            </div>
          ))}
          {resultados.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px', fontSize: '0.9rem' }}>
              No se encontró "{query}". Usa la pestaña "Personalizado".
            </p>
          )}
        </div>
      )}

      {/* Selector de cantidad */}
      {seleccionado && (
        <div className="cantidad-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>
              {EMOJI_CATEGORIA[seleccionado.categoria] || '🍽️'} {seleccionado.nombre}
            </h3>
            <button
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.85rem' }}
              onClick={() => setSeleccionado(null)}
            >
              ← Cambiar
            </button>
          </div>

          <div className="cantidad-input-row">
            <input
              type="number"
              className="input-num"
              value={cantidad}
              min="1"
              max="2000"
              onChange={(e) => setCantidad(Math.max(1, Number(e.target.value)))}
            />
            <span className="unidad-label">{seleccionado.unidad || 'gramos'}</span>
          </div>

          <div className="porciones-rapidas">
            {PORCIONES_RAPIDAS.map((p) => (
              <button
                key={p}
                className={`porcion-chip ${cantidad === p ? 'active' : ''}`}
                onClick={() => setCantidad(p)}
              >
                {p}{seleccionado.unidad || 'g'}
              </button>
            ))}
            {seleccionado.porcion_comun && !PORCIONES_RAPIDAS.includes(seleccionado.porcion_comun) && (
              <button
                className={`porcion-chip ${cantidad === seleccionado.porcion_comun ? 'active' : ''}`}
                onClick={() => setCantidad(seleccionado.porcion_comun)}
              >
                {seleccionado.porcion_comun}{seleccionado.unidad || 'g'} ★
              </button>
            )}
          </div>

          {aporte && (
            <div className="preview-aporte">
              <div className="aporte-chip">
                <div className="aporte-chip-value">{aporte.proteina}g</div>
                <div className="aporte-chip-label">Proteína</div>
              </div>
              <div className="aporte-chip">
                <div className="aporte-chip-value">{aporte.calorias}</div>
                <div className="aporte-chip-label">Calorías</div>
              </div>
            </div>
          )}

          <button
            className="btn-primary"
            onClick={handleAgregar}
            disabled={!cantidad || cantidad < 1}
          >
            Agregar al registro
          </button>
        </div>
      )}
    </div>
  )
}

// --- Tab: Batido de proteína ---
function TabBatido({ onAgregar }) {
  const [nombre, setNombre] = useState('Batido de proteína')
  const [proteina, setProteina] = useState('')
  const [calorias, setCalorias] = useState('')
  const [porciones, setPorciones] = useState(1)

  const protTotal = Math.round((Number(proteina) || 0) * porciones * 10) / 10
  const calTotal = Math.round((Number(calorias) || 0) * porciones)

  const handleAgregar = () => {
    if (!proteina) return
    const item = {
      id: `batido_${Date.now()}`,
      nombre: `${nombre} (×${porciones})`,
      categoria: CATEGORIAS.BATIDO,
      cantidadG: porciones,
      unidad: 'porción',
      proteina: protTotal,
      calorias: calTotal,
    }
    onAgregar(item)
  }

  return (
    <div className="custom-form">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <span style={{ fontSize: '2rem' }}>🥤</span>
        <div>
          <p style={{ fontWeight: 700, fontSize: '0.9rem' }}>Batido de proteína</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Ingresa los datos de la etiqueta de tu producto
          </p>
        </div>
      </div>

      <div className="form-field">
        <label>Nombre del batido</label>
        <input
          type="text"
          className="form-input"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej: Whey Protein Chocolate"
        />
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <div className="form-field" style={{ flex: 1 }}>
          <label>Proteína por porción (g) *</label>
          <input
            type="number"
            className="form-input"
            value={proteina}
            onChange={(e) => setProteina(e.target.value)}
            placeholder="25"
            min="0"
            max="100"
          />
        </div>
        <div className="form-field" style={{ flex: 1 }}>
          <label>Calorías por porción</label>
          <input
            type="number"
            className="form-input"
            value={calorias}
            onChange={(e) => setCalorias(e.target.value)}
            placeholder="120"
            min="0"
          />
        </div>
      </div>

      <div className="form-field">
        <label>Número de porciones</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: 40, padding: '8px' }}
            onClick={() => setPorciones(Math.max(0.5, porciones - 0.5))}
          >−</button>
          <span style={{ fontWeight: 700, fontSize: '1.1rem', minWidth: 30, textAlign: 'center' }}>{porciones}</span>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: 40, padding: '8px' }}
            onClick={() => setPorciones(porciones + 0.5)}
          >+</button>
        </div>
      </div>

      {proteina && (
        <div className="preview-aporte">
          <div className="aporte-chip">
            <div className="aporte-chip-value">{protTotal}g</div>
            <div className="aporte-chip-label">Proteína total</div>
          </div>
          <div className="aporte-chip">
            <div className="aporte-chip-value">{calTotal}</div>
            <div className="aporte-chip-label">Calorías totales</div>
          </div>
        </div>
      )}

      <button
        className="btn-primary"
        onClick={handleAgregar}
        disabled={!proteina}
      >
        Agregar batido
      </button>
    </div>
  )
}

// --- Tab: Alimento personalizado ---
function TabPersonalizado({ onAgregar }) {
  const [nombre, setNombre] = useState('')
  const [proteina, setProteina] = useState('')
  const [calorias, setCalorias] = useState('')
  const [cantidad, setCantidad] = useState(100)
  const [unidad, setUnidad] = useState('g')

  const handleAgregar = () => {
    if (!nombre || !cantidad) return
    const item = {
      id: `custom_${Date.now()}`,
      nombre,
      categoria: CATEGORIAS.PERSONALIZADO,
      cantidadG: cantidad,
      unidad,
      proteina: Math.round((Number(proteina) || 0) * 10) / 10,
      calorias: Math.round(Number(calorias) || 0),
    }
    onAgregar(item)
  }

  return (
    <div className="custom-form">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <span style={{ fontSize: '2rem' }}>✏️</span>
        <div>
          <p style={{ fontWeight: 700, fontSize: '0.9rem' }}>Alimento personalizado</p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Ingresa el nombre y los macros directamente
          </p>
        </div>
      </div>

      <div className="form-field">
        <label>Nombre del alimento *</label>
        <input
          type="text"
          className="form-input"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej: Licuado de mamá"
          required
        />
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <div className="form-field" style={{ flex: 1 }}>
          <label>Proteína (g) *</label>
          <input
            type="number"
            className="form-input"
            value={proteina}
            onChange={(e) => setProteina(e.target.value)}
            placeholder="0"
            min="0"
          />
        </div>
        <div className="form-field" style={{ flex: 1 }}>
          <label>Calorías (kcal)</label>
          <input
            type="number"
            className="form-input"
            value={calorias}
            onChange={(e) => setCalorias(e.target.value)}
            placeholder="0"
            min="0"
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <div className="form-field" style={{ flex: 2 }}>
          <label>Cantidad</label>
          <input
            type="number"
            className="form-input"
            value={cantidad}
            onChange={(e) => setCantidad(Number(e.target.value))}
            placeholder="100"
            min="1"
          />
        </div>
        <div className="form-field" style={{ flex: 1 }}>
          <label>Unidad</label>
          <select
            className="form-input"
            value={unidad}
            onChange={(e) => setUnidad(e.target.value)}
          >
            <option value="g">g</option>
            <option value="ml">ml</option>
            <option value="pza">pza</option>
            <option value="taza">taza</option>
            <option value="porción">porción</option>
          </select>
        </div>
      </div>

      <button
        className="btn-primary"
        onClick={handleAgregar}
        disabled={!nombre}
      >
        Agregar alimento
      </button>
    </div>
  )
}

// --- Componente principal del modal ---
export default function FoodSelector({ onAgregar, onCerrar }) {
  const [tab, setTab] = useState('buscar')

  const handleAgregar = (item) => {
    onAgregar(item)
    onCerrar()
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="modal-sheet">
        <div className="modal-handle" />
        <div className="modal-header">
          <h2>Agregar alimento</h2>
          <button className="btn-close" onClick={onCerrar}>✕</button>
        </div>

        <div className="modal-body">
          {/* Tabs */}
          <div className="modal-tabs">
            <button
              className={`tab-btn ${tab === 'buscar' ? 'active' : ''}`}
              onClick={() => setTab('buscar')}
            >
              🔍 Buscar
            </button>
            <button
              className={`tab-btn ${tab === 'batido' ? 'active' : ''}`}
              onClick={() => setTab('batido')}
            >
              🥤 Batido
            </button>
            <button
              className={`tab-btn ${tab === 'personalizado' ? 'active' : ''}`}
              onClick={() => setTab('personalizado')}
            >
              ✏️ Personal.
            </button>
          </div>

          {tab === 'buscar' && <TabBuscar onAgregar={handleAgregar} />}
          {tab === 'batido' && <TabBatido onAgregar={handleAgregar} />}
          {tab === 'personalizado' && <TabPersonalizado onAgregar={handleAgregar} />}
        </div>
      </div>
    </div>
  )
}
