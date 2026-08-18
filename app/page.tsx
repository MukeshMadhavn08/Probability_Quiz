import Link from "next/link";
import { ShieldCheck, Shuffle, Award, BarChart3, GraduationCap, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 bg-background justify-center">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6">
          <GraduationCap className="h-4 w-4" />
          <span>Academic Portal</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-foreground max-w-4xl mx-auto mb-6 leading-tight">
          Probability &amp; Statistics <span className="text-primary">Assessment Portal</span>
        </h1>

        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 font-medium">
          Online assessment platform for Probability and Statistics
        </p>

        {/* Call to Actions */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-16">
          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-bold rounded-lg text-primary-foreground bg-primary hover:bg-primary/95 shadow-md transition-colors"
          >
            Student Login
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
          <Link
            href="/signup"
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-border text-base font-bold rounded-lg text-foreground bg-card hover:bg-accent transition-colors shadow-sm"
          >
            Student Sign Up
          </Link>
          <Link
            href="/login?admin=true"
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-border text-base font-bold rounded-lg text-muted-foreground bg-card hover:bg-accent hover:text-foreground transition-all shadow-sm"
          >
            Admin Portal
          </Link>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          <div className="bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
            <div className="p-3 bg-primary/10 text-primary rounded-lg w-fit mb-4">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg text-foreground mb-2">Secure Assessments</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Anti-tamper features, locked timers, and server-authoritative attempts keep exams secure and fair.
            </p>
          </div>

          <div className="bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
            <div className="p-3 bg-primary/10 text-primary rounded-lg w-fit mb-4">
              <Shuffle className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg text-foreground mb-2">Randomized Papers</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Questions and answers are randomly generated on the server, ensuring unique configurations for every student.
            </p>
          </div>

          <div className="bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
            <div className="p-3 bg-primary/10 text-primary rounded-lg w-fit mb-4">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg text-foreground mb-2">Automatic Scoring</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Instant server-side grading and analysis, featuring option order translations and negative marking configurations.
            </p>
          </div>

          <div className="bg-card border border-border p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
            <div className="p-3 bg-primary/10 text-primary rounded-lg w-fit mb-4">
              <BarChart3 className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg text-foreground mb-2">Performance Tracking</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Students and admins get detailed performance dashboards, analytics, distributions, and history.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
