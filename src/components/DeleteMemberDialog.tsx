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
import { useMembers } from '@/context/MembersContext'
import { getApiErrorMessage, isConflictError } from '@/lib/errors'

interface DeleteMemberDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  memberId: number
  memberName: string
  // Called after the member was deleted (not on a 409).
  onDeleted?: () => void
}

const CONFLICT_MESSAGE =
  'This member cannot be deleted because they have appointments assigned.'

export function DeleteMemberDialog({
  open,
  onOpenChange,
  memberId,
  memberName,
  onDeleted,
}: DeleteMemberDialogProps) {
  const { removeMember } = useMembers()
  const [error, setError] = useState<string | null>(null)
  // The API answered 409: the dialog switches to an explanation.
  const [conflict, setConflict] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleDelete() {
    setError(null)
    setSubmitting(true)
    try {
      await removeMember(memberId)
      onOpenChange(false)
      onDeleted?.()
    } catch (err) {
      if (isConflictError(err)) setConflict(true)
      else setError(getApiErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl bg-white shadow-md sm:max-w-md">
        {conflict ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl text-gray-900">
                Cannot delete member
              </DialogTitle>
              <DialogDescription className="text-gray-600">{CONFLICT_MESSAGE}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button type="button" className="rounded-xl" onClick={() => onOpenChange(false)}>
                OK
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl text-gray-900">Delete member</DialogTitle>
              <DialogDescription className="text-gray-600">
                Are you sure you want to delete “{memberName}”? This cannot be undone.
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
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
