// components/LogoImage.tsx
'use client'

import { useState } from "react"

export default function LogoImage({
  src,
  alt,
  className,
}: {
  src: string
  alt: string
  className?: string
}) {
  const [imgSrc, setImgSrc] = useState(src)

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (imgSrc !== "/placeholder.svg") {
          setImgSrc("/placeholder.svg")
        } else {
          setImgSrc("") // hide image if placeholder also fails
        }
      }}
    />
  )
}
