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
  }
}
