export function createInMemoryPaymentRepository() {
  return {
    async createCheckout() {
      throw new Error('El pago online requiere conectar y configurar el backend.')
    },
  }
}
