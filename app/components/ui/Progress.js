export function Progress({ value, className }) {
  return (
    <div className={`w-full h-3 bg-gray-200 rounded-full ${className || ""}`}>
      <div
        className="h-3 bg-[#6c47ff] rounded-full transition-all duration-300"
        style={{ width: `${value}%` }}
      />
    </div>
  )
}
