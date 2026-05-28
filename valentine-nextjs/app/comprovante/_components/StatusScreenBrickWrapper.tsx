'use client'

import dynamic from 'next/dynamic'

const StatusScreenBrick = dynamic(
  () => import('./StatusScreenBrick'),
  { ssr: false }
)

interface Props {
  paymentId: string
  publicKey: string
}

export default function StatusScreenBrickWrapper({ paymentId, publicKey }: Props) {
  return <StatusScreenBrick paymentId={paymentId} publicKey={publicKey} />
}
