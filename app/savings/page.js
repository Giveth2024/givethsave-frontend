'use client'

import { useUser } from "@clerk/nextjs"
import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import Edit from "../components/ui/Edit"
import Delete from "../components/ui/Delete"
import axios from "axios"


export default function SavingsPage() {
  const router = useRouter()
  const [goalNames, setGoalNames] = useState([])
  const { user } = useUser()
  const clerkId = user?.id // Clerk’s unique user ID
  const [formData, setFormData] = useState({
    date: "",
    amount: "",
    category: "",
    tags: "",
    fees: "",
    notes: "",
  })

  const [entries, setEntries] = useState([])
  const fetchSavings = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/savings?clerkId=${user.id}`)
      const data = await res.json()

      if (res.ok) {
        setEntries(data || [])
      } else {
        toast.error(`❌ ${data.error || "Unable to fetch savings list"}`)
      }
    } catch (err) {
      console.error(err)
      toast.error("❌ Unable to fetch savings list")
    }
  }

  useEffect(() => {
    if (!user) return // wait until user is loaded


    fetchSavings()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  // Handle field changes
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }


  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/savings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, clerkId }),
      })

      const data = await res.json()
      if (res.ok) {
        toast.success("✅ Savings added successfully!");
        toast.success("Please wait to be redirected:)");
        fetchSavings();
        setFormData({
          date: "",
          amount: "",
          category: "",
          tags: "",
          fees: "",
          notes: "",
        })

        const timer = setTimeout(() => {
          // if (confirm("You have ongoing goals! This will Update the Progress in the Database. Do you want to go to the Goals page?")) {
          // }
          toast.success("Redirecting to Goals Page");
          
          router.push("/goals");
        }, 2000); // 2000ms = 2 seconds
      } else {
        toast.error(`❌ ${data.error || "Something went wrong"}`)

        // Redirect if user is not registered
        if (data.error === "User is not registered") {
          router.push("/")
        }
      }
    } catch (err) {
      console.error("Submit error:", err)
      toast.error("❌ Could not send data to server")
    }
  }

  
  // Fetch goal names from backend
  async function fetchGoalNames() {
    if (!clerkId) return
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/goal-names?clerkId=${clerkId}`)
      setGoalNames(res.data)
    } catch (err) {
      console.error("Error fetching goal names:", err)
    }
  }

  useEffect(() => {
    fetchGoalNames()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clerkId])

  return (
    <>
      <SignedIn>
        <main className="p-4 sm:p-6 lg:p-10 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
          <h1 className="text-3xl sm:text-4xl font-bold mb-8">Savings</h1>

          {/* Add Savings Form */}
          <Card className="mb-8 backdrop-blur bg-white/70 hover:shadow-lg transition">
            <CardHeader>
              <CardTitle>Add New Saving</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                {/* Date */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">Date</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6c47ff]"
                    required
                  />
                </div>

                {/* Amount */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">Amount</label>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    placeholder="UGX 0.00"
                    className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6c47ff]"
                    required
                  />
                </div>

                {/* Category Is The Goal */}
                <div className="flex flex-col">
                    <label className="mb-1 font-medium text-gray-700">Goal</label>
                    <div className="flex gap-2">
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="border rounded px-3 py-2 flex-1 focus:outline-none focus:ring-2 focus:ring-[#6c47ff]"
                      >
                        <option value="" disabled>
                          Select a goal
                        </option>

                        {goalNames.length > 0 ? (
                          goalNames.map((goal) => (
                            <option key={goal.id} value={goal.goal_name}>
                              {goal.goal_name}
                            </option>
                          ))
                        ) : (
                          <option value="">No goals found</option>
                        )}
                      </select>
                    </div>
                  </div>

                {/* Tags */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">Tags</label>
                  <input
                    type="text"
                    name="tags"
                    value={formData.tags}
                    onChange={handleChange}
                    placeholder="Optional"
                    className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6c47ff]"
                  />
                </div>

                {/* Fees */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">Fees</label>
                  <input
                    type="number"
                    name="fees"
                    value={formData.fees}
                    onChange={handleChange}
                    placeholder="0"
                    className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6c47ff]"
                  />
                </div>

                {/* Notes */}
                <div className="flex flex-col sm:col-span-2 lg:col-span-3">
                  <label className="mb-1 font-medium text-gray-700">Notes</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Optional notes..."
                    className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6c47ff] resize-none"
                  />
                </div>

                {/* Submit */}
                <div className="flex items-end">
                  <Button type="submit">Add Saving</Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Savings List */}
          <Card className="backdrop-blur bg-white/70 hover:shadow-lg transition">
            <CardHeader>
              <CardTitle>All Savings</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b text-gray-700">
                    <th className="px-4 py-2 cursor-pointer">Date</th>
                    <th className="px-4 py-2 cursor-pointer">Time</th>
                    <th className="px-4 py-2 cursor-pointer">Amount</th>
                    <th className="px-4 py-2 cursor-pointer">Fees</th>
                    <th className="px-4 py-2 cursor-pointer">Final Amount</th>
                    <th className="px-4 py-2 cursor-pointer">Goal</th>
                    <th className="px-4 py-2 cursor-pointer">Tags</th>
                    <th className="px-4 py-2">Notes</th>
                    <th className="px-4 py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.length > 0 ? (
                    entries.map((entry) => {
                      const finalAmount = parseFloat(entry.amount) - parseFloat(entry.fees)
                      const date = new Date(entry.date).toLocaleDateString("en-UG")
                      return (
                        <tr key={entry.id} className="border-b hover:bg-gray-50 transition">
                          <td className="px-4 py-2">{date}</td>
                          <td className="px-4 py-2">{entry.time}</td>
                          <td className="px-4 py-2">
                            UGX {Number(entry.amount).toLocaleString("en-UG", { maximumFractionDigits: 0 })}
                          </td>
                          <td className="px-4 py-2">
                            UGX {Number(entry.fees).toLocaleString("en-UG", { maximumFractionDigits: 0 })}
                          </td>
                          <td className="px-4 py-2">
                            UGX {Number(finalAmount).toLocaleString("en-UG", { maximumFractionDigits: 0 })}
                          </td>
                          <td className="px-4 py-2">{entry.category}</td>
                          <td className="px-4 py-2">{entry.tags || "-"}</td>
                          <td className="px-4 py-2">{entry.notes || "-"}</td>
                          <td className="px-4 py-2 flex gap-2">
                            <Edit row={entry}  onUpdated={fetchSavings} />  {/* ✅ Pass DB ID instead of index and pass the callback */}
                            <Delete
                              id={entry.id}
                              clerkId={entry.clerk_id}
                              onDeleted={(deletedId) =>
                                setEntries((prev) => prev.filter((e) => e.id !== deletedId))
                              }
                            />
                          </td>
                        </tr>
                      )
                    })

                  ) : (
                    <tr>
                      <td colSpan="9" className="px-4 py-2 text-center text-gray-500">
                        No savings found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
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
