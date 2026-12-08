export default function Loading() {
  return (
    <div className="page-shell">
      <div className="h-8 shimmer rounded-xl w-64 mb-3" />
      <div className="h-4 shimmer rounded w-96 mb-10" />
      <div className="h-24 shimmer rounded-2xl mb-4" />
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="h-36 shimmer rounded-2xl" />
        <div className="h-36 shimmer rounded-2xl" />
        <div className="h-36 shimmer rounded-2xl" />
      </div>
      <div className="h-20 shimmer rounded-2xl" />
    </div>
  )
}
