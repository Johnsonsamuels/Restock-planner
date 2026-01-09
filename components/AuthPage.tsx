import React, { useState } from 'react';

interface AuthPageProps {
  onSuccess: (email: string) => void;
  initialMode?: 'login' | 'signup';
}

type AuthMode = 'login' | 'signup' | 'forgot-password';

const AuthPage: React.FC<AuthPageProps> = ({ onSuccess, initialMode = 'login' }) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Mock authentication delay
    setTimeout(() => {
      setIsLoading(false);
      if (mode === 'forgot-password') {
        setResetSent(true);
      } else {
        onSuccess(email);
      }
    }, 1500);
  };

  const renderContent = () => {
    if (mode === 'forgot-password') {
      if (resetSent) {
        return (
          <div className="text-center animate-in fade-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-neon/20 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl">✉️</div>
            <h2 className="text-3xl font-notch font-black uppercase mb-4">Check your email</h2>
            <p className="text-gray-400 font-urbanist text-sm mb-8 leading-relaxed">
              We've sent a secure password reset link to <span className="text-white font-bold">{email}</span>. It expires shortly.
            </p>
            <button 
              onClick={() => { setMode('login'); setResetSent(false); }}
              className="text-neon font-bold font-urbanist text-sm hover:underline uppercase tracking-widest"
            >
              Back to Log In
            </button>
          </div>
        );
      }
      return (
        <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in duration-300">
          <header className="mb-8 text-center">
            <h2 className="text-3xl font-notch font-black uppercase tracking-tight mb-2">Reset Password</h2>
            <p className="text-gray-400 font-urbanist text-sm">
              Enter your email to reset your password. We’ll email you a secure link.
            </p>
          </header>

          <div>
            <label className="block text-[10px] font-black font-notch uppercase tracking-widest text-neon mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@store.com"
              className="w-full bg-white/5 border border-white/10 p-4 rounded-20 font-urbanist text-white outline-none focus:ring-2 focus:ring-neon transition-all placeholder:text-gray-600"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-neon text-black py-5 rounded-full font-notch font-black uppercase text-lg tracking-tight shadow-xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex justify-center items-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                Sending...
              </>
            ) : 'Send Reset Link'}
          </button>

          <div className="text-center mt-6">
            <button
              type="button"
              onClick={() => setMode('login')}
              className="text-gray-500 font-bold font-urbanist text-xs hover:text-white transition-colors uppercase tracking-widest"
            >
              Back to Log In
            </button>
          </div>
        </form>
      );
    }

    // Login & Signup share similar structure
    const isLogin = mode === 'login';

    return (
      <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in duration-300">
        <header className="mb-8 text-center">
          <h2 className="text-4xl font-notch font-black uppercase tracking-tight mb-2">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-gray-400 font-urbanist text-sm">
            {isLogin 
              ? 'Reports and alerts are tied to your account.' 
              : 'Start with one free restock report. No credit card required.'}
          </p>
        </header>

        <div>
          <label className="block text-[10px] font-black font-notch uppercase tracking-widest text-neon mb-2">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@store.com"
            className="w-full bg-white/5 border border-white/10 p-4 rounded-20 font-urbanist text-white outline-none focus:ring-2 focus:ring-neon transition-all placeholder:text-gray-600"
          />
        </div>

        <div>
          <label className="block text-[10px] font-black font-notch uppercase tracking-widest text-neon mb-2">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-white/5 border border-white/10 p-4 rounded-20 font-urbanist text-white outline-none focus:ring-2 focus:ring-neon transition-all placeholder:text-gray-600"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-neon text-black py-5 rounded-full font-notch font-black uppercase text-lg tracking-tight shadow-xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 flex justify-center items-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
              Processing...
            </>
          ) : (
            isLogin ? 'Log In' : 'Create Account'
          )}
        </button>

        <footer className="mt-8 text-center space-y-4">
          <p className="text-gray-500 font-urbanist text-xs">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button
              type="button"
              onClick={() => setMode(isLogin ? 'signup' : 'login')}
              className="ml-2 text-neon font-notch font-black uppercase tracking-widest hover:underline underline-offset-4"
            >
              {isLogin ? 'Create an account' : 'Log In'}
            </button>
          </p>

          {isLogin && (
            <div>
              <button 
                type="button"
                onClick={() => setMode('forgot-password')}
                className="text-[10px] font-black font-notch uppercase tracking-[0.2em] text-gray-500 hover:text-gray-300 transition-colors"
              >
                Forgot Password?
              </button>
            </div>
          )}

          {!isLogin && (
            <div className="pt-6 border-t border-white/5 text-[10px] text-gray-500 font-urbanist space-y-1.5 opacity-80">
              <p className="font-bold text-gray-400">We never place orders on your behalf</p>
              <p>Read-only access to your data • Cancel anytime</p>
            </div>
          )}
        </footer>
      </form>
    );
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white animate-in fade-in duration-500">
      
      {/* Light Branding Header (No Nav) */}
      <div className="mb-10 flex items-center gap-3 animate-in slide-in-from-top-4 duration-700">
         <div className="w-8 h-8 bg-black rotate-45 flex items-center justify-center shadow-lg">
            <div className="w-4 h-4 bg-neon -rotate-45" />
         </div>
         <span className="font-notch font-black text-xl uppercase tracking-tighter text-black">
            RESTOCK<span className="text-gray-300">PLANNER</span>
         </span>
      </div>

      <div className="w-full max-w-md">
        <div className="bg-black text-white p-10 lg:p-12 rounded-30 shadow-2xl border border-white/5 relative overflow-hidden">
          {/* Subtle Background Glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-neon/10 rounded-full blur-3xl -mr-16 -mt-16" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-neon/5 rounded-full blur-3xl -ml-16 -mb-16" />

          <div className="relative z-10">
             {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;