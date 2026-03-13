import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { Shield, Brain, BarChart, Settings } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-50">
      <header className="absolute inset-x-0 top-0 z-50">
        <nav className="flex items-center justify-between p-6 lg:px-8" aria-label="Global">
          <div className="flex lg:flex-1">
            <Link href="/" className="-m-1.5 p-1.5 flex items-center space-x-2">
              <Shield className="h-8 w-8 text-emerald-600" />
              <span className="font-bold text-xl tracking-tight">EduPulse AI</span>
            </Link>
          </div>
          <div className="hidden lg:flex lg:gap-x-12">
            <Link href="#features" className="text-sm font-semibold leading-6 text-gray-900 dark:text-gray-100 hover:text-emerald-600">Features</Link>
            <Link href="#architecture" className="text-sm font-semibold leading-6 text-gray-900 dark:text-gray-100 hover:text-emerald-600">Architecture</Link>
            <Link href="#preview" className="text-sm font-semibold leading-6 text-gray-900 dark:text-gray-100 hover:text-emerald-600">Live Preview</Link>
          </div>
          <div className="hidden lg:flex lg:flex-1 lg:justify-end gap-4">
            <Link href="/login"><Button>Login</Button></Link>
          </div>
        </nav>
      </header>

      <main>
        <div className="relative isolate px-6 pt-14 lg:px-8">
          <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
            <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#3b82f6] to-[#93c5fd] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"></div>
          </div>
          
          <div className="mx-auto max-w-4xl py-32 sm:py-48 lg:py-56 text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-6xl mb-6">
              Proactive Student Wellbeing & Campus Intelligence
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto">
              EduPulse AI empowers universities to seamlessly predict academic burnout, provide mental health support, and optimize campus resources—all within one unified SaaS platform.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link href="/login">
                <Button size="lg" className="rounded-full shadow-lg shadow-emerald-500/20">
                  <Shield className="mr-2 h-5 w-5" /> Login to Portal
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="mx-auto mt-16 max-w-7xl px-6 sm:mt-20 md:mt-24 lg:px-8 mb-24">
             <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-3 lg:gap-y-16">
               <div className="relative pl-16">
                  <dt className="text-base font-semibold leading-7 text-gray-900 dark:text-white">
                    <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600">
                      <Brain className="h-6 w-6 text-white" aria-hidden="true" />
                    </div>
                    Automated Risk Prediction
                  </dt>
                  <dd className="mt-2 text-base leading-7 text-gray-600 dark:text-gray-400">
                    A scikit-learn based machine learning model analyzes student behavior, attendance, and metrics to predict burnout and drop-out risks accurately.
                  </dd>
               </div>
               <div className="relative pl-16">
                  <dt className="text-base font-semibold leading-7 text-gray-900 dark:text-white">
                    <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600">
                      <Shield className="h-6 w-6 text-white" aria-hidden="true" />
                    </div>
                    Secure Early Intervention
                  </dt>
                  <dd className="mt-2 text-base leading-7 text-gray-600 dark:text-gray-400">
                    Mentors receive proactive alerts through a dedicated dashboard for seamless intervention tracking, adhering strictly to role-based access policies.
                  </dd>
               </div>
               <div className="relative pl-16">
                  <dt className="text-base font-semibold leading-7 text-gray-900 dark:text-white">
                    <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600">
                      <Settings className="h-6 w-6 text-white" aria-hidden="true" />
                    </div>
                    Smart Campus Optimization
                  </dt>
                  <dd className="mt-2 text-base leading-7 text-gray-600 dark:text-gray-400">
                    Visualize energy consumption and hostel occupancy alongside student engagement to form holistic campus intelligence via precise heatmaps.
                  </dd>
               </div>
             </dl>
          </div>
        </div>
      </main>
    </div>
  );
}
