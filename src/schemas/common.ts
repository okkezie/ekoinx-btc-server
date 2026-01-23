export const responseSchema = {
  type: 'object',
  properties: {
    code: { type: 'number' },
    status: { type: 'string' },
    description: { type: 'string' },
    data: { type: 'object', nullable: true, additionalProperties: true }
  }
} as const;

export const errorSchema = {
  type: 'object',
  properties: {
    code: { type: 'number' },
    status: { type: 'string' },
    description: { type: 'string' },
    data: {
      type: 'object',
      nullable: true,
      additionalProperties: true,
      properties: {
        errors: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              field: { type: 'string' },
              message: { type: 'string' },
              keyword: { type: 'string' }
            }
          }
        }
      }
    }
  }
} as const;