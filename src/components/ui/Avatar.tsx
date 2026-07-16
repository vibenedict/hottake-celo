import Image from 'next/image'

interface AvatarProps {
  address?: string
  size?: number
  hasStory?: boolean
  className?: string
}

export function Avatar({ address, size = 32, hasStory = false, className = '' }: AvatarProps) {
  const seed = address ? address.slice(2, 10) : 'default'
  const avatarUrl = `https://api.dicebear.com/8.x/thumbs/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`

  const img = (
    <div
      className={`relative overflow-hidden rounded-full bg-gray-100 flex-shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src={avatarUrl}
        alt="Avatar"
        width={size}
        height={size}
        className="w-full h-full object-cover"
        unoptimized
      />
    </div>
  )

  if (hasStory) {
    return (
      <div
        className="flex-shrink-0 rounded-full flex items-center justify-center"
        style={{
          width: size + 6,
          height: size + 6,
          border: '2px solid var(--ht-coral)',
        }}
      >
        {img}
      </div>
    )
  }

  return img
}
