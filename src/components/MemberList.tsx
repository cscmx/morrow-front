import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { DeleteMemberDialog } from '@/components/DeleteMemberDialog'
import { MemberFormDialog } from '@/components/MemberFormDialog'
import { Button } from '@/components/ui/button'
import { useMembers } from '@/context/MembersContext'
import { MEMBER_COLORS } from '@/lib/members'
import type { MemberFormValues } from '@/lib/members'
import type { Member } from '@/types'

interface Editor {
  initialValues: MemberFormValues
  // Set when editing an existing member.
  memberId?: number
}

interface MemberListProps {
  // Called after a member was saved or deleted, so the calendar can refetch
  // (event colors come from the members inside each appointment).
  onChanged?: () => void
}

// Moves to the sidebar in the desktop layout feature.
export function MemberList({ onChanged }: MemberListProps) {
  const { members, loading, error } = useMembers()
  const [editor, setEditor] = useState<Editor | null>(null)
  const [deleting, setDeleting] = useState<Member | null>(null)

  function openCreate() {
    // Propose the first palette color that no member uses yet.
    const used = new Set(members.map((member) => member.color.toUpperCase()))
    const color = MEMBER_COLORS.find((candidate) => !used.has(candidate)) ?? MEMBER_COLORS[0]
    setEditor({ initialValues: { name: '', dateOfBirth: '', category: '', color } })
  }

  function openEdit(member: Member) {
    setEditor({
      memberId: member.id,
      initialValues: {
        name: member.name,
        dateOfBirth: member.date_of_birth?.slice(0, 10) ?? '',
        category: member.category ?? '',
        color: member.color,
      },
    })
  }

  return (
    <section aria-label="Members" className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl text-gray-900">Members</h2>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Add member"
          className="rounded-xl"
          onClick={openCreate}
        >
          <Plus />
        </Button>
      </div>

      {loading && <p className="text-sm text-gray-700">Loading members…</p>}
      {error && <p className="text-sm text-gray-900">Could not load the members.</p>}
      {!loading && !error && members.length === 0 && (
        <p className="text-sm text-gray-700">No members yet.</p>
      )}

      <ul className="flex flex-col gap-1">
        {members.map((member) => (
          <li key={member.id} className="flex items-center gap-3 rounded-xl px-2 py-1.5">
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-full"
              style={{ backgroundColor: member.color }}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-gray-900">{member.name}</p>
              {member.category && (
                <p className="truncate text-xs text-gray-600">{member.category}</p>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Edit ${member.name}`}
              className="rounded-lg"
              onClick={() => openEdit(member)}
            >
              <Pencil />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Delete ${member.name}`}
              className="rounded-lg"
              onClick={() => setDeleting(member)}
            >
              <Trash2 />
            </Button>
          </li>
        ))}
      </ul>

      {editor && (
        <MemberFormDialog
          open
          onOpenChange={(open) => !open && setEditor(null)}
          initialValues={editor.initialValues}
          memberId={editor.memberId}
          onSaved={onChanged}
        />
      )}

      {deleting && (
        <DeleteMemberDialog
          open
          onOpenChange={(open) => !open && setDeleting(null)}
          memberId={deleting.id}
          memberName={deleting.name}
          onDeleted={onChanged}
        />
      )}
    </section>
  )
}
