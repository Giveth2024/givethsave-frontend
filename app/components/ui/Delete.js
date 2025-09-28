import { useState } from "react"
import toast from "react-hot-toast"

export default function Delete({ id, clerkId, onDeleted }) {
  const [confirmOpen, setConfirmOpen] = useState(false)

  const handleDelete = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/savings/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clerkId }),
      })

      const data = await res.json()

      if (res.ok) {
        toast.success("🗑️ Saving deleted successfully")
        setConfirmOpen(false)
        onDeleted?.(id) // callback to remove row from UI
      } else {
        toast.error(`❌ ${data.error || "Unable to delete saving"}`)
      }
    } catch (err) {
      toast.error("❌ Server error while deleting")
    }
  }

  return (
    <>
      {/* Delete button */}
      <button
        onClick={() => setConfirmOpen(true)}
        className="px-3 py-1.5 text-sm font-medium text-red-600 border border-red-300 rounded-lg bg-red-50 hover:bg-red-100 hover:text-red-700 transition-colors duration-200"
      >
        🗑️ Delete
      </button>

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 shadow-lg max-w-sm w-full text-center">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Confirm Delete
            </h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this saving? This action cannot be undone.
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
