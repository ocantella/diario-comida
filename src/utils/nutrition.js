/**
 * Calcula los requerimientos nutricionales diarios para una embarazada.
 * Basado en recomendaciones del Institute of Medicine (IOM) y OMS.
 *
 * @param {number} pesoKg - Peso actual en kilogramos
 * @param {number} semanaEmbarazo - Semana de embarazo (1-40)
 * @returns {{ proteina: number, calorias: number, trimestre: string }}
 */
export function calcularMetas(pesoKg, semanaEmbarazo) {
  const semana = Math.max(1, Math.min(40, semanaEmbarazo))
  const peso = Math.max(30, Math.min(150, pesoKg))

  let trimestre, adicionCalorias, proteinaMeta

  if (semana <= 13) {
    trimestre = 'Primer trimestre'
    adicionCalorias = 0
    // T1: mínimo 71g o 1.1g/kg (lo que sea mayor)
    proteinaMeta = Math.max(Math.round(peso * 1.1), 71)
  } else if (semana <= 26) {
    trimestre = 'Segundo trimestre'
    adicionCalorias = 300
    // T2: mínimo 75g o 1.1g/kg
    proteinaMeta = Math.max(Math.round(peso * 1.1), 75)
  } else {
    trimestre = 'Tercer trimestre'
    adicionCalorias = 450
    // T3: mínimo 80g o 1.2g/kg (mayor demanda)
    proteinaMeta = Math.max(Math.round(peso * 1.2), 80)
  }

  // Calorías base estimadas (actividad leve: peso × 30)
  const caloriasBase = peso * 30
  const caloriasMeta = Math.max(Math.round(caloriasBase + adicionCalorias), 1800)

  return {
    proteina: proteinaMeta,
    calorias: caloriasMeta,
    trimestre,
  }
}

/**
 * Calcula los totales nutricionales de una lista de alimentos registrados.
 * @param {Array} items - Lista de alimentos del log del día
 * @returns {{ proteina: number, calorias: number }}
 */
export function calcularTotales(items) {
  if (!items || items.length === 0) return { proteina: 0, calorias: 0 }
  return items.reduce(
    (acc, item) => ({
      proteina: acc.proteina + (item.proteina || 0),
      calorias: acc.calorias + (item.calorias || 0),
    }),
    { proteina: 0, calorias: 0 }
  )
}

/**
 * Calcula el porcentaje de cumplimiento (0-100+).
 */
export function calcularPorcentaje(actual, meta) {
  if (!meta || meta === 0) return 0
  return Math.round((actual / meta) * 100)
}

/**
 * Determina el color de la barra de progreso según el porcentaje.
 */
export function colorProgreso(porcentaje) {
  if (porcentaje >= 100) return 'verde'
  if (porcentaje >= 60) return 'naranja'
  return 'rojo'
}

/**
 * Genera un mensaje de estado para proteína.
 */
export function mensajeProteina(actual, meta) {
  const faltante = Math.round(meta - actual)
  if (faltante <= 0) {
    const extra = Math.round(actual - meta)
    if (extra === 0) return '¡Objetivo de proteína alcanzado!'
    return `¡Objetivo cumplido! +${extra}g extra`
  }
  return `Te faltan ${faltante}g de proteína`
}

/**
 * Genera un mensaje de estado para calorías.
 */
export function mensajeCalorias(actual, meta) {
  const faltante = Math.round(meta - actual)
  if (faltante <= 0) {
    const extra = Math.round(actual - meta)
    if (extra === 0) return '¡Objetivo de calorías alcanzado!'
    return `¡Objetivo cumplido! +${extra} kcal extra`
  }
  return `Te faltan ${faltante} kcal`
}

/**
 * Calcula los nutrientes de una porción de un alimento de la base de datos.
 * @param {object} alimento - Objeto de la base de datos
 * @param {number} cantidadG - Cantidad en gramos
 */
export function calcularAporte(alimento, cantidadG) {
  const factor = cantidadG / 100
  return {
    proteina: Math.round((alimento.proteina_100g * factor) * 10) / 10,
    calorias: Math.round(alimento.calorias_100g * factor),
  }
}

/**
 * Formatea la fecha como clave para localStorage (YYYY-MM-DD).
 */
export function fechaKey(date = new Date()) {
  return date.toISOString().split('T')[0]
}

/**
 * Formatea la fecha para mostrar al usuario.
 */
export function fechaDisplay(dateStr) {
  const hoy = fechaKey()
  const ayer = fechaKey(new Date(Date.now() - 86400000))

  if (dateStr === hoy) return 'Hoy'
  if (dateStr === ayer) return 'Ayer'

  const [year, month, day] = dateStr.split('-')
  const date = new Date(year, month - 1, day)
  return date.toLocaleDateString('es-MX', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

/**
 * Navega al día anterior o siguiente.
 * @param {string} dateStr - Fecha actual en formato YYYY-MM-DD
 * @param {number} delta - -1 para anterior, +1 para siguiente
 */
export function navegarFecha(dateStr, delta) {
  const [year, month, day] = dateStr.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + delta)
  return fechaKey(date)
}
