'use client'

interface Props {
  name: string | null
  email: string
  size?: 'sm' | 'md' | 'lg'
}

const sizeMap = {
  sm: 'w-8 h-8 text-[10px]',
  md: 'w-9 h-9 text-xs',
  lg: 'w-10 h-10 text-sm',
}

export default function UserAvatar({ name, email, size = 'md' }: Props) {
  const initials = (name || email)
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const colors = ['#D18A9E', '#8B7CB3', '#2A8B7A', '#B8860B', '#C94A4A', '#5C8BD1']
  const color = colors[email.charCodeAt(0) % colors.length]

  return (
    <div
      className={`${sizeMap[size]} rounded-full flex items-center justify-center text-white font-bold shrink-0`}
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  )
}
