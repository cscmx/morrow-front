import { LogOut, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

interface SettingsMenuProps {
  onLogout: () => void
}

// Settings button that opens a popover upwards with the Logout action.
export function SettingsMenu({ onLogout }: SettingsMenuProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Settings">
          <Settings />
        </Button>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" className="w-44 rounded-xl bg-white p-1">
        <Button variant="ghost" className="w-full justify-start text-gray-900" onClick={onLogout}>
          <LogOut />
          Log out
        </Button>
      </PopoverContent>
    </Popover>
  )
}
