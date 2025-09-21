"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Save, Calendar, MapPin, Upload, X, ImageIcon } from "lucide-react"
import { supabase } from "@/lib/supabase/client"
import Image from "next/image"

interface EventFormProps {
  event?: {
    id: string
    title: string
    description: string | null
    content: string | null
    event_date: string | null
    location: string | null
    status: string | null
    max_attendees?: number
    registration_fee?: number
    image_url?: string | null
    is_featured?: boolean
    created_at?: string
    updated_at?: string
  }
}

export default function EventForm({ event }: EventFormProps) {
  const [title, setTitle] = useState(event?.title || "")
  const [description, setDescription] = useState(event?.description || "")
  const [content, setContent] = useState(event?.content || "")
  const [eventDate, setEventDate] = useState(event?.event_date || "")
  const [time, setTime] = useState(event?.event_date ? new Date(event.event_date).toISOString().split("T")[1].substring(0,5) : "")
  const [location, setLocation] = useState(event?.location || "")
  const [status, setStatus] = useState(event?.status || "upcoming")
  const [maxAttendees, setMaxAttendees] = useState(event?.max_attendees?.toString() || "")
  const [registrationFee, setRegistrationFee] = useState(event?.registration_fee?.toString() || "")
  const [imageUrl, setImageUrl] = useState(event?.image_url || "")
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const router = useRouter()

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setUploadedImage(result)
        setImageUrl("") // clear URL if uploading image
      }
      reader.readAsDataURL(file)
    }
  }

  const removeUploadedImage = () => setUploadedImage(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const eventData = {
        title: title || null,
        description: description || null,
        content: content || null,
        // Combine date + time into ISO string for event_date
        event_date: eventDate ? new Date(`${eventDate}T${time || "00:00"}`).toISOString() : null,
        location: location || null,
        status: status || "upcoming",
        max_attendees: maxAttendees ? Number(maxAttendees) : null,
        registration_fee: registrationFee ? Number(registrationFee) : null,
        image_url: uploadedImage || imageUrl || null,
        is_featured: event?.is_featured ?? false,
        updated_at: new Date().toISOString(),
      }

      let error
      if (event?.id) {
        const { error: updateError } = await supabase
          .from("events")
          .update(eventData)
          .eq("id", event.id)
        error = updateError
      } else {
        const { error: insertError } = await supabase
          .from("events")
          .insert([{ ...eventData, created_at: new Date().toISOString() }])
        error = insertError
      }

      if (error) {
        console.error("Supabase error:", error)
        alert(`Failed to save event: ${error.message}`)
      } else {
        alert(event ? "Event updated successfully!" : "Event created successfully!")
        router.push("/admin/events")
      }
    } catch (err) {
      console.error("Unexpected error:", err)
      alert("Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Event Details Card */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Event Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Event Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Time</Label>
              <Input id="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Location
            </Label>
            <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} required />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="max-attendees">Max Attendees</Label>
              <Input
                id="max-attendees"
                type="number"
                value={maxAttendees}
                onChange={(e) => setMaxAttendees(e.target.value)}
                placeholder="Leave empty for unlimited"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="registration-fee">Registration Fee</Label>
            <Input
              id="registration-fee"
              type="number"
              step="0.01"
              value={registrationFee}
              onChange={(e) => setRegistrationFee(e.target.value)}
              placeholder="0.00"
            />
          </div>

          {/* Image Upload */}
          <div className="space-y-4">
            <Label className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4" />
              Event Image
            </Label>
            <div className="flex items-center gap-4">
              <Button type="button" variant="outline" onClick={() => document.getElementById("image-upload")?.click()} className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Upload Image
              </Button>
              <input id="image-upload" type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              <span className="text-sm text-muted-foreground">Or enter image URL below</span>
            </div>

            {uploadedImage && (
              <div className="relative inline-block">
                <div className="relative w-32 h-32 rounded-lg overflow-hidden border">
                  <Image src={uploadedImage} alt="Uploaded event image" fill className="object-cover" />
                </div>
                <Button type="button" variant="destructive" size="sm" onClick={removeUploadedImage} className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0">
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="image-url">Or Enter Image URL</Label>
              <Input id="image-url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} disabled={!!uploadedImage} />
              {uploadedImage && <p className="text-sm text-muted-foreground">Remove uploaded image to use URL instead</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Event Description */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle>Event Description</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of the event..."
            rows={5}
            required
          />
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Detailed content..."
            rows={10}
          />
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={isLoading} className="bg-primary hover:bg-primary/90">
          <Save className="h-4 w-4 mr-2" />
          {isLoading ? "Saving..." : event ? "Update Event" : "Create Event"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/admin/events")}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
