"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Calendar, MapPin } from "lucide-react"
import Link from "next/link"
import { supabase } from "@/lib/supabase/client"

type Event = {
  id: string
  title: string
  description: string | null
  event_date: string
  time?: string | null
  location?: string | null
  status: "draft" | "published"
  created_at: string
  updated_at: string
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  // Load events from Supabase
  const loadEvents = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from<Event>("events")
        .select("*")
        .order("event_date", { ascending: true })

      if (error) {
        console.error("Error fetching events:", error)
        setEvents([])
      } else {
        setEvents(data || [])
      }
    } catch (err) {
      console.error("Unexpected error fetching events:", err)
      setEvents([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEvents()
  }, [])

  const handleDelete = async (eventId: string) => {
    if (!confirm("Are you sure you want to delete this event?")) return

    const { error } = await supabase.from("events").delete().eq("id", eventId)
    if (error) {
      console.error("Error deleting event:", error)
      alert("Failed to delete event")
    } else {
      loadEvents() // Refresh events after deletion
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Events Management</h1>
          <p className="text-muted-foreground">Create and manage upcoming events and activities</p>
        </div>
        <Link href="/admin/events/new">
          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="h-4 w-4 mr-2" />
            New Event
          </Button>
        </Link>
      </div>

      {loading ? (
        <p className="text-center text-muted-foreground">Loading events...</p>
      ) : events.length === 0 ? (
        <p className="text-center text-muted-foreground">No events found. Create a new event above.</p>
      ) : (
        <div className="grid gap-6">
          {events.map((event) => (
            <Card key={event.id} className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <CardTitle className="text-xl">{event.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {event.description || "No description provided."}
                    </CardDescription>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(event.event_date).toLocaleDateString()}</span>
                        {event.time && <span> at {event.time}</span>}
                      </div>
                      {event.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          <span>{event.location}</span>
                        </div>
                      )}
                    </div>
                    <Badge variant={event.status === "published" ? "default" : "secondary"}>
                      {event.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/admin/events/${event.id}/edit`}>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive bg-transparent"
                      onClick={() => handleDelete(event.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
