import { ChevronRight, Pencil, Star } from 'lucide-react'
import type { Appointment } from '@/types'

interface ListEventContentProps {
  appointment: Appointment
  expanded: boolean
}

// Title cell of a List view row: chevron toggle, title, edit button, and the
// description and members when expanded. The buttons have no onClick on purpose:
// FullCalendar routes mouse and keyboard activation to eventClick, which reads the target:
// data-edit-appointment marks the edit button, any other click toggles the row.
export function ListEventContent({ appointment, expanded }: ListEventContentProps) {
  const hasDetails = Boolean(appointment.description) || appointment.members.length > 0

  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-expanded={expanded}
          aria-label={`${expanded ? 'Hide' : 'Show'} details of ${appointment.title}`}
          className="flex size-6 shrink-0 items-center justify-center rounded-md text-gray-900 hover:bg-gray-100"
        >
          <ChevronRight className={`size-4 transition-transform ${expanded ? 'rotate-90' : ''}`} />
        </button>
        {/* Wraps on mobile (wrap-anywhere also breaks long words); truncates on desktop. */}
        <span className="min-w-0 flex-1 wrap-anywhere text-gray-900 xl:truncate">
          {appointment.title}
        </span>
        {appointment.is_highlighted && (
          <Star aria-label="Highlighted" className="size-3.5 shrink-0 fill-current text-gray-900" />
        )}
        <button
          type="button"
          data-edit-appointment
          aria-label={`Edit ${appointment.title}`}
          className="flex size-6 shrink-0 items-center justify-center rounded-md text-gray-900 hover:bg-gray-100"
        >
          <Pencil className="size-3.5" />
        </button>
      </div>

      {expanded && (
        <div className="mt-2 flex flex-col gap-2 pl-8 text-sm text-gray-700">
          {appointment.description && (
            <p className="min-w-0 whitespace-pre-wrap wrap-anywhere">{appointment.description}</p>
          )}
          {appointment.members.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {appointment.members.map((member) => (
                <li
                  key={member.id}
                  className="flex items-center gap-1.5 rounded-full bg-gray-50 px-2 py-0.5"
                >
                  <span
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: member.color }}
                  />
                  <span className="text-gray-900">{member.name}</span>
                </li>
              ))}
            </ul>
          )}
          {!hasDetails && <p>No details.</p>}
        </div>
      )}
    </div>
  )
}
