"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Mail, Phone, Calendar, Eye, Archive, Reply, CheckCircle, Download, FileText } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

export default function AdminContactsPage() {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadContacts()

    // Listen for storage changes
    const handleStorageChange = (e) => {
      if (e.key === "mac_anthony_contact_submissions") {
        loadContacts()
      }
    }

    window.addEventListener("storage", handleStorageChange)
    window.addEventListener("contactsUpdated", loadContacts)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener("contactsUpdated", loadContacts)
    }
  }, [])

  const loadContacts = () => {
    try {
      const storedContacts = localStorage.getItem("mac_anthony_contact_submissions")
      if (storedContacts) {
        const parsedContacts = JSON.parse(storedContacts)
        setContacts(parsedContacts)
      } else {
        setContacts([])
      }
    } catch (error) {
      console.error("Error loading contacts:", error)
      setContacts([])
    } finally {
      setLoading(false)
    }
  }

  const updateContactStatus = (contactId, newStatus) => {
    try {
      const updatedContacts = contacts.map((contact) =>
        contact.id === contactId ? { ...contact, status: newStatus, updated_at: new Date().toISOString() } : contact,
      )
      setContacts(updatedContacts)
      localStorage.setItem("mac_anthony_contact_submissions", JSON.stringify(updatedContacts))

      // Dispatch event for real-time updates
      window.dispatchEvent(new CustomEvent("contactsUpdated"))

      toast.success(`Contact marked as ${newStatus}`)
    } catch (error) {
      console.error("Error updating contact:", error)
      toast.error("Failed to update contact status")
    }
  }

  const handleReply = (contact) => {
    const subject = `Re: ${contact.subject}`
    const body = `Dear ${contact.name},\n\nThank you for contacting Mac Anthony Charity Foundation.\n\n`
    const mailtoLink = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    window.open(mailtoLink, "_blank")

    // Mark as read when replying
    if (contact.status === "new") {
      updateContactStatus(contact.id, "read")
    }
  }

  const exportToCSV = () => {
    try {
      if (contacts.length === 0) {
        toast.error("No contacts to export")
        return
      }

      const headers = ["Name", "Email", "Phone", "Subject", "Message", "Status", "Submitted Date", "Updated Date"]
      const csvContent = [
        headers.join(","),
        ...contacts.map((contact) =>
          [
            `"${contact.name}"`,
            `"${contact.email}"`,
            `"${contact.phone || "N/A"}"`,
            `"${contact.subject}"`,
            `"${contact.message.replace(/"/g, '""')}"`,
            `"${contact.status}"`,
            `"${new Date(contact.created_at).toLocaleString()}"`,
            `"${contact.updated_at ? new Date(contact.updated_at).toLocaleString() : "N/A"}"`,
          ].join(","),
        ),
      ].join("\n")

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
      const link = document.createElement("a")
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", `contact-submissions-${new Date().toISOString().split("T")[0]}.csv`)
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      toast.success("Contact submissions exported successfully!")
    } catch (error) {
      console.error("Export error:", error)
      toast.error("Failed to export contact submissions")
    }
  }

  const generateReport = () => {
    try {
      const statusCounts = contacts.reduce((acc, contact) => {
        acc[contact.status] = (acc[contact.status] || 0) + 1
        return acc
      }, {})

      const reportContent = `
CONTACT SUBMISSIONS REPORT
Generated: ${new Date().toLocaleString()}

SUMMARY:
- Total Submissions: ${contacts.length}
- New: ${statusCounts.new || 0}
- Read: ${statusCounts.read || 0}
- Resolved: ${statusCounts.resolved || 0}
- Archived: ${statusCounts.archived || 0}

DETAILED SUBMISSIONS:
${contacts
  .map(
    (contact, index) => `
${index + 1}. ${contact.name} (${contact.email})
   Subject: ${contact.subject}
   Status: ${contact.status}
   Date: ${new Date(contact.created_at).toLocaleString()}
   Message: ${contact.message}
   ${contact.phone ? `Phone: ${contact.phone}` : ""}
`,
  )
  .join("\n")}
      `.trim()

      const blob = new Blob([reportContent], { type: "text/plain;charset=utf-8;" })
      const link = document.createElement("a")
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", `contact-report-${new Date().toISOString().split("T")[0]}.txt`)
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      toast.success("Contact report generated successfully!")
    } catch (error) {
      console.error("Report generation error:", error)
      toast.error("Failed to generate report")
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading contact submissions...</div>
  }

  const newContacts = contacts.filter((c) => c.status === "new").length
  const totalContacts = contacts.length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Contact Submissions</h1>
          <p className="text-muted-foreground">Manage and respond to contact form submissions</p>
        </div>
        <div className="flex items-center gap-4">
          {contacts.length > 0 && (
            <div className="flex gap-2">
              <Button variant="outline" onClick={exportToCSV} className="flex items-center gap-2 bg-transparent">
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Button variant="outline" onClick={generateReport} className="flex items-center gap-2 bg-transparent">
                <FileText className="h-4 w-4" />
                Generate Report
              </Button>
            </div>
          )}
          <div className="flex items-center gap-4 text-sm">
            <Badge variant="default">{newContacts} New</Badge>
            <Badge variant="secondary">{totalContacts} Total</Badge>
          </div>
        </div>
      </div>

      {contacts.length === 0 ? (
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No contact submissions yet</p>
              <p className="text-sm text-muted-foreground mt-2">
                Contact form submissions will appear here when users send messages
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {contacts.map((contact) => (
            <Card key={contact.id} className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <CardTitle className="text-xl">{contact.name}</CardTitle>
                    <CardDescription>{contact.subject}</CardDescription>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        <span>{contact.email}</span>
                      </div>
                      {contact.phone && (
                        <div className="flex items-center gap-1">
                          <Phone className="h-4 w-4" />
                          <span>{contact.phone}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(contact.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <Badge
                      variant={
                        contact.status === "new" ? "default" : contact.status === "read" ? "secondary" : "outline"
                      }
                    >
                      {contact.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleReply(contact)} title="Reply via email">
                      <Reply className="h-4 w-4" />
                    </Button>
                    {contact.status === "new" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateContactStatus(contact.id, "read")}
                        title="Mark as read"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    )}
                    {contact.status !== "resolved" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateContactStatus(contact.id, "resolved")}
                        title="Mark as resolved"
                      >
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateContactStatus(contact.id, "archived")}
                      title="Archive"
                    >
                      <Archive className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">{contact.message}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
