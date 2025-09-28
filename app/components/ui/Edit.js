import { useState } from "react"
import toast from "react-hot-toast"

export default function Edit({ row, onUpdated }) {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    amount: row.amount || "",
    category: row.category || "",
    tags: row.tags || "",
    fees: row.fees || "",
    notes: row.notes || "",
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/savings/${row.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, clerkId: row.clerk_id }), // ✅ include clerkId
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to update")

        toast.success("✅ Savings updated successfully!");
      setOpen(false)

      if (onUpdated) onUpdated() // optional callback to refresh table
    } catch (err) {
      toast.error("❌ Could not send data to server")
      console.log("❌ " + err.message)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="px-3 py-1.5 text-sm font-medium text-indigo-600 border border-indigo-300 rounded-lg bg-indigo-50 hover:bg-indigo-100"
      >
        Edit
      </button>

      {open && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-100 shadow-lg rounded-2xl p-6 w-96">
            <h2 className="text-xl font-semibold mb-4 text-gray-800 text-center">
              ✏️ Edit Savings
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="Amount (UGX)"
                className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-indigo-400 outline-none"
              />

              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="Category (e.g. Transport)"
                className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-indigo-400 outline-none"
              />

              <input
                type="text"
                name="tags"
                value={formData.tags || ""}
                onChange={handleChange}
                placeholder="Tags (optional)"
                className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-indigo-400 outline-none"
              />

              <input
                type="number"
                name="fees"
                value={formData.fees}
                onChange={handleChange}
                placeholder="Fees (UGX)"
                className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-indigo-400 outline-none"
              />

              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Notes (optional)"
                rows="3"
                className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-indigo-400 outline-none"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
