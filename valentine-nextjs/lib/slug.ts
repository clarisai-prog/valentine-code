import { customAlphabet } from 'nanoid'

const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 6)

function sanitize(name: string, maxLen = 8): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')
    .slice(0, maxLen) || 'x'
}

export function generateSlug(senderName: string, recipientName: string): string {
  return `${sanitize(senderName)}-${sanitize(recipientName)}-${nanoid()}`
}

export function generateFreshSlug(senderName: string, recipientName: string): string {
  // For retry on duplicate key — generates a new unique suffix
  return `${sanitize(senderName)}-${sanitize(recipientName)}-${nanoid()}-${nanoid().slice(0, 3)}`
}
