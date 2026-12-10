import { useState } from 'react'
import { ChevronDown, Pencil, Plus, Trash2, X } from 'lucide-react'
import { DeleteMemberDialog } from '@/components/DeleteMemberDialog'
import { MemberFormDialog } from '@/components/MemberFormDialog'
import { Button } from '@/components/ui/button'
import { useMembers } from '@/context/MembersContext'
import { cn } from '@/lib/utils'
import { MEMBER_COLORS } from '@/lib/members'
import type { MemberFormValues } from '@/lib/members'
import type { Member } from '@/types'

interface Editor {
  initialValues: MemberFormValues
  // Set when editing an existing member.
  memberId?: number
}

// Single selection: a member id, "none" (appointments without members) or null (no filter).
export type MemberFilter = number | 'none' | null

interface MemberListProps {
  filter: MemberFilter
  onFilterChange: (filter: MemberFilter) => void
  // Called after a member was saved or deleted, so the calendar can refetch
  // (event colors come from the members inside each appointment).
  onChanged?: () => void
  // Adds a chevron to collapse the section. The choice is remembered in localStorage.
  collapsible?: boolean
}

const OPEN_KEY = 'morrow-members-open'

// Open the first time; afterwards whatever the user chose. Storage can be blocked, so it is guarded.
function readOpen(): boolean {
  try {
    return localStorage.getItem(OPEN_KEY) !== 'false'
  } catch {
    return true
  }
}

function saveOpen(open: boolean) {
  try {
    localStorage.setItem(OPEN_KEY, String(open))
  } catch {
    // Storage unavailable: the choice is just not remembered.
  }
}

export function MemberList({ filter, onFilterChange, onChanged, collapsible = false }: MemberListProps) {
  const { members, loading, error } = useMembers()
  const [open, setOpen] = useState(readOpen)
  const expanded = !collapsible || open

  function toggleOpen() {
    setOpen(!open)
    saveOpen(!open)
  }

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

  // While collapsed, an active filter would be invisible: show it as a chip next to the title.
  const filterLabel =
    filter === 'none' ? 'No members' : members.find((member) => member.id === filter)?.name
  const showFilterChip = !expanded && filter !== null && filterLabel !== undefined

  return (
    <section aria-label="Members" className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {collapsible && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-expanded={expanded}
              aria-label={expanded ? 'Collapse members' : 'Expand members'}
              className="rounded-lg"
              onClick={toggleOpen}
            >
              <ChevronDown className={cn('transition-transform', !expanded && '-rotate-90')} />
            </Button>
          )}
          <h2 className="font-serif text-xl text-gray-900">Members</h2>
          {showFilterChip && (
            <button
              type="button"
              aria-label={`Clear filter: ${filterLabel}`}
              onClick={() => onFilterChange(null)}
              className="ml-1 flex min-w-0 items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-900 hover:bg-gray-200"
            >
              <span className="max-w-16 truncate">{filterLabel}</span>
              <X className="size-3 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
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

      {expanded && (
        <>
          {loading && <p className="text-sm text-gray-700">Loading members…</p>}
          {error && <p className="text-sm text-gray-900">Could not load the members.</p>}
          {!loading && !error && members.length === 0 && (
            <p className="text-sm text-gray-700">No members yet.</p>
          )}

          <button
            type="button"
            aria-pressed={filter === 'none'}
            onClick={() => onFilterChange(filter === 'none' ? null : 'none')}
            className={cn(
              'self-start rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-900 hover:bg-gray-100',
              filter === 'none' && 'border-gray-900 bg-gray-100',
            )}
          >
            No members
          </button>

          <ul className="flex flex-col gap-1">
            {members.map((member) => (
              <li
                key={member.id}
                className={cn(
                  'flex items-center gap-1 rounded-xl px-1',
                  filter === member.id && 'bg-gray-100 ring-1 ring-gray-900',
                )}
              >
                <button
                  type="button"
                  aria-pressed={filter === member.id}
                  onClick={() => onFilterChange(filter === member.id ? null : member.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-1 py-1.5 text-left hover:bg-[#F6DCCB]/40"
                >
                  <span
                    aria-hidden="true"
                    className="size-3 shrink-0 rounded-full"
                    style={{ backgroundColor: member.color }}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-gray-900">{member.name}</span>
                    {member.category && (
                      <span className="block truncate text-xs text-gray-600">
                        {member.category}
                      </span>
                    )}
                  </span>
                </button>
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
        </>
      )}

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
          onDeleted={() => {
            // A deleted member cannot stay selected as the filter.
            if (filter === deleting.id) onFilterChange(null)
            onChanged?.()
          }}
        />
      )}
    </section>
  )
}
