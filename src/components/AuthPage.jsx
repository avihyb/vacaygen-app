import { useState } from 'react';
import { Authenticator } from '@aws-amplify/ui-react';
import { ArrowLeft, Map } from 'lucide-react';

export default function AuthPage({ onClose }) {
  const [activeTab, setActiveTab] = useState('signIn');

  return (
    <div className="min-h-screen w-full flex bg-[#0B0C10] text-textMain font-sans overflow-x-hidden">

      {/* ── Left branding panel (desktop only) ── */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-14 overflow-hidden bg-gradient-to-br from-[#0d1117] to-[#0B0C10] border-r border-gray-800/60">
        {/* Background pattern */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(#66FCF1 1px, transparent 1px)', backgroundSize: '28px 28px' }}
        />
        {/* Glow blobs */}
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />
        <div className="absolute top-20 -right-20 w-72 h-72 rounded-full bg-cyan-500/5 blur-3xl pointer-events-none" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-teal-500/10 border border-teal-500/20">
            <Map className="w-7 h-7 text-teal-400" />
          </div>
          <span className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300">
            VacayGen AI
          </span>
        </div>

        {/* Hero */}
        <div className="relative z-10 space-y-6">
          <h1 className="text-5xl font-extrabold leading-[1.15] text-white">
            Design your perfect<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300">
              adventure
            </span>{' '}
            in seconds.
          </h1>
          <p className="text-gray-400 text-lg leading-relaxed max-w-sm">
            Harness the power of AI to generate hyper‑personalized routes, complete with elevation profiles and smart waypoints.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {['AI‑Powered Routes', 'Elevation Charts', 'Route History', 'Pro Analytics'].map(f => (
              <span key={f} className="px-3 py-1.5 rounded-full text-xs font-semibold bg-teal-500/10 text-teal-400 border border-teal-500/20">
                {f}
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center gap-3 text-xs text-gray-600 font-medium">
          <span>© 2026 VacayGen AI</span>
          <span className="w-1 h-1 bg-gray-700 rounded-full" />
          <span>Terms &amp; Privacy</span>
        </div>
      </div>

      {/* ── Right auth panel ── */}
      <div className="flex-1 flex flex-col min-h-screen overflow-y-auto custom-scrollbar">
        {/* Back button */}
        <div className="flex-shrink-0 px-6 pt-5 pb-2">
          <button
            onClick={onClose}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-white transition-colors duration-200 py-2 px-3 rounded-lg hover:bg-gray-800/60 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            Back to App
          </button>
        </div>

        {/* Centered card */}
        <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-6">
          <div className="w-full max-w-sm sm:max-w-md bg-gray-900/80 border border-gray-800/80 rounded-3xl p-10 space-y-8 shadow-2xl shadow-black/40 overflow-hidden">

            {/* Custom tab switcher */}
            <div className="flex bg-gray-800/70 border border-gray-700/50 rounded-2xl p-1 mb-6">
              <button
                onClick={() => setActiveTab('signIn')}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                  activeTab === 'signIn'
                    ? 'bg-teal-500 text-black shadow-md shadow-teal-500/30'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setActiveTab('signUp')}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                  activeTab === 'signUp'
                    ? 'bg-teal-500 text-black shadow-md shadow-teal-500/30'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Heading */}
            <div className="text-center space-y-2">
              {activeTab === 'signIn' ? (
                <>
                  <h2 className="text-2xl font-bold text-white">Welcome back</h2>
                  <p className="text-gray-500 text-sm">Enter your details to sign in.</p>
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-white">Create an account</h2>
                  <p className="text-gray-500 text-sm">Sign up free and start generating routes.</p>
                </>
              )}
            </div>

            {/* Amplify Authenticator – keep native form but hide its tab bar */}
            <div className="amplify-auth-wrapper amplify-tabs-hidden">
              <Authenticator
                key={activeTab}
                initialState={activeTab === 'signIn' ? 'signIn' : 'signUp'}
                loginMechanisms={['email']}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
