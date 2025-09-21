import type { Metadata } from "next"
import EventForm from "@/components/admin/event-form"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Create New Event - Mac Anthony Charity Foundation Admin",
  description: "Create a new event for Mac Anthony Charity Foundation",
}

export default function NewEventPage() {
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
        <h1 className="text-3xl font-bold text-foreground mb-2">Create New Event</h1>
        <p className="text-muted-foreground">
          Add a new event for Mac Anthony Charity Foundation community activities.
        </p>
      </div>

      <EventForm />
    </div>
  )
}
