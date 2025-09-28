'use client'

import { useEffect, useState } from "react"
import { useUser } from "@clerk/nextjs"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import { Progress } from "../components/ui/Progress"
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs"
import toast from "react-hot-toast"
import axios from "axios"
import { useRouter } from "next/navigation"


export default function DashboardPage() {
    const { user } = useUser();
    const router = useRouter();
    const [totalSaved, setTotalSaved] = useState(0)
    const [recentAchievements, setRecentAchievements] = useState([])
    const [pieData, setPieData] = useState([])
    const COLORS = ["#6c47ff", "#34d399", "#f87171", "#fbbf24", "#60a5fa"]
    const [currentGoal, setCurrentGoal] = useState(null);
    const [lineData, setLineData] = useState([]);
    const [filter, setFilter] = useState("day"); // all, day, month, year
    const [achievements, setAchievements] = useState([]);

    useEffect(() => {
    if (!user?.id) return;

    const fetchCurrentGoal = async () => {
        try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/goals/ongoing?clerkId=${user.id}`);
        setCurrentGoal(res.data); // null if none
        } catch (err) {
        console.error("Error fetching current goal:", err);
        }
    }

    fetchCurrentGoal();
    }, [user?.id]);


    // useEffect(() => {
    //     if (!user?.id) return

    //     const fetchAchievements = async () => {
    //         try {
    //             const res = await axios.get(
    //                 `${process.env.NEXT_PUBLIC_API_URL}/achievements?clerkId=${user.id}`
    //             )
    //         setTotalSaved(res.data.totalSaved || 0)
    //         const achievementsData = res.data.achievements || [];

    //         // Sort by completed_at descending to get most recent first
    //         achievementsData.sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at));

    //         // Keep only the 10 most recent
    //         const recentAchievements = achievementsData.slice(0, 10);

    //         setRecentAchievements(recentAchievements);
    //         setAchievements(recentAchievements);

    //             // ✅ Transform achievements → pieData
    //         const grouped = res.data.achievements.reduce((acc, ach) => {
    //         if (!acc[ach.goal_name]) acc[ach.goal_name] = 0
    //         acc[ach.goal_name] += Number(ach.target_amount)
    //         return acc
    //         }, {})

    //         const pie = Object.entries(grouped).map(([name, value]) => ({
    //         name,
    //         value: Number(value),
    //         }))

    //         setPieData(pie.length ? pie : [{ name: "No Completed Goals", value: 1 }])

    //         } catch (err) {
    //         console.error("Error fetching achievements:", err)
    //         }
    //     }

    //     fetchAchievements()
    // }, [user?.id])

    // Transform achievements → lineData based on filter
    
    useEffect(() => {
        if (!user?.id) return;

        const fetchAchievements = async () => {
            try {
                const res = await axios.get(
                    `${process.env.NEXT_PUBLIC_API_URL}/achievements?clerkId=${user.id}`
                );

                // Sort achievements by most recent first
                let achievementsData = res.data.achievements || [];
                achievementsData.sort(
                    (a, b) => new Date(b.completed_at) - new Date(a.completed_at)
                );

                // Limit to 10 most recent
                achievementsData = achievementsData.slice(0, 10);

                setRecentAchievements(achievementsData);
                setAchievements(achievementsData);

                // -------------------- Pie Chart --------------------
                const grouped = achievementsData.reduce((acc, ach) => {
                    if (!acc[ach.goal_name]) acc[ach.goal_name] = 0;
                    acc[ach.goal_name] += Number(ach.target_amount);
                    return acc;
                }, {});

                const pie = Object.entries(grouped).map(([name, value]) => ({
                    name,
                    value: Number(value),
                }));

                setPieData(pie.length ? pie : [{ name: "No Completed Goals", value: 1 }]);
                // ---------------------------------------------------

            } catch (err) {
                console.error("Error fetching achievements:", err);
            }
        };

        fetchAchievements();
    }, [user?.id]);

    
    useEffect(() => {
        if (!user?.id) return;

        const fetchAchievements = async () => {
        try {
            const res = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/achievements?clerkId=${user.id}`
            );
            const data = res.data.achievements || [];

            let grouped = {};

            data.forEach((ach) => {
            const date = new Date(ach.completed_at);
            let key;

            switch (filter) {
                case "day":
                const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
                key = days[date.getDay()];
                break;
                case "week": {
                const oneJan = new Date(date.getFullYear(), 0, 1);
                const weekNumber = Math.ceil(
                    (((date - oneJan) / 86400000 + oneJan.getDay() + 1) / 7)
                );
                key = `Week ${weekNumber}, ${date.getFullYear()}`;
                break;
                }
                case "month":
                key = `${date.getMonth() + 1}-${date.getFullYear()}`;
                break;
                case "year":
                key = `${date.getFullYear()}`;
                break;
                case "all":
                key = date.toISOString().split("T")[0];
                break;
                default:
                key = date.toLocaleDateString("en-UG");
            }

            if (!grouped[key]) grouped[key] = 0;
            grouped[key] += Number(ach.target_amount);
            });

            // Sort keys by actual date
            const sortedKeys = Object.keys(grouped).sort((a, b) => new Date(a) - new Date(b));

            // Make data cumulative
            let cumulative = 0;
            const chartData = sortedKeys.map((key) => {
            cumulative += grouped[key];
            return { date: key, savings: cumulative };
            });

            setLineData(chartData);
        } catch (err) {
            console.error("Error fetching achievements:", err);
        }
        };

        fetchAchievements();
    }, [user?.id, filter]);

    
    useEffect(() => {
        if (!user) return  // Wait until user is loaded

        const sendUserIdToServer = async () => {
        // console.log("User Data to send to server:", user.id)

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ clerkId: user.id }),
            })

            const data = await res.json()
            console.log("Server response:", data)
            if (res.ok) {
                toast.success(data.message) // Show success toast
            } else {
                toast.error(data.error || "Unable to register user") // Show error toast
            }
        } catch (err) {
            console.error("Error sending userId:", err)
        }
        }

        sendUserIdToServer()
    }, [user])  // re-run when user becomes available

    useEffect(() => {
    if (!user?.id) return;

    const fetchTotalSaved = async () => {
        try {
        const res = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL}/achievements/total-saved?clerkId=${user.id}`
        );
        setTotalSaved(res.data.totalSaved || 0);
        console.log("Total Saved:", res.data.totalSaved);
        } catch (err) {
        console.error("Error fetching total saved:", err);
        }
    };

    fetchTotalSaved();
    }, [user?.id]);

    
  return (
    <>
        <SignedIn>
            <main className="p-4 sm:p-6 lg:p-10 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
            <h1 className="text-3xl sm:text-4xl font-bold mb-8">My Dashboard</h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Goal Progress */}
                <Card className="sm:col-span-2 lg:col-span-2 backdrop-blur bg-white/70 hover:shadow-lg transition">
                <CardHeader>
                    <CardTitle>Current Goal Progress</CardTitle>
                </CardHeader>
                <CardContent>
                    {currentGoal ? (
                    <>
                        <Progress 
                        value={Math.min((currentGoal.progress / currentGoal.target_amount) * 100, 100)} 
                        className="w-full" 
                        />
                        <p className="mt-3 text-gray-600 text-sm">
                        {"You’re"} {Math.floor((currentGoal.progress / currentGoal.target_amount) * 100)}% towards your goal &quot;{currentGoal.goal_name}&quot; 🎯
                        </p>
                    </>
                    ) : (
                    <p className="text-gray-500 text-sm">No ongoing goals</p>
                    )}
                </CardContent>
                </Card>


                {/* Total Saved */}
                <Card className="backdrop-blur bg-white/70 hover:shadow-lg transition">
                <CardHeader>
                    <CardTitle>Total Saved</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-4xl font-extrabold text-[#6c47ff]">
                    UGX {Number(totalSaved).toLocaleString("en-UG", { maximumFractionDigits: 0 })}
                    </p>
                    <p className="text-gray-500 mt-2 text-sm">After fees</p>
                </CardContent>
                </Card>

                {/* Recent Completed Goals */}
                <Card className="sm:col-span-2 lg:col-span-2 backdrop-blur bg-white/70 hover:shadow-lg transition">
                <CardHeader>
                    <CardTitle>Most Recent Completed Goals</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-3">
                    {recentAchievements.length > 0 ? (
                        recentAchievements.map((goal, i) => (
                        <li key={i} className="flex justify-between text-sm border-b pb-2">
                            <span className="font-medium">
                            {goal.goal_name} — UGX {Number(goal.target_amount).toLocaleString()}
                            </span>
                            <span className="text-gray-500">
                            {new Date(goal.completed_at).toLocaleDateString("en-UG")}
                            </span>
                        </li>
                        ))
                    ) : (
                        <p className="text-gray-500 text-sm">No completed goals yet</p>
                    )}
                    </ul>
                </CardContent>
                </Card>

                {/* Pie Chart */}
                <Card className="backdrop-blur bg-white/70 hover:shadow-lg transition">
                <CardHeader>
                    <CardTitle>Goal Distribution</CardTitle>
                </CardHeader>
                <CardContent className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={90}
                        >
                        {pieData.map((entry, index) => (
                            <Cell key={index} fill={COLORS[index % COLORS.length]} />
                        ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                    </ResponsiveContainer>
                </CardContent>
                </Card>

                {/* Line Chart */}
                <Card className="sm:col-span-2 lg:col-span-3 backdrop-blur bg-white/70 hover:shadow-lg transition">
                    <CardHeader className="flex justify-between items-center">
                        <CardTitle>Savings Trend</CardTitle>
                        <div className="flex gap-2">
                        {["day", "week", "month", "year", "all"].map((f) => (
                            <Button key={f} onClick={() => setFilter(f)}>
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                            </Button>
                        ))}
                        </div>
                    </CardHeader>

                    <CardContent className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={lineData}>
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip />
                            <Line type="monotone" dataKey="savings" stroke="#6c47ff" strokeWidth={3} />
                        </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                    </Card>



                {/* Quick Actions */}
                <Card className="sm:col-span-2 lg:col-span-3 backdrop-blur bg-white/70 hover:shadow-lg transition">
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-4">
                <Button onClick={() => router.push("/savings")}>Add Saving</Button>
                <Button variant="secondary" onClick={() => router.push("/goals")}>
                    Create Goal
                </Button>
                </CardContent>
                </Card>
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

