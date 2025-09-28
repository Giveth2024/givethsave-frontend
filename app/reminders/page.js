'use client'

import { useState, useEffect } from "react"
import { Button } from "../components/ui/Button"
import { SignedIn, SignedOut, SignInButton, useUser } from "@clerk/nextjs"

export default function RemindersPage() {
  const { user } = useUser()
  const clerkId = user?.id

  const [reminders, setReminders] = useState([])
  const [newReminder, setNewReminder] = useState({ title: "", amount: "", time: "", active: true })
  const [editingIndex, setEditingIndex] = useState(null)

  // Fetch reminders from backend
  const fetchReminders = async () => {
    if (!clerkId) return
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reminders?clerkId=${clerkId}`)
      const data = await res.json()
      setReminders(data)
      console.log("📥 Fetched Reminders:", JSON.stringify(data, null, 2))
    } catch (err) {
      console.error("❌ Failed to fetch reminders:", err)
    }
  }

  useEffect(() => {
    fetchReminders()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clerkId])

  // Add new reminder
  const addReminder = async (e) => {
    e.preventDefault()
    if (!clerkId) return

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reminders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newReminder, clerkId })
      })
      const data = await res.json()
      setReminders(prev => [...prev, data])
      setNewReminder({ title: "", amount: "", time: "", active: true })
      console.log("➕ Added Reminder:", JSON.stringify(data, null, 2))
    } catch (err) {
      console.error("❌ Failed to add reminder:", err)
    }
  }

  // Toggle active
  const toggleActive = async (i) => {
    if (!clerkId) return
    const r = reminders[i]
    const updatedReminder = { ...r, active: !r.active }

    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reminders/${r.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...updatedReminder, clerkId })
      })
      const updated = [...reminders]
      updated[i] = updatedReminder
      setReminders(updated)
      console.log("🔄 Toggled Active:", JSON.stringify(updated, null, 2))
    } catch (err) {
      console.error("❌ Failed to toggle active:", err)
    }
  }

  // Delete reminder
  const deleteReminder = async (i) => {
    if (!clerkId) return
    const r = reminders[i]

    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reminders/${r.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clerkId })
      })
      const updated = reminders.filter((_, idx) => idx !== i)
      setReminders(updated)
      console.log("🗑️ Deleted Reminder:", JSON.stringify(updated, null, 2))
    } catch (err) {
      console.error("❌ Failed to delete reminder:", err)
    }
  }

  // Save edited reminder
  const saveEdit = async (i) => {
    if (!clerkId) return
    const r = reminders[i]

    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reminders/${r.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...r, clerkId })
      })
      setEditingIndex(null)
      console.log("✏️ Edited Reminder:", JSON.stringify(reminders, null, 2))
    } catch (err) {
      console.error("❌ Failed to save edit:", err)
    }
  }

  return (
    <>
      <SignedIn>
        <main className="p-4 sm:p-6 lg:p-10 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
          <h1 className="text-3xl sm:text-4xl font-bold mb-8">Daily Reminders</h1>

          {/* Create Reminder Form */}
          <div className="mb-8 backdrop-blur bg-white/70 hover:shadow-lg transition p-4 rounded-lg">
            <h2 className="text-xl font-semibold mb-4">Create New Reminder</h2>
            <form className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end" onSubmit={addReminder}>
              <div className="flex flex-col">
                <label className="mb-1 font-medium text-gray-700">Title</label>
                <input type="text" value={newReminder.title} onChange={(e) => setNewReminder({ ...newReminder, title: e.target.value })} placeholder="e.g., Save UGX 100 daily" className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6c47ff]" />
              </div>
              <div className="flex flex-col">
                <label className="mb-1 font-medium text-gray-700">Amount</label>
                <input type="number" value={newReminder.amount} onChange={(e) => setNewReminder({ ...newReminder, amount: e.target.value })} placeholder="UGX 0.00" className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6c47ff]" />
              </div>
              <div className="flex flex-col">
                <label className="mb-1 font-medium text-gray-700">Time</label>
                <input type="time" value={newReminder.time} onChange={(e) => setNewReminder({ ...newReminder, time: e.target.value })} className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6c47ff]" />
              </div>
              <div className="flex items-end">
                <Button>Add Reminder</Button>
              </div>
            </form>
          </div>

          {/* Reminders List */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">All Reminders</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {reminders.map((r, i) => (
                <div key={r.id} className="p-4 rounded-lg backdrop-blur bg-white/70 hover:shadow-lg transition">
                  {editingIndex === i ? (
                    <div className="flex flex-col gap-2">
                      <input type="text" value={r.title} onChange={(e) => { const updated = [...reminders]; updated[i].title = e.target.value; setReminders(updated) }} className="border rounded px-2 py-1" />
                      <input type="number" value={r.amount} onChange={(e) => { const updated = [...reminders]; updated[i].amount = e.target.value; setReminders(updated) }} className="border rounded px-2 py-1" />
                      <input type="time" value={r.time} onChange={(e) => { const updated = [...reminders]; updated[i].time = e.target.value; setReminders(updated) }} className="border rounded px-2 py-1" />
                      <div className="flex gap-2 mt-2">
                        <Button variant="secondary" className="px-2 py-1 text-sm" onClick={() => saveEdit(i)}>Save</Button>
                        <Button variant="secondary" className="px-2 py-1 text-sm" onClick={() => setEditingIndex(null)}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h3 className="font-medium text-lg">{r.title}</h3>
                      <p className="mt-1 text-gray-500">Amount: UGX {r.amount}</p>
                      <p className="mt-1 text-gray-500">Time: {r.time}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <label className="flex items-center gap-2">
                          <input type="checkbox" checked={r.active} onChange={() => toggleActive(i)} />
                          Active
                        </label>
                        <div className="flex gap-2">
                          <Button variant="secondary" className="px-2 py-1 text-sm" onClick={() => setEditingIndex(i)}>Edit</Button>
                          <Button variant="secondary" className="px-2 py-1 text-sm" onClick={() => deleteReminder(i)}>Delete</Button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </main>
      </SignedIn>

      <SignedOut>
        <div className="text-center p-10">
          <p className="mb-4">You must be signed in to access this page.</p>
          <SignInButton>
            <button className="px-4 py-2 rounded bg-[#6c47ff] text-white">Sign In</button>
          </SignInButton>
        </div>
      </SignedOut>
    </>
  )
}
