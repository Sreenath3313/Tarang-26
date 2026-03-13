'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, ArrowRight, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<'student' | 'mentor' | 'admin'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState('');
  const supabase = createClient();

  // Check URL parameters for successful registration message
  const [isNewUser, setIsNewUser] = useState(false);
  
  // Basic check for ?registered=true on mount
  if (typeof window !== 'undefined' && !isNewUser && window.location.search.includes('registered=true')) {
    setIsNewUser(true);
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorText('');
    
    try {
      // 1. Authenticate with Supabase
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      if (!data.user) throw new Error('No user data returned from authentication.');

      // 2. Query the public.users table first for the authoritative role
      //    (admin users created via SQL won't have role in user_metadata)
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('role')
        .eq('id', data.user.id)
        .single();

      let userRole: string;

      if (!userError && userData?.role) {
        // Use the role from the database (most reliable)
        userRole = userData.role;
      } else {
        // Fallback: try user_metadata, then the UI-selected role
        userRole = data.user.user_metadata?.role || role;
      }

      // 3. Route appropriately
      router.push(`/dashboard/${userRole}`);

    } catch (err: any) {
      let msg = err.message || 'Failed to authenticate';
      if (msg.toLowerCase().includes('email not confirmed')) {
        msg = 'Your email is not confirmed yet. Please run the SQL fix in Supabase to auto-confirm: UPDATE auth.users SET email_confirmed_at = NOW() WHERE email_confirmed_at IS NULL;';
      }
      setErrorText(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Left side - Login Form */}
      <div className="flex flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="mb-8">
            <Link href="/" className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-500 mb-8 w-fit">
              <Shield className="h-8 w-8" />
              <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-white">EduPulse AI</span>
            </Link>
            <h2 className="mt-8 text-2xl font-bold leading-9 tracking-tight text-gray-900 dark:text-white">
              Sign in to your account
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
              Select your role and enter your credentials to access your dashboard.
            </p>
          </div>

          <div className="mt-10">
            <div>
              {isNewUser && (
                <div className="mb-4 p-3 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-700 text-sm">
                  Account created successfully! Please sign in.
                </div>
              )}
              {errorText && (
                <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm">
                  {errorText}
                </div>
              )}
              <form onSubmit={handleLogin} className="space-y-6">
                
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-6 text-gray-900 dark:text-white">
                    Select your role
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {['student', 'mentor', 'admin'].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r as any)}
                        className={`flex justify-center items-center px-3 py-2 text-sm font-semibold rounded-md border ${
                          role === r 
                            ? 'bg-emerald-50 border-emerald-600 text-emerald-600 dark:bg-emerald-900/30 dark:border-emerald-500 dark:text-emerald-400' 
                            : 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800'
                        } transition-colors capitalize`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium leading-6 text-gray-900 dark:text-white">
                    Email address
                  </label>
                  <div className="mt-2">
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="block w-full rounded-md border-0 py-1.5 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-emerald-600 sm:text-sm sm:leading-6 dark:bg-gray-900 dark:ring-gray-700 dark:text-white dark:focus:ring-emerald-500 px-3"
                      placeholder={`Enter your ${role} email`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium leading-6 text-gray-900 dark:text-white">
                    Password
                  </label>
                  <div className="mt-2 relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full rounded-md border-0 py-1.5 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-emerald-600 sm:text-sm sm:leading-6 dark:bg-gray-900 dark:ring-gray-700 dark:text-white dark:focus:ring-emerald-500 px-3 pr-10"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-500"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input
                      id="remember-me"
                      name="remember-me"
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-600 dark:border-gray-700 dark:bg-gray-900"
                    />
                    <label htmlFor="remember-me" className="ml-3 block text-sm leading-6 text-gray-900 dark:text-gray-300">
                      Remember me
                    </label>
                  </div>

                  <div className="text-sm leading-6">
                    <a href="#" className="font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300">
                      Forgot password?
                    </a>
                  </div>
                </div>

                <div>
                  <Button type="submit" className="w-full flex justify-center items-center" disabled={isLoading}>
                    {isLoading ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Authenticating...
                      </span>
                    ) : (
                      <>
                        Sign in <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
              
              <div className="mt-6 text-center text-sm">
                <span className="text-gray-500 dark:text-gray-400">Don't have an account? </span>
                <Link href="/signup" className="font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300">
                  Sign up new user
                </Link>
              </div>
            </div>
            
            {/* Demo Accounts Helper */}
            <div className="mt-8 border-t border-gray-200 dark:border-gray-800 pt-6">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider font-semibold">Demo Credentials</p>
              <div className="bg-gray-50 dark:bg-gray-900 rounded-md p-3 text-xs text-gray-600 dark:text-gray-300 space-y-1">
                <p><strong>Student:</strong> student@university.edu / password</p>
                <p><strong>Mentor:</strong> mentor@university.edu / password</p>
                <p><strong>Admin:</strong> admin@university.edu / password</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Image/Decoration */}
      <div className="relative hidden w-0 flex-1 lg:block bg-slate-900">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900 via-indigo-900 to-slate-900 opacity-90"></div>
        <div className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-black/20 to-transparent"></div>
        
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="max-w-xl text-center">
            <Shield className="h-24 w-24 text-emerald-400 mx-auto mb-8 opacity-80" />
            <h1 className="text-4xl font-bold tracking-tight text-white mb-6">
              AI-Powered Campus Intelligence
            </h1>
            <p className="text-xl text-emerald-100/80 leading-relaxed">
              Empowering universities to proactively predict academic burnout, provide mental health support, and optimize resources with actionable insights.
            </p>
          </div>
        </div>
        
        {/* Animated decorative patterns equivalent to dashboard visualizations */}
        <div className="absolute bottom-0 left-0 right-0 h-1/3 overflow-hidden pointer-events-none">
           <svg className="absolute bottom-0 left-0 w-full h-full text-emerald-500/10" preserveAspectRatio="none" viewBox="0 0 1440 320">
             <path fill="currentColor" d="M0,288L48,272C96,256,192,224,288,197.3C384,171,480,149,576,165.3C672,181,768,235,864,250.7C960,267,1056,245,1152,250.7C1248,256,1344,288,1392,304L1440,320L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
           </svg>
           <svg className="absolute bottom-0 left-0 w-full h-4/5 text-emerald-400/20" preserveAspectRatio="none" viewBox="0 0 1440 320">
             <path fill="currentColor" d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,144C672,160,768,224,864,245.3C960,267,1056,245,1152,218.7C1248,192,1344,160,1392,144L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
           </svg>
        </div>
      </div>
    </div>
  );
}
