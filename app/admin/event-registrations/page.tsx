"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Filter, Download, Calendar, Users, Mail, Phone, CheckCircle, X, Eye, FileText } from "lucide-react"
import { useState, useEffect } from "react"
import { getEventRegistrations, getEvents } from "@/lib/data-storage"
import { toast } from "sonner"

export default function AdminEventRegistrationsPage() {
  const [registrations, setRegistrations] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedEvent, setSelectedEvent] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")

  const exportToCSV = () => {
    const csvData = registrations.map((registration) => ({
      "Full Name": registration.full_name,
      Email: registration.email,
      Phone: registration.phone,
      Event: registration.event_title,
      "Event Date": registration.event_date ? new Date(registration.event_date).toLocaleDateString() : "",
      "Event Location": registration.event_location || "",
      Status: registration.status.toUpperCase(),
      "Registration Date": new Date(registration.created_at).toLocaleDateString(),
      Message: registration.message || "No message",
    }))

    const csvContent = [
      Object.keys(csvData[0]).join(","),
      ...csvData.map((row) =>
        Object.values(row)
          .map((value) => `"${value}"`)
          .join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `event-registrations-${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast.success("Event registrations exported to CSV successfully!")
  }

  const exportToPDF = () => {
    const printContent = `
      <html>
        <head>
          <title>Event Registrations Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; border-bottom: 2px solid #333; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
            .status-confirmed { color: green; font-weight: bold; }
            .status-pending { color: orange; font-weight: bold; }
            .status-cancelled { color: red; font-weight: bold; }
            .summary { background-color: #f9f9f9; padding: 15px; margin-bottom: 20px; border-radius: 5px; }
          </style>
        </head>
        <body>
          <h1>Mac Anthony Charity Foundation - Event Registrations Report</h1>
          <div class="summary">
            <h3>Summary</h3>
            <p><strong>Total Registrations:</strong> ${registrations.length}</p>
            <p><strong>Confirmed:</strong> ${registrations.filter((r) => r.status === "confirmed").length}</p>
            <p><strong>Pending:</strong> ${registrations.filter((r) => r.status === "pending").length}</p>
            <p><strong>Report Generated:</strong> ${new Date().toLocaleDateString()}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Event</th>
                <th>Event Date</th>
                <th>Status</th>
                <th>Registration Date</th>
              </tr>
            </thead>
            <tbody>
              ${registrations
                .map(
                  (reg) => `
                <tr>
                  <td>${reg.full_name}</td>
                  <td>${reg.email}</td>
                  <td>${reg.phone}</td>
                  <td>${reg.event_title}</td>
                  <td>${reg.event_date ? new Date(reg.event_date).toLocaleDateString() : ""}</td>
                  <td class="status-${reg.status}">${reg.status.toUpperCase()}</td>
                  <td>${new Date(reg.created_at).toLocaleDateString()}</td>
                </tr>
              `,
                )
                .join("")}
            </tbody>
          </table>
        </body>
      </html>
    `

    const printWindow = window.open("", "_blank")
    printWindow.document.write(printContent)
    printWindow.document.close()
    printWindow.print()

    toast.success("PDF report generated successfully!")
  }

  const bulkConfirmRegistrations = () => {
    const pendingRegistrations = registrations.filter((reg) => reg.status === "pending")
    if (pendingRegistrations.length === 0) {
      toast.error("No pending registrations to confirm")
      return
    }

    try {
      const updatedRegistrations = registrations.map((reg) =>
        pendingRegistrations.some((pending) => pending.id === reg.id)
          ? { ...reg, status: "confirmed", updated_at: new Date().toISOString() }
          : reg,
      )

      localStorage.setItem("mac_anthony_event_registrations", JSON.stringify(updatedRegistrations))
      setRegistrations(updatedRegistrations)
      window.dispatchEvent(new CustomEvent("eventRegistrationsUpdated"))

      toast.success(`${pendingRegistrations.length} registrations confirmed successfully!`)
    } catch (error) {
      console.error("Error bulk confirming registrations:", error)
      toast.error("Failed to confirm registrations")
    }
  }

  const updateRegistrationStatus = (registrationId: string, newStatus: string) => {
    try {
      const updatedRegistrations = registrations.map((reg) =>
        reg.id === registrationId ? { ...reg, status: newStatus, updated_at: new Date().toISOString() } : reg,
      )

      localStorage.setItem("mac_anthony_event_registrations", JSON.stringify(updatedRegistrations))
      setRegistrations(updatedRegistrations)

      window.dispatchEvent(new CustomEvent("eventRegistrationsUpdated"))
      toast.success(`Registration ${newStatus} successfully!`)
    } catch (error) {
      console.error("Error updating registration status:", error)
      toast.error("Failed to update registration status")
    }
  }

  const confirmRegistration = (registrationId: string) => {
    updateRegistrationStatus(registrationId, "confirmed")
  }

  const cancelRegistration = (registrationId: string) => {
    updateRegistrationStatus(registrationId, "cancelled")
  }

  useEffect(() => {
    const loadData = () => {
      try {
        const storedRegistrations = getEventRegistrations()
        const storedEvents = getEvents()

        // Combine registration data with event details
        const enrichedRegistrations = storedRegistrations.map((registration) => {
          const event = storedEvents.find((e) => e.id === registration.event_id)
          return {
            ...registration,
            event_title: event?.title || "Unknown Event",
            event_date: event?.event_date || "",
            event_location: event?.location || "",
          }
        })

        setRegistrations(enrichedRegistrations)
        setEvents(storedEvents)
      } catch (error) {
        console.error("Error loading event registrations:", error)
      } finally {
        setLoading(false)
      }
    }

    loadData()

    // Listen for storage changes
    const handleStorageChange = (e) => {
      if (e.key === "mac_anthony_event_registrations") {
        loadData()
      }
    }

    window.addEventListener("storage", handleStorageChange)
    window.addEventListener("eventRegistrationsUpdated", loadData)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener("eventRegistrationsUpdated", loadData)
    }
  }, [])

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading event registrations...</div>
  }

  const filteredRegistrations = registrations.filter((reg) => {
    const matchesEvent = selectedEvent === "all" || reg.event_id === selectedEvent
    const matchesStatus = selectedStatus === "all" || reg.status === selectedStatus
    const matchesSearch =
      searchTerm === "" ||
      reg.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.event_title.toLowerCase().includes(searchTerm.toLowerCase())

    return matchesEvent && matchesStatus && matchesSearch
  })

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "confirmed":
        return "default"
      case "pending":
        return "secondary"
      case "cancelled":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const totalRegistrations = registrations.length
  const confirmedRegistrations = registrations.filter((r) => r.status === "confirmed").length
  const pendingRegistrations = registrations.filter((r) => r.status === "pending").length

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Event Registrations</h1>
          <p className="text-muted-foreground">Manage and track event registrations</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={bulkConfirmRegistrations}
            disabled={registrations.filter((r) => r.status === "pending").length === 0}
          >
            <CheckCircle className="mr-2 h-4 w-4" />
            Bulk Confirm ({registrations.filter((r) => r.status === "pending").length})
          </Button>
          <Button variant="outline" onClick={exportToPDF} disabled={registrations.length === 0}>
            <FileText className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
          <Button onClick={exportToCSV} disabled={registrations.length === 0}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV ({registrations.length})
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Registrations</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRegistrations}</div>
            <p className="text-xs text-muted-foreground">All time registrations</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confirmed</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{confirmedRegistrations}</div>
            <p className="text-xs text-muted-foreground">Confirmed attendees</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingRegistrations}</div>
            <p className="text-xs text-muted-foreground">Awaiting confirmation</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search registrations..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Select value={selectedEvent} onValueChange={setSelectedEvent}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by Event" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Events</SelectItem>
                  {events.map((event) => (
                    <SelectItem key={event.id} value={event.id}>
                      {event.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Registrations Table */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle>Event Registrations ({filteredRegistrations.length})</CardTitle>
          <CardDescription>All event registrations and their details</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Participant</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Registration Date</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRegistrations?.map((registration) => (
                <TableRow key={registration.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{registration.full_name}</div>
                      <div className="text-sm text-muted-foreground">{registration.email}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{registration.event_title}</div>
                      <div className="text-sm text-muted-foreground">
                        {registration.event_date && new Date(registration.event_date).toLocaleDateString()}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-sm">
                        <Mail className="h-3 w-3" />
                        <span>{registration.email}</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        <Phone className="h-3 w-3" />
                        <span>{registration.phone}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(registration.status)}>
                      {registration.status.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(registration.created_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="max-w-xs truncate text-sm text-muted-foreground">
                      {registration.message || "No message"}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      {registration.status === "pending" && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-green-600 hover:text-green-600 hover:bg-green-50 bg-transparent"
                            onClick={() => confirmRegistration(registration.id)}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:text-destructive hover:bg-red-50 bg-transparent"
                            onClick={() => cancelRegistration(registration.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {!filteredRegistrations?.length && (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No event registrations found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
