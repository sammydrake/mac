"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import EventForm from "@/components/admin/event-form"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabase/client"

interface Event {
  id: string
  title: string
  description: string | null
  content: string | null
  event_date: string | null
  location: string | null
  status: "draft" | "published" | "upcoming"
  max_attendees?: number | null
  registration_fee?: number | null
  image_url?: string | null
  is_featured?: boolean
  created_at?: string
  updated_at?: string
}

interface EventEditClientProps {
  eventId: string
}

// Validate UUID
const isValidUUID = (id: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)

export default function EventEditClient({ eventId }: EventEditClientProps) {
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const fetchEvent = async () => {
      if (!isValidUUID(eventId)) {
        console.error("Invalid UUID provided:", eventId)
        setLoading(false)
        setEvent(null)
        return
      }

      try {
        const { data, error } = await supabase
          .from<Event>("events")
          .select("*")
          .eq("id", eventId)
          .single()

        if (error) {
          console.error("Error fetching event:", error)
          setEvent(null)
        } else {
          setEvent(data)
        }
      } catch (err) {
        console.error("Unexpected error fetching event:", err)
        setEvent(null)
      } finally {
        setLoading(false)
      }
    }

    fetchEvent()
  }, [eventId])

  const handleUpdate = async (updatedEvent: Partial<Event>) => {
    if (!event) return
    setUpdating(true)

    try {
      const { error } = await supabase
        .from("events")
        .update(updatedEvent)
        .eq("id", event.id)

      if (error) {
        console.error("Error updating event:", error)
        alert("Failed to update event")
      } else {
        alert("Event updated successfully!")
        router.refresh()
      }
    } catch (err) {
      console.error("Unexpected error updating event:", err)
      alert("Something went wrong while updating")
    } finally {
      setUpdating(false)
    }
  }

  if (loading) return <p className="text-center text-muted-foreground">Loading event...</p>

  if (!event)
    return (
      <div className="text-center py-12">
        <p className="text-red-500">
          {isValidUUID(eventId) ? "Event not found." : "Invalid event ID provided."}
        </p>
        <Link href="/admin/events" className="underline mt-4 inline-block">
          Back to Events
        </Link>
      </div>
    )

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/events"
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Edit Event</h1>
        <p className="text-muted-foreground">Update event details.</p>
      </div>

      <EventForm event={event} onSubmit={handleUpdate} loading={updating} />
    </div>
  )
}
