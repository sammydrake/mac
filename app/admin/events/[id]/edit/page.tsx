// app/admin/events/[id]/edit/page.tsx
import EventEditClient from "@/components/admin/EventEditClient"

interface EventEditPageProps {
  params: { id: string }
}

export default function EventEditPage({ params }: EventEditPageProps) {
  const { id } = params // This is the UUID from the URL
  return <EventEditClient eventId={id} />
}
