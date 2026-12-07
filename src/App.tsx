import { Button } from '@/components/ui/button'

function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-5xl tracking-wide">MORROW</h1>
      <p className="text-muted-foreground">Your days, thoughtfully arranged</p>
      <div className="rounded-2xl bg-white p-6 shadow-md">
        <Button>Get Started</Button>
      </div>
    </main>
  )
}

export default App
