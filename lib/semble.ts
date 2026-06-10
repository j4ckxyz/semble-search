import { createSembleClient } from '@semble.so/api'

export function getSembleClient(apiKey: string) {
  return createSembleClient({ apiKey })
}
