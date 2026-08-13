import { useNavigate } from 'react-router-dom';
import { ArrowRight, Shield } from 'lucide-react';

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <main className="flex-1 flex flex-col h-screen w-full relative z-10 overflow-hidden">
      {/* Top 60% Hero Illustration Area */}
      <section className="h-[55%] w-full relative flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div 
            className="bg-cover bg-center w-full h-full opacity-60 mix-blend-screen scale-110"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2000&auto=format&fit=crop')",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/60 to-background z-10"></div>
        </div>
        
        <div className="relative z-20 flex flex-col items-center animate-[pulse_3s_ease-in-out_infinite]">
          <Shield className="w-20 h-20 text-primary drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" strokeWidth={1} />
        </div>
      </section>

      {/* Bottom 45% CTA Area */}
      <section className="h-[45%] w-full px-6 pb-12 flex flex-col justify-end z-20 -mt-8 relative">
        <div className="glass-card rounded-xl p-8 flex flex-col gap-6 shadow-2xl animate-[fadeInUp_0.8s_ease-out_forwards]">
          <div className="flex flex-col gap-2 text-center">
            <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent">
              CallShield
            </h1>
            <h2 className="text-2xl font-semibold text-on-surface">
              Connect Smart. Stay Available.
            </h2>
            <p className="text-on-surface-variant max-w-sm mx-auto mt-2">
              Intelligent call routing that respects your battery life and your focus. Experience fluid communication.
            </p>
          </div>

          <div className="flex flex-col gap-4 w-full max-w-md mx-auto mt-2">
            <button 
              onClick={() => navigate('/login')}
              className="w-full btn-primary-liquid rounded-full py-4 font-semibold text-lg shadow-[0_0_20px_rgba(34,197,94,0.3)] hover:opacity-90 flex items-center justify-center gap-2"
            >
              <span>Get Started</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="w-full bg-white/5 backdrop-blur-md border border-white/10 text-on-surface rounded-full py-4 font-semibold text-lg hover:bg-white/10 active:scale-95 transition-all duration-200"
            >
              Sign In
            </button>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </main>
  );
}
