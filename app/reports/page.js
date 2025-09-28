'use client'

import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts"
import { SignedIn, SignedOut, SignInButton, useUser } from "@clerk/nextjs"
import axios from "axios"
import { utils, writeFile } from "xlsx"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

// Helper function to format a date to 'YYYY-MM-DD' string (for consistent daily keys)
const formatToDayKey = (date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

export default function ReportsPage() {
    const { user } = useUser()

    const [achievements, setAchievements] = useState([])
    const [savingsData, setSavingsData] = useState([])
    const [categoryData, setCategoryData] = useState([])
    const [timeFilter, setTimeFilter] = useState('12M'); 

    const COLORS = [
        "#6c47ff", "#2C3E50", "#1A5276", "#1F618D", "#2874A6", 
        "#17A589", "#229954", "#9A7D0A", "#A04000", "#76448A", 
        "#B03A2E", "#616A6B", "#4A235A", "#0E6655", "#78281F"
    ];
    
    const filters = [
        { label: '7 Days', value: '7D' },
        { label: '14 Days', value: '14D' },
        { label: '1 Month', value: '1M' },
        { label: '3 Months', value: '3M' },
        { label: '12 Months', value: '12M' },
        { label: 'All Time', value: 'All' },
    ];

    // 1. Data Fetching (runs once on user load)
    useEffect(() => {
        if (!user?.id) return

        const fetchAchievements = async () => {
            try {
                // IMPORTANT: Ensure your API response for completed_at is a proper date string (like ISO 8601)
                const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/achievements?clerkId=${user.id}`)
                const data = res.data.achievements || []

                // Sort by most recent first
                const sortedData = data.sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))
                setAchievements(sortedData)
            } catch (err) {
                console.error("Error fetching achievements:", err)
            }
        }

        fetchAchievements()
    }, [user?.id])
    
    // 2. Line Chart Data Processing (FIXED for consistent daily key generation)
    useEffect(() => {
        if (achievements.length === 0) {
            setSavingsData([]);
            return;
        }

        const processSavingsData = () => {
            const now = new Date();
            let startDate = new Date();
            let unit = 'month';

            switch (timeFilter) {
                case '7D':
                case '14D':
                case '1M':
                    startDate.setDate(now.getDate() - (timeFilter === '7D' ? 7 : timeFilter === '14D' ? 14 : 30));
                    unit = 'day';
                    break;
                case '3M':
                    startDate.setMonth(now.getMonth() - 3);
                    startDate.setDate(1); 
                    unit = 'month';
                    break;
                case '12M':
                    startDate.setFullYear(now.getFullYear() - 1);
                    startDate.setDate(1);
                    unit = 'month';
                    break;
                case 'All':
                    const oldestAchievement = achievements[achievements.length - 1];
                    if (oldestAchievement?.completed_at) {
                        startDate = new Date(oldestAchievement.completed_at);
                        startDate.setDate(1);
                    } else {
                        return [];
                    }
                    unit = 'month';
                    break;
            }
            startDate.setHours(0, 0, 0, 0);

            const timeMap = {};
            let current = new Date(startDate);
            const end = new Date(now);

            // 1. Initialize the timeMap with empty slots
            while (current <= end) {
                let key;
                if (unit === 'day') {
                    // Use robust YYYY-MM-DD format for key
                    key = formatToDayKey(current);
                    current.setDate(current.getDate() + 1);
                } else {
                    key = current.toLocaleString("default", { month: "short", year: "numeric" });
                    current.setMonth(current.getMonth() + 1);
                }
                timeMap[key] = 0;
            }

            // 2. Aggregate achievements into the timeMap
            achievements.forEach(ach => {
                const date = new Date(ach.completed_at);
                if (date >= startDate) {
                    let key;
                    if (unit === 'day') {
                        // Use same robust YYYY-MM-DD format for achievement date
                        key = formatToDayKey(date);
                    } else {
                        key = date.toLocaleString("default", { month: "short", year: "numeric" });
                    }

                    if (key in timeMap) {
                        // Ensure amount is a number and add it
                        timeMap[key] += Number(ach.target_amount) || 0;
                    }
                }
            });

            let lineData = Object.entries(timeMap).map(([time, amount]) => ({ time, amount }));

            if (unit === 'day') {
                // For day view, sort by YYYY-MM-DD string
                lineData.sort((a, b) => a.time.localeCompare(b.time));
            }

            return lineData;
        };

        setSavingsData(processSavingsData());

    }, [timeFilter, achievements]); 

    // 3. Pie Chart Data Processing 
    // This is purely for the LAST 10 MONTHS (showing monthly contributions)
    useEffect(() => {
        if (achievements.length === 0) return;

        const now = new Date();
        const tenMonthMap = {};
        
        // Generate keys for the last 10 full/partial months
        for (let i = 9; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = d.toLocaleString("default", { month: "short", year: "numeric" });
            tenMonthMap[key] = 0;
        }

        achievements.forEach(ach => {
            const date = new Date(ach.completed_at);
            const key = date.toLocaleString("default", { month: "short", year: "numeric" });
            if (key in tenMonthMap) {
                tenMonthMap[key] += Number(ach.target_amount) || 0;
            }
        });
        
        // Filter out months with zero savings to simplify the pie chart display
        const pieData = Object.entries(tenMonthMap)
            .filter(([, value]) => value > 0)
            .map(([name, value]) => ({ name, value }));

        setCategoryData(pieData);
    }, [achievements]);


    // --- Download Handlers (unchanged) ---
    const downloadData = async (type) => { 
        try {
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/achievements?clerkId=${user.id}`)
            const data = res.data.achievements || []

            const filteredData = data.map(a => ({
            goal_id: a.goal_id,
            goal_name: a.goal_name,
            target_amount: a.target_amount,
            progress: a.progress,
            completed_at: new Date(a.completed_at).toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
            }))

            if (type === "csv" || type === "xlsx") {
            const ws = utils.json_to_sheet(filteredData)
            const wb = utils.book_new()
            utils.book_append_sheet(wb, ws, "Achievements")
            writeFile(wb, type === "csv" ? "achievements.csv" : "achievements.xlsx")
            }

            if (type === "pdf") {
            const doc = new jsPDF()
            doc.text("Achievements Report", 14, 16)
            const tableColumn = ["Goal ID", "Goal Name", "Target Amount", "Progress", "Completed At"]
            const tableRows = filteredData.map(a => [a.goal_id, a.goal_name, a.target_amount, a.progress, a.completed_at])
            autoTable(doc, { head: [tableColumn], body: tableRows, startY: 20 })
            doc.save("achievements.pdf")
            }

        } catch (err) {
            console.error("Download error:", err)
        }
    }


    // Helper function to format currency
    const formatCurrency = (amount) => {
        // Using 'en-UG' locale, 'UGX' currency, and setting decimals to zero.
        return new Intl.NumberFormat('en-UG', { 
            style: 'currency', 
            currency: 'UGX',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    // Helper function to format date
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString("en-US", { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    // Helper to safely render Pie Chart labels, skipping zero-value slices
    const RenderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, value, name }) => {
        if (value === 0) return null;

        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
        const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));

        // Use the full month name in the label
        return (
            <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={12}>
                {`${name} (${(percent * 100).toFixed(0)}%)`}
            </text>
        );
    };
    
    // Helper to determine the line chart title
    const getLineChartTitle = () => {
        const currentFilter = filters.find(f => f.value === timeFilter);
        return `Savings Trend (${currentFilter ? currentFilter.label : '12 Months'})`;
    };

    return (
        <>
            <SignedIn>
                <main className="p-4 sm:p-6 lg:p-10 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
                    <h1 className="text-3xl sm:text-4xl font-bold mb-8">Reports & Exports</h1>

                    {/* Line Chart */}
                    <Card className="backdrop-blur bg-white/70 hover:shadow-lg transition p-4 mb-6">
                        <CardHeader>
                            <CardTitle>{getLineChartTitle()}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {/* Filter Buttons */}
                            <div className="flex flex-wrap gap-2 mb-4">
                                {filters.map(filter => (
                                    <Button 
                                        key={filter.value} 
                                        onClick={() => setTimeFilter(filter.value)}
                                        className={
                                            timeFilter === filter.value 
                                                ? "bg-[#6c47ff] text-white hover:bg-[#5533cc] px-4 py-2 rounded-lg font-medium text-sm"
                                                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-100 px-4 py-2 rounded-lg font-medium text-sm"
                                        }
                                    >
                                        {filter.label}
                                    </Button>
                                ))}
                            </div>
                            
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={savingsData}>
                                    {/* Display XAxis as month/day based on data */}
                                    <XAxis dataKey="time" /> 
                                    <YAxis 
                                        tickFormatter={(value) => formatCurrency(value)}
                                    />
                                    <Tooltip formatter={(value) => formatCurrency(value)} />
                                    <Line type="monotone" dataKey="amount" stroke="#6c47ff" strokeWidth={3} />
                                </LineChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* Pie Chart: Now showing 10-Month Savings Split */}
                    <div className="flex flex-col gap-6 mb-6">
                        <Card className="backdrop-blur bg-white/70 hover:shadow-lg transition p-4">
                            <CardHeader>
                                <CardTitle>Savings Distribution (Last 10 Months)</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={450}>
                                    {categoryData.length > 0 ? (
                                        <PieChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                                            <Pie 
                                                data={categoryData} 
                                                dataKey="value" 
                                                nameKey="name" 
                                                cx="50%" 
                                                cy="50%" 
                                                outerRadius={150} 
                                                label={RenderCustomizedLabel} 
                                                labelLine={false}
                                            >
                                                {categoryData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Legend verticalAlign="bottom" wrapperStyle={{ paddingTop: '10px' }} />
                                        </PieChart>
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-gray-500">
                                            No savings data in the last 10 months to display.
                                        </div>
                                    )}
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    
                        {/* List of Recent Goals */}
                        <Card className="backdrop-blur bg-white/70 hover:shadow-lg transition p-4">
                            <CardHeader>
                                <CardTitle>Most Recently Completed Goals (Top 15)</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto h-full" style={{ maxHeight: '380px' }}>
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead>
                                            <tr className="bg-gray-100 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sticky top-0 z-10">
                                                <th className="px-6 py-3">Goal Name</th>
                                                <th className="px-6 py-3 text-right">Target</th>
                                                <th className="px-6 py-3 text-right">Progress</th>
                                                <th className="px-6 py-3">Completed At</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {achievements.slice(0, 15).map((achievement, index) => (
                                                <tr key={index} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{achievement.goal_name}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{formatCurrency(achievement.target_amount)}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">{formatCurrency(achievement.progress)}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(achievement.completed_at)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {achievements.length === 0 && (
                                        <p className="text-center py-4 text-gray-500">No completed goals found.</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Export Buttons */}
                    <Card className="backdrop-blur bg-white/70 hover:shadow-lg transition p-4 flex gap-2 justify-end">
                        <Button onClick={() => downloadData("csv")}>Download CSV</Button>
                        <Button onClick={() => downloadData("xlsx")}>Download Excel</Button>
                        <Button onClick={() => downloadData("pdf")}>Download PDF</Button>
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