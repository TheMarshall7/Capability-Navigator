export default function Loading() {
  return (
    <div className="page-shell">
      <div className="h-6 shimmer rounded w-32 mb-4" />
      <div className="h-9 shimmer rounded-xl w-80 mb-3" />
      <div className="h-4 shimmer rounded w-full max-w-md mb-8" />
      <div className="flex gap-4 mb-8">
        <div className="h-10 shimmer rounded-xl w-44" />
        <div className="h-10 shimmer rounded-xl w-44" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-48 shimmer rounded-2xl" />
        <div className="h-48 shimmer rounded-2xl" />
        <div className="h-48 shimmer rounded-2xl" />
        <div className="h-48 shimmer rounded-2xl" />
      </div>
    </div>
  )
}
