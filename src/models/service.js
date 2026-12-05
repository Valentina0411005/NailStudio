export function createService({ id, name, description, durationMinutes, price }) {
  if (!id || !name || !description) {
    throw new Error('Un servicio requiere id, nombre y descripción.')
  }
  if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
    throw new Error('La duración del servicio debe ser un entero positivo.')
  }
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    throw new Error('El precio del servicio debe ser un número no negativo.')
  }

  return { id, name, description, durationMinutes, price }
}
