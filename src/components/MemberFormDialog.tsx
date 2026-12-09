import { useState } from 'react'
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
import { useMembers } from '@/context/MembersContext'
import { getApiErrorMessage, getFieldErrors } from '@/lib/errors'
import {
  getMemberCategories,
  getMinBirthInputDate,
  getTodayInputDate,
  isFutureDate,
  isTooOldDate,
  memberFormToPayload,
  MEMBER_COLOR_NAMES,
  MEMBER_COLORS,
} from '@/lib/members'
import type { MemberFormValues } from '@/lib/members'

interface MemberFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialValues: MemberFormValues
  // Set when editing: the member is updated instead of created.
  memberId?: number
  // Called after the member was saved.
  onSaved?: () => void
}

export function MemberFormDialog({
  open,
  onOpenChange,
  initialValues,
  memberId,
  onSaved,
}: MemberFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl bg-white shadow-md sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-gray-900">
            {memberId === undefined ? 'New member' : 'Edit member'}
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            A person, a pet or the household.
          </DialogDescription>
        </DialogHeader>
        {/* DialogContent unmounts when closed, so the form state resets on each open. */}
        <MemberForm
          initialValues={initialValues}
          memberId={memberId}
          onCancel={() => onOpenChange(false)}
          onSaved={() => {
            onOpenChange(false)
            onSaved?.()
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

interface MemberFormProps {
  initialValues: MemberFormValues
  memberId?: number
  onCancel: () => void
  onSaved: () => void
}

function MemberForm({ initialValues, memberId, onCancel, onSaved }: MemberFormProps) {
  const { members, addMember, editMember } = useMembers()
  const [values, setValues] = useState<MemberFormValues>(initialValues)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const categories = getMemberCategories(members)

  function update(changes: Partial<MemberFormValues>) {
    setValues((current) => ({ ...current, ...changes }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFieldErrors({})
    setFormError(null)

    const errors: Record<string, string> = {}
    if (!values.name.trim()) errors.name = 'The name is required.'
    if (isFutureDate(values.dateOfBirth)) {
      errors.date_of_birth = 'The date of birth cannot be in the future.'
    } else if (isTooOldDate(values.dateOfBirth)) {
      errors.date_of_birth = 'The date of birth cannot be more than 120 years ago.'
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setSubmitting(true)
    try {
      const payload = memberFormToPayload(values)
      if (memberId === undefined) {
        await addMember(payload)
      } else {
        await editMember(memberId, payload)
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

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4" noValidate>
      {formError && (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
          {formError}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="member-name">Name</Label>
        <Input
          id="member-name"
          value={values.name}
          onChange={(e) => update({ name: e.target.value })}
          aria-invalid={Boolean(fieldErrors.name)}
          required
        />
        {fieldErrors.name && <p className="text-sm text-red-700">{fieldErrors.name}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="member-dob">Date of birth (optional)</Label>
        <Input
          id="member-dob"
          type="date"
          min={getMinBirthInputDate()}
          max={getTodayInputDate()}
          value={values.dateOfBirth}
          onChange={(e) => update({ dateOfBirth: e.target.value })}
          aria-invalid={Boolean(fieldErrors.date_of_birth)}
        />
        {fieldErrors.date_of_birth && (
          <p className="text-sm text-red-700">{fieldErrors.date_of_birth}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="member-category">Category</Label>
        <Input
          id="member-category"
          list="member-categories"
          value={values.category}
          onChange={(e) => update({ category: e.target.value })}
          aria-invalid={Boolean(fieldErrors.category)}
        />
        <datalist id="member-categories">
          {categories.map((category) => (
            <option key={category} value={category} />
          ))}
        </datalist>
        {fieldErrors.category && <p className="text-sm text-red-700">{fieldErrors.category}</p>}
      </div>

      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-sm font-medium text-gray-900">Color</legend>
        <div className="flex gap-2">
          {MEMBER_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={MEMBER_COLOR_NAMES[color]}
              aria-pressed={values.color === color}
              onClick={() => update({ color })}
              className="flex size-9 items-center justify-center rounded-full text-gray-900 ring-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-gray-900 aria-pressed:ring-2 aria-pressed:ring-gray-900"
              style={{ backgroundColor: color }}
            >
              {values.color === color && <Check className="size-4" />}
            </button>
          ))}
        </div>
        {fieldErrors.color && <p className="text-sm text-red-700">{fieldErrors.color}</p>}
      </fieldset>

      <DialogFooter className="mt-2">
        <Button type="button" variant="outline" className="rounded-xl" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="rounded-xl" disabled={submitting}>
          {submitting ? 'Please wait…' : 'Save'}
        </Button>
      </DialogFooter>
    </form>
  )
}
