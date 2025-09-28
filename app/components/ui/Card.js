export function Card({ children, className }) {
  return (
    <div className={`bg-white rounded-2xl shadow p-4 ${className || ""}`}>
      {children}
    </div>
  )
}

export function CardHeader({ children }) {
  return <div className="mb-2">{children}</div>
}

export function CardTitle({ children }) {
  return <h2 className="text-lg font-semibold">{children}</h2>
}

export function CardContent({ children, className }) {
  return <div className={className}>{children}</div>
}
