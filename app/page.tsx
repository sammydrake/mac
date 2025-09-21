"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Heart, Users, Globe, Target, ArrowRight, Calendar, MapPin } from "lucide-react"
import Link from "next/link"
import { InteractiveCarousel } from "@/components/interactive-carousel"
import { EventRegistrationModal } from "@/components/event-registration-modal"
import * as dataStorage from "@/lib/data-storage"

export default function HomePage() {
  const [selectedEvent, setSelectedEvent] = useState<any>(null)
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(false)
  const [events, setEvents] = useState<any[]>([])

  useEffect(() => {
    const loadEvents = () => {
      const allEvents = dataStorage.getEvents()

      const publishedEvents = allEvents.filter((event) => {
        const eventDate = new Date(event.event_date)
        const today = new Date()
        const isPublished = event.status === "published"
        const isFuture = eventDate >= today

        return isPublished && isFuture
      })

      const upcomingEvents = publishedEvents
        .sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime())
        .slice(0, 3)

      setEvents(upcomingEvents)
    }

    loadEvents()

    const handleStorageChange = () => loadEvents()
    window.addEventListener("storage", handleStorageChange)
    window.addEventListener("localStorageChange", handleStorageChange)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener("localStorageChange", handleStorageChange)
    }
  }, [])

  const handleEventRegistration = (event: any) => {
    setSelectedEvent(event)
    setIsRegistrationOpen(true)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-12">
        <div className="container px-6">
          <InteractiveCarousel />
        </div>
      </section>

      {/* Impact Stats */}
      <section className="py-16 bg-card/30 backdrop-blur-sm">
        <div className="container px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
            <div className="text-center space-y-2">
              <div className="text-2xl md:text-4xl font-bold text-primary">50K+</div>
              <div className="text-xs md:text-sm text-muted-foreground">Lives Impacted</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-2xl md:text-4xl font-bold text-primary">200+</div>
              <div className="text-xs md:text-sm text-muted-foreground">Projects Completed</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-2xl md:text-4xl font-bold text-primary">1.2M+</div>
              <div className="text-xs md:text-sm text-muted-foreground">Funds Raised</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-2xl md:text-4xl font-bold text-primary">500+</div>
              <div className="text-xs md:text-sm text-muted-foreground">Active Volunteers</div>
            </div>
          </div>
        </div>
      </section>

      {/* How We Help */}
      <section className="py-20 bg-card/30 backdrop-blur-sm">
        <div className="container px-6">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-balance">How We Make a Difference</h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
              Our comprehensive approach ensures sustainable impact in every community we serve.
            </p>
          </div>

          <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Target,
                title: "Targeted Impact",
                description: "We identify specific needs and create tailored solutions for maximum effectiveness.",
              },
              {
                icon: Users,
                title: "Community Partnership",
                description: "Working directly with local communities to ensure sustainable, long-term change.",
              },
              {
                icon: Globe,
                title: "Global Reach",
                description: "Our projects span across continents, addressing diverse challenges worldwide.",
              },
              {
                icon: Heart,
                title: "Transparent Giving",
                description:
                  "Every donation is tracked and reported, ensuring complete transparency and accountability.",
              },
            ].map((item, index) => (
              <Card
                key={index}
                className="text-center bg-card/50 backdrop-blur-sm border-border/50 hover:bg-card/70 transition-all duration-300 group"
              >
                <CardHeader className="p-4 md:p-6">
                  <div className="mx-auto w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <item.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg md:text-xl text-balance">{item.title}</CardTitle>
                </CardHeader>
                <CardContent className="p-4 md:p-6 pt-0">
                  <CardDescription className="text-center text-sm md:text-base text-balance">
                    {item.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="py-20">
        <div className="container px-6">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-balance">Upcoming Events</h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
              Join us at our upcoming events and be part of the change you want to see.
            </p>
          </div>

          {events.length > 0 ? (
            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <Card
                  key={event.id}
                  className="bg-card/50 backdrop-blur-sm border-border/50 hover:bg-card/70 transition-all duration-300 group"
                >
                  {event.image_url && (
                    <div className="relative h-32 w-full overflow-hidden rounded-t-lg">
                      <img
                        src={event.image_url && event.image_url.trim() !== "" ? event.image_url : "/placeholder.svg"}
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader className="p-4 md:p-6">
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-2">
                      <Calendar className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">
                        {new Date(event.event_date).toLocaleDateString()}
                        {event.time && ` at ${event.time}`}
                      </span>
                    </div>
                    <CardTitle className="text-lg md:text-xl text-balance">{event.title}</CardTitle>
                    <div className="flex items-start space-x-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5" />
                      <span className="text-balance">{event.location}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4 p-4 md:p-6 pt-0">
                    <CardDescription className="text-sm md:text-base text-balance line-clamp-3">
                      {event.description}
                    </CardDescription>
                    <Button className="w-full" size="sm" onClick={() => handleEventRegistration(event)}>
                      Register Now
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-lg text-muted-foreground mb-4">No upcoming events at the moment.</p>
              <p className="text-sm text-muted-foreground">Check back soon for new events!</p>
            </div>
          )}

          <div className="text-center mt-12">
            <Button size="lg" variant="outline" asChild>
              <Link href="/events">
                View All Events <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary/5">
        <div className="container px-6">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <h2 className="text-2xl md:text-4xl font-bold text-balance">Ready to Make a Difference?</h2>
            <p className="text-lg md:text-xl text-muted-foreground text-balance">
              Whether through donations, volunteering, or spreading awareness, every action counts in building a better
              world.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" asChild>
                <Link href="/donate">
                  Start Donating <Heart className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent" asChild>
                <Link href="/volunteer">
                  Join Our Team <Users className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {selectedEvent && (
        <EventRegistrationModal
          event={selectedEvent}
          isOpen={isRegistrationOpen}
          onClose={() => {
            setIsRegistrationOpen(false)
            setSelectedEvent(null)
          }}
        />
      )}
    </div>
  )
}
