export default function Loading() {
  return (
    <div className="page-shell-medium">
      <div className="h-6 shimmer rounded w-20 mb-4" />
      <div className="h-9 shimmer rounded-xl w-72 mb-3" />
      <div className="h-4 shimmer rounded w-48 mb-8" />
      <div className="h-28 shimmer rounded-2xl mb-4" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="h-44 shimmer rounded-2xl" />
        <div className="h-44 shimmer rounded-2xl" />
      </div>
      <div className="h-44 shimmer rounded-2xl" />
    </div>
  )
}
