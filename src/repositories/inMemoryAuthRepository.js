function normalizeEmail(email) {
  return email.trim().toLowerCase()
}

function publicAccount(account) {
  const user = { ...account }
  delete user.password
  return user
}

export function createInMemoryAuthRepository() {
  const accounts = new Map()
  let currentUser = null
  let nextId = 1

  return {
    async register({ firstName, lastName, email, phone, password }) {
      const normalizedEmail = normalizeEmail(email)
      if (accounts.has(normalizedEmail)) {
        throw new Error('Ya existe una cuenta con ese correo.')
      }

      const account = {
        id: `demo-customer-${nextId++}`,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        fullName: `${firstName.trim()} ${lastName.trim()}`,
        email: normalizedEmail,
        phone: phone.trim(),
        role: 'customer',
        password,
      }
      accounts.set(normalizedEmail, account)
      return publicAccount(account)
    },
    async login({ email, password }) {
      const account = accounts.get(normalizeEmail(email))
      if (!account || account.password !== password) {
        throw new Error('Correo o contraseña incorrectos.')
      }

      currentUser = publicAccount(account)
      return { ...currentUser }
    },
    async continueWithGoogle() {
      throw new Error('La autenticación con Google requiere el contrato del backend.')
    },
    async logout() {
      currentUser = null
    },
    async getSession() {
      return currentUser ? { ...currentUser } : null
    },
    async requestPasswordRecovery() {
      throw new Error('La recuperación por correo requiere conectar y configurar el backend.')
    },
    async resetPassword() {
      throw new Error('El cambio de contraseña requiere conectar y configurar el backend.')
    },
  }
}
