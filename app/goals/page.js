'use client'

import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import { Progress } from "../components/ui/Progress"
import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs"
import { useUser } from "@clerk/nextjs"
import axios from "axios"
import DeleteGoal from "../components/ui/DeleteGoal"

export default function GoalsPage() {
  const [goals, setGoals] = useState([])
  const [goalName, setGoalName] = useState("")
  const [targetAmount, setTargetAmount] = useState("")
  const [dueDate, setDueDate] = useState("")
  const { user } = useUser()
  const clerk_Id = user?.id // Clerk’s unique user ID

  // Fetch goals from backend
  async function fetchGoals(clerkId) {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/goals?clerkId=${clerkId}`)
      setGoals(res.data)
    } catch (err) {
      console.error("Error fetching goals:", err)
    }
  }

  useEffect(() => {
    // Replace with actual Clerk user id
    const clerkId = clerk_Id;
    if(clerkId !== undefined)
    {
      fetchGoals(clerkId)
    }
  }, [clerk_Id])
  
  
  async function handleSubmit(e) {
    e.preventDefault()
    const clerkId = clerk_Id
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/goals`, {
        goalName,
        targetAmount,
        dueDate: dueDate || null,
        clerkId
      })

      // Refresh goals list
      fetchGoals(clerkId)

      // Reset form
      setGoalName("")
      setTargetAmount("")
      setDueDate("")
    } catch (err) {
      console.error("Error creating goal:", err)
    }
  }

  async function updateGoalProgress(goalId, newProgress, newStatus) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/goals/update-progress/${goalId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clerkId: clerk_Id,
        progress: newProgress,
        status: newStatus
      })
    })

    const data = await res.json()
    if (!res.ok) throw new Error(data.error || "Unable to update goal")
    return data
  } catch (err) {
    console.error("Update goal error:", err)
    toast.error(`❌ ${err.message}`)
  }
}

  return (
    <>
      <SignedIn>
        <main className="p-4 sm:p-6 lg:p-10 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
          <h1 className="text-3xl sm:text-4xl font-bold mb-8">Goals</h1>

          {/* Create Goal Form */}
          <Card className="mb-8 backdrop-blur bg-white/70 hover:shadow-lg transition">
            <CardHeader>
              <CardTitle>Create New Goal</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end"
              >
                {/* Goal Name */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">Goal Name</label>
                  <input
                    type="text"
                    value={goalName}
                    onChange={(e) => setGoalName(e.target.value)}
                    placeholder="e.g., Emergency Fund"
                    className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6c47ff]"
                    required
                  />
                </div>

                {/* Target Amount */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">Target Amount</label>
                  <input
                    type="number"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    placeholder="UGX 0.00"
                    className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6c47ff]"
                    required
                  />
                </div>

                {/* Due Date */}
                <div className="flex flex-col">
                  <label className="mb-1 font-medium text-gray-700">Due Date (Optional)</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6c47ff]"
                  />
                </div>

                {/* Submit */}
                <div className="flex items-end">
                  <Button type="submit">Add Goal</Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Goals List */}
          <Card className="backdrop-blur bg-white/70 hover:shadow-lg transition">
            <CardHeader>
              <CardTitle>All Goals</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b text-gray-700">
                    <th className="px-4 py-2">Goal</th>
                    <th className="px-4 py-2">Entries</th>
                    <th className="px-4 py-2">Target</th>
                    <th className="px-4 py-2">Progress</th>
                    <th className="px-4 py-2">Due Date</th>
                    <th className="px-4 py-2">Status</th>
                    <th className="px-4 py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {goals.map((goal) => {
                      const progress = parseFloat(goal.progress) || 0
                      const target = parseFloat(goal.target_amount) || 0
                      const dueDateObj = goal.due_date ? new Date(goal.due_date) : null
                      const today = new Date()
                      
                      let computedStatus = goal.status

                      // Determine status based on progress and due date
                      if (progress >= target) {
                        computedStatus = "Completed"
                      } else if (dueDateObj && today > dueDateObj) {
                        computedStatus = "Failed"
                      } else {
                        computedStatus = "Ongoing"
                      }

                      // Always update the backend if progress or status has changed
                      if (progress !== goal.progress || computedStatus !== goal.status) {
                        updateGoalProgress(goal.id, progress, computedStatus)
                      }

                      const dueDate = dueDateObj ? dueDateObj.toLocaleDateString("en-UG") : "-"

                    return (
                      <tr key={goal.id} className="border-b hover:bg-gray-50 transition">
                        <td className="px-4 py-2 font-medium">{goal.goal_name}</td>
                        <td className="px-4 py-2">{goal.total_entries}</td>
                        <td className="px-4 py-2">
                          UGX {Number(goal.target_amount).toLocaleString("en-UG", { maximumFractionDigits: 0 })}
                        </td>
                        <td className="px-4 py-2 w-60">
                          <Progress value={Math.min((progress / target) * 100, 100)} className="h-4 rounded" />
                          <p className="text-xs text-gray-500 mt-1">
                            UGX {progress.toLocaleString("en-UG", { maximumFractionDigits: 0 })} / 
                            UGX {target.toLocaleString("en-UG", { maximumFractionDigits: 0 })}
                          </p>
                        </td>
                        <td className="px-4 py-2">{dueDate}</td>
                        <td className="px-4 py-2">
                          <span
                            className={`px-2 py-1 rounded text-white text-xs ${
                              computedStatus === "Ongoing"
                                ? "bg-[#6c47ff]"
                                : computedStatus === "Completed"
                                ? "bg-green-500"
                                : "bg-red-500"
                            }`}
                          >
                            {computedStatus}
                          </span>
                        </td>
                        <td className="px-4 py-2 flex gap-2">
                          <DeleteGoal id={goal.id} clerkId={user.id} onDeleted={fetchGoals} />
                        </td>
                      </tr>
                    )
                  })}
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
