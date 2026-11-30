export default function LoadingSpinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate/60">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-mist border-t-ink" />
      <p className="text-sm">{label}</p>
    </div>
  )
}
