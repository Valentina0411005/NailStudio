export function createService({
  id,
  name,
  description,
  fullDescription,
  durationMinutes,
  price,
  stock = 0,
  image,
  categoryId,
  categoryName,
  features = [],
  status = 'Disponible',
}) {
  if (!id || !name || !description || !fullDescription || !image || !categoryId || !categoryName) {
    throw new Error('Un servicio requiere identidad, descripciones, imagen y categoría.')
  }
  if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
    throw new Error('La duración del servicio debe ser un entero positivo.')
  }
  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) {
    throw new Error('El precio debe ser un número positivo.')
  }
  if (!Number.isInteger(stock) || stock < 0) {
    throw new Error('Los cupos disponibles deben ser un entero no negativo.')
  }
  if (!Array.isArray(features)) {
    throw new Error('Las características del servicio deben ser una lista.')
  }

  return {
    id,
    name,
    description,
    fullDescription,
    durationMinutes,
    price,
    stock,
    image,
    categoryId,
    categoryName,
    features: [...features],
    status,
  }
}
