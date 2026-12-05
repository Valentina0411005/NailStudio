function cloneProfile(profile) {
  return {
    ...profile,
    reservations: profile.reservations.map((reservation) => ({ ...reservation })),
  }
}

export function createInMemoryCustomerRepository(profile) {
  const demoProfile = cloneProfile(profile)

  return {
    async getDemoProfile() {
      return cloneProfile(demoProfile)
    },
  }
}
