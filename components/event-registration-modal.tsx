"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Calendar, MapPin, Clock, Users, CheckCircle } from "lucide-react"
import { saveEventRegistration, getEventRegistrationCount, type Event } from "@/lib/data-storage"

interface EventRegistrationModalProps {
  event: Event
  children: React.ReactNode
}

export function EventRegistrationModal({ event, children }: EventRegistrationModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    message: "",
  })
  const router = useRouter()

  const registrationCount = getEventRegistrationCount(event.id)
  const isEventFull = event.max_participants ? registrationCount >= event.max_participants : false

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      await saveEventRegistration({
        event_id: event.id,
        full_name: formData.full_name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
        status: "pending",
      })

      setIsSuccess(true)
      setFormData({ full_name: "", email: "", phone: "", message: "" })
    } catch (error) {
      console.error("Error submitting registration:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    setIsOpen(false)
    setIsSuccess(false)
    if (isSuccess) {
      router.push("/dashboard")
    }
  }

  const handleViewDashboard = () => {
    setIsOpen(false)
    setIsSuccess(false)
    router.push("/dashboard")
  }

  if (isEventFull) {
    return (
      <Button disabled className="w-full bg-muted text-muted-foreground">
        Event Full ({registrationCount}/{event.max_participants})
      </Button>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md w-[95vw] max-w-[425px] max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="space-y-2 sm:space-y-3">
          <DialogTitle className="text-lg sm:text-xl">Register for Event</DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Fill out the form below to register for this event.
          </DialogDescription>
        </DialogHeader>

        {isSuccess ? (
          <div className="text-center py-4 sm:py-6 space-y-3 sm:space-y-4">
            <CheckCircle className="h-12 w-12 sm:h-16 sm:w-16 text-green-500 mx-auto" />
            <div className="space-y-1 sm:space-y-2">
              <h3 className="text-base sm:text-lg font-semibold text-foreground">Registration Successful!</h3>
              <p className="text-sm sm:text-base text-muted-foreground">
                Thank you for registering. You will receive a confirmation email shortly.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-2 sm:pt-4 pb-1 sm:pb-2">
              <Button onClick={handleClose} variant="outline" className="flex-1 bg-transparent text-sm sm:text-base">
                Stay Here
              </Button>
              <Button onClick={handleViewDashboard} className="flex-1 text-sm sm:text-base">
                View Dashboard
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-2 sm:space-y-3 py-3 sm:py-4 border-y">
              <h4 className="font-semibold text-sm sm:text-base text-foreground">{event.title}</h4>
              <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(event.event_date).toLocaleDateString()}</span>
                </div>
                {event.time && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{event.time}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>{event.location}</span>
                </div>
                {event.max_participants && (
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span>
                      {registrationCount}/{event.max_participants} registered
                    </span>
                  </div>
                )}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="full_name" className="text-sm sm:text-base">
                  Full Name *
                </Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="Enter your full name"
                  className="text-sm sm:text-base h-9 sm:h-10"
                  required
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="email" className="text-sm sm:text-base">
                  Email Address *
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Enter your email address"
                  className="text-sm sm:text-base h-9 sm:h-10"
                  required
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="phone" className="text-sm sm:text-base">
                  Phone Number *
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Enter your phone number"
                  className="text-sm sm:text-base h-9 sm:h-10"
                  required
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="message" className="text-sm sm:text-base">
                  Additional Message (Optional)
                </Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Any special requirements or questions?"
                  rows={3}
                  className="text-sm sm:text-base resize-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-3 sm:pt-4 pb-1 sm:pb-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 text-sm sm:text-base h-9 sm:h-10"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="flex-1 text-sm sm:text-base h-9 sm:h-10">
                  {isSubmitting ? "Registering..." : "Register"}
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default EventRegistrationModal
