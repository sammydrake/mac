"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase/client"
 // ✅ make sure this exists
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Camera, Heart } from "lucide-react"
import Image from "next/image"

type GalleryImage = {
  id: string
  title: string
  description: string
  image_url: string
  alt_text: string
  category: string
  is_featured: boolean
  created_at: string
}

export default function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([])
  const [activeCategory, setActiveCategory] = useState<string>("All")

  useEffect(() => {
    const fetchImages = async () => {
      
      const { data, error } = await supabase
        .from("gallery_images") // ✅ replace with your actual table name
        .select("*")
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching images:", error)
      } else {
        setImages(data || [])
      }
    }

    fetchImages()
  }, [])

  const categories = [...new Set(images.map((img) => img.category))]
  const featuredImages = images.filter((img) => img.is_featured)

  // ✅ Apply category filtering
  const filteredImages =
    activeCategory === "All"
      ? images
      : images.filter((img) => img.category === activeCategory)

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
            <Camera className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Our Gallery
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Witness the impact of our work through these powerful moments captured across our various initiatives and
            projects.
          </p>
        </div>

        {/* Featured Images */}
        {featuredImages.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Heart className="w-6 h-6 text-primary" />
              Featured Images
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredImages.map((image) => (
                <Card
                  key={image.id}
                  className="group overflow-hidden bg-card/50 backdrop-blur-sm border-border/50 hover:shadow-lg transition-all duration-300"
                >
                  <CardContent className="p-0">
                    <div className="relative aspect-video overflow-hidden">
                      <Image
                        src={image.image_url?.trim() !== "" ? image.image_url : "/placeholder.svg"}
                        alt={image.alt_text || image.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <div className="absolute bottom-4 left-4 right-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <h3 className="font-semibold text-lg mb-1">{image.title}</h3>
                        <p className="text-sm text-white/90">{image.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Category Filter */}
        {categories.length > 1 && (
          <div className="mb-8">
            <div className="flex flex-wrap gap-2 justify-center">
              <Badge
                variant={activeCategory === "All" ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setActiveCategory("All")}
              >
                All
              </Badge>
              {categories.map((category) => (
                <Badge
                  key={category}
                  variant={activeCategory === category ? "default" : "outline"}
                  className="cursor-pointer capitalize"
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* All Images Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredImages.map((image) => (
            <Card
              key={image.id}
              className="group overflow-hidden bg-card/50 backdrop-blur-sm border-border/50 hover:shadow-lg transition-all duration-300"
            >
              <CardContent className="p-0">
                <div className="relative aspect-square overflow-hidden">
                  <Image
                    src={image.image_url?.trim() !== "" ? image.image_url : "/placeholder.svg"}
                    alt={image.alt_text || image.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute bottom-3 left-3 right-3 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <h3 className="font-medium text-sm mb-1 line-clamp-1">{image.title}</h3>
                    <p className="text-xs text-white/90 line-clamp-2">{image.description}</p>
                  </div>
                  {image.is_featured && (
                    <div className="absolute top-3 right-3">
                      <Heart className="w-4 h-4 text-red-500 fill-current" />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredImages.length === 0 && (
          <div className="text-center py-12">
            <Camera className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Images Yet</h3>
            <p className="text-muted-foreground">
              Gallery images will appear here once uploaded by administrators.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
