import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';

export default function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/welcome');
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="h-screen w-full flex items-center justify-center overflow-hidden relative selection:bg-primary-container selection:text-on-primary-container">
      <div className="absolute inset-0 z-0 bg-[#050505] overflow-hidden pointer-events-none">
        <div className="liquid-bg absolute inset-0"></div>
      </div>

      {/* Main Brand Anchor */}
      <div className="relative z-10 flex flex-col items-center justify-center animate-[liquid-entrance_1.2s_cubic-bezier(0.19,1,0.22,1)_forwards]">
        {/* Logo Icon abstraction */}
        <div className="mb-8 relative flex items-center justify-center w-24 h-24 rounded-full bg-surface/20 backdrop-blur-xl border border-white/10 shadow-[0_0_40px_rgba(173,198,255,0.15)]">
          <Shield className="w-12 h-12 text-primary" strokeWidth={1.5} />
          <div className="absolute inset-0 rounded-full border border-primary/30 mix-blend-overlay"></div>
        </div>
        {/* Brand Name */}
        <h1 className="font-display-lg text-display-lg tracking-tighter">
          <span className="bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent bg-[length:200%_auto] inline-block">
            CallShield
          </span>
        </h1>
      </div>
      
      <style>{`
        @keyframes liquid-entrance {
          0% { opacity: 0; transform: scale(0.8) translateY(20px); filter: blur(12px); }
          60% { opacity: 1; transform: scale(1.02) translateY(-5px); filter: blur(2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); filter: blur(0); }
        }
        @keyframes liquid-gradient-flow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </div>
  );
}
