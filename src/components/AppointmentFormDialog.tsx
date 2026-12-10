import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { useMembers } from '@/context/MembersContext'
import { addMinutes, formToPayload } from '@/lib/appointmentForm'
import type { AppointmentFormValues } from '@/lib/appointmentForm'
import { getApiErrorMessage, getFieldErrors } from '@/lib/errors'
import { useIsMobile } from '@/lib/useIsMobile'
import { createAppointment, updateAppointment } from '@/services/appointments'
import { checkOverlaps } from '@/services/overlaps'

interface AppointmentFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  calendarId: number
  initialValues: AppointmentFormValues
  // Set when editing: the appointment is updated and ignored by the overlap check.
  appointmentId?: number
  onSaved: () => void
  // Only used when editing: shows a Delete button.
  onDelete?: () => void
}

const OVERLAP_MESSAGE = 'This time overlaps with existing appointments. Do you want to continue?'

// Same default duration as the API.
const DEFAULT_DURATION_MINUTES = 30

// End proposed for a start. Empty when the start is empty or still being typed
// (datetime-local gives "" or an unusual year while the user types).
function suggestEnd(start: string): string {
  try {
    return addMinutes(start, DEFAULT_DURATION_MINUTES)
  } catch {
    return ''
  }
}

export function AppointmentFormDialog({
  open,
  onOpenChange,
  calendarId,
  initialValues,
  appointmentId,
  onSaved,
  onDelete,
}: AppointmentFormDialogProps) {
  // The page mounts this component each time a form opens. The mode is read once then, so
  // resizing or rotating while the form is open does not swap Sheet/Dialog and lose the values.
  const isMobileNow = useIsMobile()
  const [isMobile] = useState(isMobileNow)
  const title = appointmentId === undefined ? 'New appointment' : 'Edit appointment'
  const description = 'Add the details of the appointment.'

  // DialogContent and SheetContent unmount when closed, so the form state resets on each open.
  const form = (
    <AppointmentForm
      calendarId={calendarId}
      initialValues={initialValues}
      appointmentId={appointmentId}
      onDelete={onDelete}
      onCancel={() => onOpenChange(false)}
      onSaved={() => {
        onOpenChange(false)
        onSaved()
      }}
    />
  )

  // Mobile: a bottom sheet. Desktop: a centered modal.
  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          className="max-h-[90dvh] overflow-y-auto rounded-t-2xl bg-white p-4 shadow-md"
        >
          <SheetHeader className="p-0">
            <SheetTitle className="font-serif text-2xl text-gray-900">{title}</SheetTitle>
            <SheetDescription className="text-gray-600">{description}</SheetDescription>
          </SheetHeader>
          {form}
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl bg-white shadow-md sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-gray-900">{title}</DialogTitle>
          <DialogDescription className="text-gray-600">{description}</DialogDescription>
        </DialogHeader>
        {form}
      </DialogContent>
    </Dialog>
  )
}

interface AppointmentFormProps {
  calendarId: number
  initialValues: AppointmentFormValues
  appointmentId?: number
  onCancel: () => void
  onSaved: () => void
  onDelete?: () => void
}

function AppointmentForm({
  calendarId,
  initialValues,
  appointmentId,
  onCancel,
  onSaved,
  onDelete,
}: AppointmentFormProps) {
  const { members } = useMembers()
  // A new form opens with the end already proposed from the start.
  const [values, setValues] = useState<AppointmentFormValues>(() =>
    appointmentId === undefined && !initialValues.end
      ? { ...initialValues, end: suggestEnd(initialValues.start) }
      : initialValues,
  )
  // Once the user edits the end (or the appointment already has one), the start stops moving it.
  const endEdited = useRef(Boolean(initialValues.end))
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [overlapWarning, setOverlapWarning] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Any edit invalidates a pending overlap warning: the check must run again.
  function update(changes: Partial<AppointmentFormValues>) {
    setValues((current) => ({ ...current, ...changes }))
    setOverlapWarning(false)
  }

  function changeStart(start: string) {
    update(endEdited.current ? { start } : { start, end: suggestEnd(start) })
  }

  function changeEnd(end: string) {
    endEdited.current = true
    update({ end })
  }

  function toggleMember(id: number) {
    const { memberIds } = values
    update({
      memberIds: memberIds.includes(id) ? memberIds.filter((item) => item !== id) : [...memberIds, id],
    })
  }

  async function save(skipOverlapCheck: boolean) {
    setFieldErrors({})
    setFormError(null)

    const errors: Record<string, string> = {}
    if (!values.start) errors.start_date_time = 'Start date and time are required.'
    // datetime-local strings have a fixed format, so they compare correctly as text.
    else if (values.end && values.end <= values.start) {
      errors.end_date_time = 'The end must be after the start.'
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setSubmitting(true)
    try {
      const payload = formToPayload(values, calendarId)
      if (!skipOverlapCheck && (await checkOverlaps(payload, appointmentId))) {
        setOverlapWarning(true)
        return
      }
      if (appointmentId === undefined) {
        await createAppointment(payload)
      } else {
        await updateAppointment(appointmentId, payload)
      }
      onSaved()
    } catch (error) {
      const apiErrors = getFieldErrors(error)
      setFieldErrors(apiErrors)
      // Field errors are shown under their inputs; anything else goes in the banner.
      if (Object.keys(apiErrors).length === 0) setFormError(getApiErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void save(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {formError && (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
          {formError}
        </p>
      )}

      {overlapWarning && (
        <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {OVERLAP_MESSAGE}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="appointment-title">Title</Label>
        <Input
          id="appointment-title"
          value={values.title}
          onChange={(e) => update({ title: e.target.value })}
          aria-invalid={Boolean(fieldErrors.title)}
          required
        />
        {fieldErrors.title && <p className="text-sm text-red-700">{fieldErrors.title}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="appointment-description">Description</Label>
        <Textarea
          id="appointment-description"
          value={values.description}
          onChange={(e) => update({ description: e.target.value })}
          aria-invalid={Boolean(fieldErrors.description)}
        />
        {fieldErrors.description && (
          <p className="text-sm text-red-700">{fieldErrors.description}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="appointment-start">Start</Label>
          <Input
            id="appointment-start"
            type="datetime-local"
            value={values.start}
            onChange={(e) => changeStart(e.target.value)}
            aria-invalid={Boolean(fieldErrors.start_date_time)}
            required
          />
          {fieldErrors.start_date_time && (
            <p className="text-sm text-red-700">{fieldErrors.start_date_time}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="appointment-end">End (optional)</Label>
          <Input
            id="appointment-end"
            type="datetime-local"
            min={values.start}
            value={values.end}
            onChange={(e) => changeEnd(e.target.value)}
            aria-invalid={Boolean(fieldErrors.end_date_time)}
          />
          {fieldErrors.end_date_time && (
            <p className="text-sm text-red-700">{fieldErrors.end_date_time}</p>
          )}
        </div>
      </div>

      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-sm font-medium text-gray-900">Members</legend>
        {members.length === 0 ? (
          <p className="text-sm text-gray-600">No members yet. Add them from the Members list.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {members.map((member) => {
              const selected = values.memberIds.includes(member.id)
              return (
                <button
                  key={member.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleMember(member.id)}
                  className="flex items-center gap-1.5 rounded-full border border-transparent px-3 py-1 text-sm text-gray-900 outline-none focus-visible:ring-2 focus-visible:ring-gray-900 aria-pressed:border-gray-900 aria-[pressed=false]:bg-white aria-[pressed=false]:border-gray-300"
                  style={selected ? { backgroundColor: member.color } : undefined}
                >
                  {selected ? (
                    <Check className="size-3.5" />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: member.color }}
                    />
                  )}
                  {member.name}
                </button>
              )
            })}
          </div>
        )}
      </fieldset>

      <div className="flex items-center gap-3">
        <Switch
          id="appointment-highlight"
          checked={values.isHighlighted}
          onCheckedChange={(checked) => update({ isHighlighted: checked })}
        />
        <Label htmlFor="appointment-highlight">Highlight</Label>
      </div>

      <DialogFooter className="mt-2">
        {appointmentId !== undefined && onDelete && (
          <Button
            type="button"
            variant="ghost"
            className="rounded-xl text-red-700 sm:mr-auto"
            disabled={submitting}
            onClick={onDelete}
          >
            Delete
          </Button>
        )}
        <Button type="button" variant="outline" className="rounded-xl" onClick={onCancel}>
          Cancel
        </Button>
        {overlapWarning ? (
          <Button
            type="button"
            className="rounded-xl"
            disabled={submitting}
            onClick={() => void save(true)}
          >
            {submitting ? 'Please wait…' : 'Continue anyway'}
          </Button>
        ) : (
          <Button type="submit" className="rounded-xl" disabled={submitting}>
            {submitting ? 'Please wait…' : 'Save'}
          </Button>
        )}
      </DialogFooter>
    </form>
  )
}
