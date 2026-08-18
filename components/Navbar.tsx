"use client";

import { useSession, signOut } from "@/lib/auth-client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GraduationCap, LogOut, LayoutDashboard, History, Menu, X } from "lucide-react";

export function Navbar() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/");
          router.refresh();
        },
      },
    });
  };

  return (
    <nav className="border-b border-border bg-card text-card-foreground shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Desktop Links */}
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center space-x-2">
              <GraduationCap className="h-8 w-8 text-primary" />
              <span className="font-bold text-lg tracking-tight">ProbStat Portal</span>
            </Link>
            
            {session && (
              <div className="hidden md:ml-8 md:flex md:space-x-6">
                {(session.user as any).role === "student" && (
                  <>
                    <Link
                      href="/student/dashboard"
                      className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium hover:border-primary hover:text-foreground transition-colors"
                    >
                      <LayoutDashboard className="mr-1.5 h-4 w-4" />
                      Dashboard
                    </Link>
                    <Link
                      href="/student/history"
                      className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium hover:border-primary hover:text-foreground transition-colors"
                    >
                      <History className="mr-1.5 h-4 w-4" />
                      My History
                    </Link>
                  </>
                )}
                {(session.user as any).role === "admin" && (
                  <>
                    <Link
                      href="/admin/dashboard"
                      className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium hover:border-primary hover:text-foreground transition-colors"
                    >
                      <LayoutDashboard className="mr-1.5 h-4 w-4" />
                      Dashboard
                    </Link>
                    <Link
                      href="/admin/students"
                      className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium hover:border-primary hover:text-foreground transition-colors"
                    >
                      Students
                    </Link>
                    <Link
                      href="/admin/assessments"
                      className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium hover:border-primary hover:text-foreground transition-colors"
                    >
                      Assessments
                    </Link>
                    <Link
                      href="/admin/results"
                      className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium hover:border-primary hover:text-foreground transition-colors"
                    >
                      Results
                    </Link>
                    <Link
                      href="/admin/analytics"
                      className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium hover:border-primary hover:text-foreground transition-colors"
                    >
                      Analytics
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Desktop Right Side / Profile and Action */}
          <div className="hidden md:flex md:items-center">
            {isPending ? (
              <span className="text-sm text-muted-foreground">Loading...</span>
            ) : session ? (
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm font-semibold">{session.user.name}</p>
                  <p className="text-xs text-muted-foreground uppercase">{(session.user as any).role}</p>
                </div>
                <button
                  onClick={handleSignOut}
                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4 mr-1.5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="space-x-2">
                <Link
                  href="/login"
                  className="inline-flex items-center px-3 py-1.5 border border-border text-sm font-medium rounded-md hover:bg-accent transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-primary-foreground bg-primary hover:bg-primary/95 transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-muted-foreground hover:bg-accent focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-card">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {session ? (
              <>
                <div className="px-3 py-2 border-b border-border mb-2">
                  <p className="text-sm font-semibold text-foreground">{session.user.name}</p>
                  <p className="text-xs text-muted-foreground uppercase">{(session.user as any).role}</p>
                </div>
                {(session.user as any).role === "student" && (
                  <>
                    <Link
                      href="/student/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-md text-base font-medium hover:bg-accent"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/student/history"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-md text-base font-medium hover:bg-accent"
                    >
                      My History
                    </Link>
                  </>
                )}
                {(session.user as any).role === "admin" && (
                  <>
                    <Link
                      href="/admin/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-md text-base font-medium hover:bg-accent"
                    >
                      Admin Dashboard
                    </Link>
                    <Link
                      href="/admin/students"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-md text-base font-medium hover:bg-accent"
                    >
                      Students
                    </Link>
                    <Link
                      href="/admin/assessments"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-md text-base font-medium hover:bg-accent"
                    >
                      Assessments
                    </Link>
                    <Link
                      href="/admin/results"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-md text-base font-medium hover:bg-accent"
                    >
                      Results
                    </Link>
                    <Link
                      href="/admin/analytics"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-md text-base font-medium hover:bg-accent"
                    >
                      Analytics
                    </Link>
                  </>
                )}
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleSignOut();
                  }}
                  className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-destructive hover:bg-destructive/10"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex flex-col space-y-2 p-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center block w-full px-3 py-2 border border-border rounded-md text-base font-medium hover:bg-accent"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center block w-full px-3 py-2 border border-transparent rounded-md text-base font-medium text-primary-foreground bg-primary hover:bg-primary/95"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
