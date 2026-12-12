export function createInMemoryContactRepository() {
  const submissions = []

  return {
    async submit(message) {
      const requiredFields = ['name', 'email', 'phone', 'subject', 'message']
      const missingField = requiredFields.find((field) => !message[field]?.trim())
      if (missingField) {
        throw new Error(`El campo ${missingField} es obligatorio.`)
      }

      const submission = {
        ...message,
        id: `contact-${submissions.length + 1}`,
        status: 'Recibido en demostración local',
        submittedAt: new Date().toISOString(),
      }
      submissions.push(submission)
      return { ...submission }
    },
    async getSubmissions() {
      return submissions.map((submission) => ({ ...submission }))
    },
  }
}
