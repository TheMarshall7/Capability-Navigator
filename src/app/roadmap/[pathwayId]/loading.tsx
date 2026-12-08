export default function Loading() {
  return (
    <div className="page-shell-medium">
      <div className="h-4 shimmer rounded w-32 mb-6" />
      <div className="h-6 shimmer rounded w-20 mb-4" />
      <div className="h-9 shimmer rounded-xl w-80 mb-2" />
      <div className="h-4 shimmer rounded w-48 mb-8" />
      <div className="grid grid-cols-2 gap-4 mb-5">
        <div className="h-48 shimmer rounded-2xl" />
        <div className="h-48 shimmer rounded-2xl" />
      </div>
      <div className="h-64 shimmer rounded-2xl mb-5" />
      <div className="grid grid-cols-3 gap-4">
        <div className="h-40 shimmer rounded-2xl" />
        <div className="h-40 shimmer rounded-2xl" />
        <div className="h-40 shimmer rounded-2xl" />
      </div>
    </div>
  )
}
