'use client'

import { useEffect, useState, useRef } from "react"
import Image from "next/image"
import { SignInButton, SignUpButton, SignedOut } from "@clerk/nextjs"
import { Button } from "./components/ui/Button"
import { gsap } from "gsap"

export default function Home() {
  // Refs for GSAP
  const heroRef = useRef(null)
  const featuresRef = useRef(null)
  const ctaRef = useRef(null)
  const howRef = useRef(null)
  const testimonialsRef = useRef(null)

  const [loading, setLoading] = useState(true)
  const [serverMessage, setServerMessage] = useState(null)

  useEffect(() => {
    let retryDelay = 1000 // Start with 1s
    let active = true

    async function checkServer() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/`)
        const data = await res.json()
        if (active) {
          setServerMessage(data.message)
          setLoading(false)
        }
      } catch (error) {
        if (active) {
          setServerMessage("❌ Server not responding, retrying...")
          setLoading(true)
          // Retry with exponential backoff
          setTimeout(() => {
            retryDelay = Math.min(retryDelay * 2, 30000) // cap at 30s
            checkServer()
          }, retryDelay)
        }
      }
    }

    checkServer()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!loading) {
      gsap.from(heroRef.current, { opacity: 0, y: 50, duration: 1, ease: "power3.out" })
      gsap.from(featuresRef.current, { opacity: 0, y: 50, duration: 1, ease: "power3.out", delay: 0.4 })
      gsap.from(howRef.current, { opacity: 0, y: 50, duration: 1, ease: "power3.out", delay: 0.8 })
      gsap.from(testimonialsRef.current, { opacity: 0, y: 50, duration: 1, ease: "power3.out", delay: 1.2 })
      gsap.from(ctaRef.current, { opacity: 0, y: 50, duration: 1, ease: "power3.out", delay: 1.6 })
    }
  }, [loading])

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="p-6 bg-white shadow-lg rounded-lg flex flex-col items-center gap-4">
          <p className="text-gray-700 animate-pulse">{serverMessage || "Checking server status..."}</p>
          <p className="text-gray-700 animate-pulse">Please wait for atleast 1 min</p>
          <Button
            className="px-6 py-2 bg-[#6c47ff] text-white rounded-lg hover:bg-[#5630d3] transition"
            onClick={() => window.location.reload()}
          >
            Refresh Page
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">

      {/* Hero Section */}
      <section ref={heroRef} className="relative flex flex-col-reverse md:flex-row items-center max-w-7xl mx-auto px-6 py-20 md:py-32">
        {/* Text */}
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-bold text-[#6c47ff] mb-6">
            Giveth$ave
          </h1>
          <p className="text-gray-700 text-lg md:text-xl mb-8">
            Track your savings, goals, and withdrawals effortlessly. Visualize your progress and stay on top of your financial journey.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <SignedOut>
              <SignUpButton>
                <Button className="px-6 py-3 text-white bg-[#6c47ff] hover:bg-[#5630d3] transition rounded-lg font-medium">
                  Get Started
                </Button>
              </SignUpButton>
            </SignedOut>
          </div>
        </div>

        {/* Hero Image */}
        <div className="flex-1 mb-10 md:mb-0 flex justify-center md:justify-end">
          <div className="w-80 h-52 md:w-[480px] md:h-[270px] bg-[#6c47ff]/5 rounded-xl overflow-hidden shadow-xl flex items-center justify-center">
            <Image
              src="/Dashboard_Preview.png"
              alt="Dashboard Preview"
              width={1366}
              height={768}
              className="w-full h-full object-contain"
              priority
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section ref={featuresRef} className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-[#6c47ff] mb-12">
          Features
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { title: "Dashboard", desc: "Overview of savings & goals with progress bars and charts." },
            { title: "Savings", desc: "Add deposits, track categories, and manage entries easily." },
            { title: "Goals", desc: "Set savings goals, track progress, and archive completed goals." },
            { title: "Reports & Reminders", desc: "Generate reports, export data, and manage reminders & notifications." },
          ].map((f, i) => (
            <div key={i} className="p-6 rounded-lg bg-white/70 backdrop-blur-md shadow-md hover:shadow-lg transition text-center">
              <h3 className="font-semibold text-xl mb-2">{f.title}</h3>
              <p className="text-gray-600 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section ref={howRef} className="bg-[#6c47ff]/5 py-20 px-6">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-[#6c47ff] mb-12">
          How It Works
        </h2>
        <div className="grid sm:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="p-6 bg-white rounded-xl shadow-md text-center">
            <h3 className="font-bold text-lg mb-2">1. Create Account</h3>
            <p className="text-gray-600 text-sm">Sign up in seconds and personalize your saving journey.</p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow-md text-center">
            <h3 className="font-bold text-lg mb-2">2. Set Goals</h3>
            <p className="text-gray-600 text-sm">Define your saving goals and track them in real-time.</p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow-md text-center">
            <h3 className="font-bold text-lg mb-2">3. Stay Consistent</h3>
            <p className="text-gray-600 text-sm">Use reminders and reports to keep yourself motivated.</p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section ref={testimonialsRef} className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-[#6c47ff] mb-12">
          Loved by Users
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            { name: "Sarah", text: "This app helped me save my first $1000 without stress!" },
            { name: "Michael", text: "The reminders keep me on track. Highly recommend." },
            { name: "Aisha", text: "Finally, a savings tool that’s simple and motivating." },
          ].map((t, i) => (
            <div key={i} className="p-6 bg-white rounded-xl shadow-md">
              <p className="text-gray-700 italic mb-4">“{t.text}”</p>
              <h4 className="font-bold text-[#6c47ff]">- {t.name}</h4>
            </div>
          ))}
        </div>
      </section>

      {/* Call-to-Action Section */}
      <section ref={ctaRef} className="bg-[#6c47ff]/10 py-20 px-6 flex flex-col items-center text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-[#6c47ff] mb-6">
          Start saving smarter today
        </h2>
        <p className="text-gray-700 mb-8 max-w-xl">
          Join thousands of users taking control of their finances. Your journey to better savings starts now.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <SignedOut>
            <SignUpButton>
              <Button className="px-8 py-3 bg-[#6c47ff] text-white rounded-lg font-medium hover:bg-[#5630d3] transition">
                Sign Up
              </Button>
            </SignUpButton>
            <SignInButton>
              <Button variant="secondary" className="px-8 py-3 rounded-lg font-medium w-full sm:w-auto">
                Sign In
              </Button>
            </SignInButton>
          </SignedOut>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white/70 backdrop-blur-md shadow-inner py-8 mt-auto text-center">
        <p className="text-gray-500">&copy; {new Date().getFullYear()} Giveth$ave. All rights reserved.</p>
      </footer>
    </main>
  )
}
