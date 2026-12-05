function cloneUser(user) {
  const { id, name, email, phone, role, status, createdAt } = user
  return { id, name, email, phone, role, status, createdAt }
}

function createUniqueId(users) {
  let suffix = users.length + 1
  let id = `user-demo-${suffix}`
  while (users.some((user) => user.id === id)) {
    suffix += 1
    id = `user-demo-${suffix}`
  }
  return id
}

function ensureUniqueEmail(email, users, excludedId) {
  const normalizedEmail = email.trim().toLowerCase()
  const alreadyExists = users.some(
    (user) => user.id !== excludedId && user.email.toLowerCase() === normalizedEmail,
  )
  if (alreadyExists) throw new Error('Ya existe un usuario de demostración con ese correo.')
}

function validateRole(role) {
  if (!['administrator', 'seller', 'customer'].includes(role)) {
    throw new Error('Selecciona un rol válido para el usuario.')
  }
}

export function createInMemoryAdminUserRepository(initialUsers = []) {
  const users = initialUsers.map(cloneUser)

  return {
    async getAll() {
      return users.map(cloneUser)
    },
    async getById(id) {
      const user = users.find((item) => item.id === id)
      return user ? cloneUser(user) : null
    },
    async create(userData) {
      validateRole(userData.role)
      ensureUniqueEmail(userData.email, users)
      const user = {
        id: createUniqueId(users),
        name: userData.name.trim(),
        email: userData.email.trim().toLowerCase(),
        phone: userData.phone.trim(),
        role: userData.role,
        status: userData.status || 'Activo',
        createdAt: userData.createdAt || new Date().toISOString().slice(0, 10),
      }
      users.push(user)
      return cloneUser(user)
    },
    async update(id, updates) {
      const user = users.find((item) => item.id === id)
      if (!user) throw new Error('No se encontró el usuario que quieres editar.')
      validateRole(updates.role)
      ensureUniqueEmail(updates.email, users, id)
      Object.assign(user, {
        name: updates.name.trim(),
        email: updates.email.trim().toLowerCase(),
        phone: updates.phone.trim(),
        role: updates.role,
        status: updates.status,
      })
      return cloneUser(user)
    },
    async setStatus(id, isActive) {
      const user = users.find((item) => item.id === id)
      if (!user) throw new Error('No se encontró el usuario seleccionado.')
      user.status = isActive ? 'Activo' : 'Inactivo'
      return cloneUser(user)
    },
    async delete(id) {
      const index = users.findIndex((user) => user.id === id)
      if (index < 0) return false
      users.splice(index, 1)
      return true
    },
  }
}
