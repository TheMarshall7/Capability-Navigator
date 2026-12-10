export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-yb-line rounded-full animate-spin" style={{ borderTopColor: 'rgb(var(--yb-600))' }} />
    </div>
  )
}
