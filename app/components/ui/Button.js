export function Button({ children, onClick, variant = "primary" }) {
  const base = "px-4 py-2 rounded-lg font-medium text-sm cursor-pointer"
  const styles = {
    primary: "bg-[#6c47ff] text-white hover:bg-[#5533cc]",
    secondary: "bg-gray-200 text-black hover:bg-gray-300",
  }

  return (
    <button onClick={onClick} className={`${base} ${styles[variant]}`}>
      {children}
    </button>
  )
}
