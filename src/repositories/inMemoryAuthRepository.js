function normalizeEmail(email) {
  return email.trim().toLowerCase()
}

function publicAccount(account) {
  const user = { ...account }
  delete user.password
  return user
}

function notifySessionChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('nailstudio:session-change'))
  }
}

export function createInMemoryAuthRepository() {
  const accounts = new Map()
  let currentUser = null
  let nextId = 1

  return {
    async register({ firstName, lastName, email, phone, run, birthDate, address, region, commune, password }) {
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
        run: run?.trim() || '',
        birthDate: birthDate || '',
        address: address?.trim() || '',
        region: region || '',
        commune: commune || '',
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
      notifySessionChange()
      return { ...currentUser }
    },
    async logout() {
      currentUser = null
      notifySessionChange()
    },
    async getSession() {
      return currentUser ? { ...currentUser } : null
    },
    async requestPasswordReset() {
      throw new Error('La recuperación requiere conectar el backend y configurar el correo de NailStudio.')
    },
    async resetPassword() {
      throw new Error('La recuperación requiere conectar el backend y configurar el correo de NailStudio.')
    },
  }
}
