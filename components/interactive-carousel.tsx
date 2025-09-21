"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { getActiveCarouselSlides } from "@/lib/data-storage"

interface CarouselSlideDisplay {
  id: string
  title: string
  subtitle: string
  description: string
  image_url: string
  cta_text: string
  cta_link: string
  order: number
}

const defaultSlides: CarouselSlideDisplay[] = [
  {
    id: "default-1",
    title: "Transforming Lives Through Clean Water",
    subtitle: "Clean Water Initiative",
    description:
      "Our water initiative has provided clean drinking water to over 10,000 families across rural Nigeria, reducing waterborne diseases by 85% in participating communities.",
    image_url: "/clean-water-well-in-african-village.png",
    cta_text: "Support Clean Water",
    cta_link: "/projects",
    order: 1,
  },
  {
    id: "default-2",
    title: "Education Opens Doors to the Future",
    subtitle: "Education Program",
    description:
      "Through our education programs, we've built 25 schools and provided scholarships to 500+ children, giving them the tools they need to break the cycle of poverty.",
    image_url: "/classroom-learning.png",
    cta_text: "Fund Education",
    cta_link: "/projects",
    order: 2,
  },
]

export function InteractiveCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const [slides, setSlides] = useState<CarouselSlideDisplay[]>(defaultSlides)

  const loadSlides = useCallback(() => {
    const adminSlides = getActiveCarouselSlides()
    if (adminSlides.length > 0) {
      setSlides(adminSlides)
    } else {
      setSlides(defaultSlides)
    }
  }, [])

  useEffect(() => {
    loadSlides()

    const handleStorageChange = (e: CustomEvent) => {
      if (e.detail.key === "carousel_slides") {
        loadSlides()
      }
    }

    window.addEventListener("localStorageChange", handleStorageChange as EventListener)
    return () => window.removeEventListener("localStorageChange", handleStorageChange as EventListener)
  }, [loadSlides])

  useEffect(() => {
    if (!isAutoPlaying || slides.length === 0) return

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [isAutoPlaying, slides.length])

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
    setIsAutoPlaying(false)
  }, [slides.length])

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
    setIsAutoPlaying(false)
  }, [slides.length])

  const goToSlide = useCallback((index: number) => {
    setCurrentSlide(index)
    setIsAutoPlaying(false)
  }, [])

  if (slides.length === 0) {
    return (
      <div className="relative w-full h-[700px] overflow-hidden rounded-lg bg-muted flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-2xl font-semibold mb-2">No slides available</h3>
          <p className="text-base text-muted-foreground">Admin can add slides from the admin panel.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-[700px] overflow-hidden rounded-lg group">
      {/* Slides */}
      <div className="relative w-full h-full">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-all duration-700 ease-in-out ${
              index === currentSlide
                ? "opacity-100 translate-x-0"
                : index < currentSlide
                  ? "opacity-0 -translate-x-full"
                  : "opacity-0 translate-x-full"
            }`}
          >
            {/* Background Image */}
            <div className="absolute inset-0">
              <Image
                src={slide.image_url && slide.image_url.trim() !== "" ? slide.image_url : "/placeholder.svg"}
                alt={slide.title}
                fill
                className="object-cover image-render-crisp"
                style={{
                  imageRendering: "crisp-edges",
                  filter: "brightness(1.1) contrast(1.05) saturate(1.1)",
                }}
                priority={index === 0}
                quality={100}
                sizes="100vw"
                unoptimized={false}
              />
              <div className="absolute inset-0 glass-overlay" />
            </div>

            {/* Content Overlay */}
            <div className="relative h-full flex items-center">
              <div className="container px-6 mx-auto">
                <div className="max-w-2xl">
                  <div className="glass-card p-8 rounded-xl space-y-6 transform transition-all duration-700 delay-300">
                    {slide.subtitle && (
                      <div className="inline-flex items-center space-x-2 bg-primary/20 backdrop-blur-sm rounded-full px-4 py-2">
                        <span className="text-sm font-medium text-primary">{slide.subtitle}</span>
                      </div>
                    )}

                    <h2 className="text-5xl font-bold text-balance leading-tight">{slide.title}</h2>

                    <p className="text-xl text-muted-foreground text-balance leading-relaxed">{slide.description}</p>

                    <Button size="lg" className="group/btn" asChild>
  <Link href={slide.cta_link || '#'}>
    <span className="text-base">{slide.cta_text || 'Learn More'}</span>
    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
  </Link>
</Button>

                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute left-4 top-1/2 -translate-y-1/2 glass-card hover:bg-primary/20 opacity-0 group-hover:opacity-100 transition-all duration-300 h-10 w-10"
        onClick={prevSlide}
      >
        <ChevronLeft className="h-6 w-6" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className="absolute right-4 top-1/2 -translate-y-1/2 glass-card hover:bg-primary/20 opacity-0 group-hover:opacity-100 transition-all duration-300 h-10 w-10"
        onClick={nextSlide}
      >
        <ChevronRight className="h-6 w-6" />
      </Button>

      {/* Pagination Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-3">
        {slides.map((_, index) => (
          <button
            key={index}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentSlide ? "bg-primary scale-125" : "bg-white/50 hover:bg-white/70"
            }`}
            onClick={() => goToSlide(index)}
          />
        ))}
      </div>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-white/20">
        <div
          className="h-full bg-primary transition-all duration-300 ease-linear"
          style={{
            width: `${((currentSlide + 1) / slides.length) * 100}%`,
          }}
        />
      </div>
    </div>
  )
}
