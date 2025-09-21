"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, MapPin, Clock, Users } from "lucide-react"
import Image from "next/image"
import EventRegistrationModal from "@/components/event-registration-modal"

interface Event {
  id: string
  title: string
  description: string
  content: string
  event_date: string
  location: string
  status: "draft" | "published"
  max_attendees: number
  image_url: string
  category: string
  created_at: string
  updated_at: string
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [registrations, setRegistrations] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true)
      try {
        // Fetch events + registrations in one query
        const { data, error } = await supabase
          .from("events")
          .select(`
            id,
            title,
            description,
            content,
            event_date,
            location,
            status,
            max_attendees,
            image_url,
            category,
            created_at,
            updated_at,
            event_registrations(id)
          `)
          .eq("status", "published")
          .order("event_date", { ascending: true })

        if (error) throw error
        if (!data) return

        const today = new Date()
        const upcomingEvents = data
          .filter((e: any) => new Date(e.event_date) >= today)
          .map((e: any) => ({
            ...e,
            description: e.description || "",
            content: e.content || "",
            location: e.location || "",
            image_url: e.image_url || "/placeholder.svg",
            category: e.category || "",
            max_attendees: e.max_attendees || 0,
            created_at: e.created_at || "",
            updated_at: e.updated_at || "",
          }))

        const counts: Record<string, number> = {}
        upcomingEvents.forEach((e: any) => {
          counts[e.id] = e.event_registrations?.length || 0
          delete e.event_registrations
        })

        setEvents(upcomingEvents as Event[])
        setRegistrations(counts)
      } catch (err) {
        console.error("Error fetching events:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  if (loading) return <p className="text-center text-muted-foreground py-12">Loading events...</p>

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">Upcoming Events</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Join us in making a difference. Participate in our upcoming events and activities
          </p>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No upcoming events at the moment.</p>
            <p className="text-muted-foreground text-sm mt-2">Check back soon for new events and activities!</p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => {
              const registrationCount = registrations[event.id] || 0
              const isEventFull = registrationCount >= event.max_attendees
              const eventDate = new Date(event.event_date)

              return (
                <Card
                  key={event.id}
                  className="bg-card/50 backdrop-blur-sm border-border/50 hover:bg-card/70 transition-all duration-300"
                >
                  {event.image_url && (
                    <div className="relative h-48 w-full overflow-hidden rounded-t-lg">
                      <Image
                        src={event.image_url}
                        alt={event.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="text-xl">{event.title}</CardTitle>
                    <CardDescription className="line-clamp-3">{event.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>{eventDate.toLocaleDateString()}</span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{eventDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                      </div>

                      {event.location && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span>{event.location}</span>
                        </div>
                      )}

                      {event.max_attendees > 0 && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="h-4 w-4" />
                          <span>
                            {registrationCount}/{event.max_attendees} registered
                            {isEventFull && <span className="text-red-500 ml-1">(Full)</span>}
                          </span>
                        </div>
                      )}
                    </div>

                    <EventRegistrationModal event={event}>
                      <Button className="w-full bg-primary hover:bg-primary/90" disabled={isEventFull}>
                        {isEventFull ? "Event Full" : "Register Now"}
                      </Button>
                    </EventRegistrationModal>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
