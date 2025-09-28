'use client'

import { useState } from "react"
import Link from "next/link"
import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs"
import { Button } from "./ui/Button"

export default function Nav() {
  const [menuOpen, setMenuOpen] = useState(false)

  const toggleMenu = () => setMenuOpen(!menuOpen)

  return (
    <nav className="bg-white/80 backdrop-blur-md shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link href="/">
            <span className="font-bold text-xl text-[#6c47ff]">Giveth$ave</span>
          </Link>

          {/* Signed Out → Only show Auth buttons */}
          <SignedOut>
            <div className="flex gap-2">
              <SignInButton>
                <Button variant="secondary">Sign In</Button>
              </SignInButton>
            </div>
          </SignedOut>

          {/* Signed In → Show Hamburger */}
          <SignedIn>
            <div className="flex items-center">
              <button
                onClick={toggleMenu}
                className="p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-[#6c47ff]"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  {menuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </SignedIn>
        </div>
      </div>

      {/* Mobile Menu (Signed In only) */}
      <SignedIn>
        {menuOpen && (
          <div className="bg-white/90 backdrop-blur-md shadow-md px-4 py-4 space-y-3 rounded-b-md">
            <Link href="/dashboard" className="block px-3 py-2 rounded hover:bg-[#6c47ff]/10 transition">Dashboard</Link>
            <Link href="/savings" className="block px-3 py-2 rounded hover:bg-[#6c47ff]/10 transition">Savings</Link>
            <Link href="/goals" className="block px-3 py-2 rounded hover:bg-[#6c47ff]/10 transition">Goals</Link>
            <Link href="/reports" className="block px-3 py-2 rounded hover:bg-[#6c47ff]/10 transition">Reports</Link>
            <Link href="/reminders" className="block px-3 py-2 rounded hover:bg-[#6c47ff]/10 transition">Notifications</Link>

            <div className="mt-2">
              <UserButton />
            </div>
          </div>
        )}
      </SignedIn>
    </nav>
  )
}
