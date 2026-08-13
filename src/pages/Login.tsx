import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, googleAuthProvider, githubAuthProvider } from '../lib/firebase';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { useStore } from '../store/useStore';
import { ArrowLeft, Shield, Mail, Lock, Fingerprint, Github } from 'lucide-react';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setUser = useStore(state => state.setUser);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let result;
      if (isLogin) {
        result = await signInWithEmailAndPassword(auth, email, password);
      } else {
        result = await createUserWithEmailAndPassword(auth, email, password);
      }
      await syncUser(result.user);
    } catch (err: any) {
      console.warn("Auth failed:", err);
      if (err.code === 'auth/operation-not-allowed' || err.message?.includes('not-allowed')) {
        setError('Provider not enabled. Falling back to Demo Mode...');
        setTimeout(() => fallbackToDemo(), 1500);
      } else {
        setError(err.message || 'Authentication failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = async (provider: any) => {
    setError('');
    setLoading(true);

    try {
      const result = await signInWithPopup(auth, provider);
      await syncUser(result.user);
    } catch (err: any) {
      console.warn("Auth failed:", err);
      if (err.code === 'auth/operation-not-allowed' || err.message?.includes('not-allowed')) {
        setError('Provider not enabled. Falling back to Demo Mode...');
        setTimeout(() => fallbackToDemo(), 1500);
      } else {
        setError(err.message || 'Authentication failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const fallbackToDemo = async () => {
    try {
      const res = await fetch('/api/auth/sync', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer DEMO_TOKEN`
        }
      });
      const data = await res.json();
      setUser({
        uid: data.user.uid,
        phoneNumber: data.user.whatsappNumber || '',
        displayName: data.user.displayName || 'Demo User',
        photoURL: data.user.photoURL || '',
        batteryProtectionLevel: 7
      });
      navigate('/home');
    } catch (e) {
      console.error(e);
      setError("Demo mode failed to initialize.");
    }
  };

  const syncUser = async (firebaseUser: any) => {
    const token = await firebaseUser.getIdToken();
    
    // Sync user with backend
    const res = await fetch('/api/auth/sync', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!res.ok) {
      throw new Error('Failed to sync user');
    }
    
    const data = await res.json();
    
    setUser({
      uid: data.user.uid,
      phoneNumber: data.user.whatsappNumber || '',
      displayName: data.user.displayName || firebaseUser.email || 'User',
      photoURL: data.user.photoURL || '',
      batteryProtectionLevel: 7 // default from original
    });
    
    navigate('/home');
  };

  return (
    <main className="flex-1 flex flex-col items-center p-6 w-full max-w-md mx-auto relative z-10">
      <header className="w-full flex items-center mb-8 pt-4">
        <button onClick={() => navigate(-1)} className="p-2 rounded-full glass-card text-on-surface hover:bg-surface/40 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
      </header>

      <div className="w-full animate-[slideUp_0.6s_ease-out_forwards] flex flex-col items-center mb-6">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-green-400 to-emerald-500 flex items-center justify-center mb-4 shadow-lg shadow-green-500/20">
          <Shield className="w-8 h-8 text-white" strokeWidth={1.5} />
        </div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent text-center">
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h1>
        <p className="text-base text-on-surface-variant text-center mt-2">
          {isLogin ? 'Sign in to access your dashboard' : 'Join to access your dashboard'}
        </p>
      </div>

      <form onSubmit={handleEmailAuth} className="w-full glass-card rounded-2xl p-6 shadow-xl flex flex-col gap-4">
        {error && <div className="text-error text-sm text-center bg-error-container/30 p-2 rounded">{error}</div>}
        
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-on-surface-variant ml-1 tracking-wider uppercase">Email Address</label>
          <div className="relative flex items-center">
            <Mail className="absolute left-4 w-5 h-5 text-outline" />
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg py-3 pl-12 pr-4 text-on-surface placeholder:text-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none"
              placeholder="name@example.com"
              required
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-end ml-1">
            <label className="text-xs font-medium text-on-surface-variant tracking-wider uppercase">Password</label>
            {isLogin && <a href="#" className="text-xs text-primary hover:text-primary-container">Forgot?</a>}
          </div>
          <div className="relative flex items-center">
            <Lock className="absolute left-4 w-5 h-5 text-outline" />
            <input 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg py-3 pl-12 pr-4 text-on-surface placeholder:text-outline-variant focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none"
              placeholder="••••••••"
              required
            />
          </div>
        </div>

        <button 
          type="submit"
          disabled={loading}
          className="w-full mt-2 btn-primary-liquid font-semibold py-3 rounded-lg shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
        </button>

        <div className="text-center mt-2">
          <button type="button" onClick={() => setIsLogin(!isLogin)} className="text-sm text-on-surface-variant hover:text-primary transition-colors">
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>
        
        <div className="relative flex items-center py-2">
          <div className="flex-grow border-t border-outline"></div>
          <span className="flex-shrink-0 mx-4 text-xs text-on-surface-variant uppercase tracking-wider">Or continue with</span>
          <div className="flex-grow border-t border-outline"></div>
        </div>

        <div className="flex gap-3">
          <button 
            type="button"
            onClick={() => handleOAuthLogin(googleAuthProvider)}
            disabled={loading}
            className="flex-1 bg-white/5 hover:bg-white/10 text-on-surface font-semibold py-2.5 rounded-lg border border-white/10 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Google
          </button>
          
          <button 
            type="button"
            onClick={() => handleOAuthLogin(githubAuthProvider)}
            disabled={loading}
            className="flex-1 bg-white/5 hover:bg-white/10 text-on-surface font-semibold py-2.5 rounded-lg border border-white/10 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Github className="w-5 h-5" />
            GitHub
          </button>
        </div>
      </form>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </main>
  );
}

