import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { getApiErrorMessage } from '@/lib/errors'
import { deleteAppointment } from '@/services/appointments'

interface DeleteAppointmentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  appointmentId: number
  appointmentTitle: string
  onDeleted: () => void
}

export function DeleteAppointmentDialog({
  open,
  onOpenChange,
  appointmentId,
  appointmentTitle,
  onDeleted,
}: DeleteAppointmentDialogProps) {
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleDelete() {
    setError(null)
    setSubmitting(true)
    try {
      await deleteAppointment(appointmentId)
      onDeleted()
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl bg-white shadow-md sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-gray-900">Delete appointment</DialogTitle>
          <DialogDescription className="text-gray-600">
            Are you sure you want to delete “{appointmentTitle}”? This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            disabled={submitting}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="rounded-xl"
            disabled={submitting}
            onClick={() => void handleDelete()}
          >
            {submitting ? 'Please wait…' : 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
