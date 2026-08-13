import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { useStore } from '../store/useStore';
import { ArrowLeft, Camera, ArrowRight, BatteryWarning } from 'lucide-react';

export default function ProfileSetup() {
  const user = useStore(state => state.user);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  // 10, 7, or 5
  const [batteryLimit, setBatteryLimit] = useState(user?.batteryProtectionLevel || 7);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setUser = useStore(state => state.setUser);
  const updateUser = useStore(state => state.updateUser);

  useEffect(() => {
    if (user && !displayName && user.displayName) {
      setDisplayName(user.displayName);
    }
  }, [user]);

  const handleFinish = async () => {
    if (!displayName.trim()) return;
    setLoading(true);
    
    try {
      // Here we would ideally sync to our Postgres DB
      // For now, we update local state which works fine for the demo scope
      updateUser({
        displayName,
        bio,
        batteryProtectionLevel: batteryLimit
      });
      navigate('/home');
    } catch (err) {
      console.warn("Save failed, falling back to local state:", err);
      navigate('/home');
    } finally {
      setLoading(false);
    }
  };

  const getSliderBg = () => {
    if (batteryLimit === 5) return 'linear-gradient(90deg, #ef4444 0%, #f87171 100%)';
    if (batteryLimit === 7) return 'linear-gradient(135deg, #f97316 0%, #fb923c 100%)';
    return '#22c55e';
  };

  return (
    <main className="flex-1 flex flex-col px-6 pt-12 pb-16 relative z-10 w-full max-w-md mx-auto">
      <header className="flex justify-between items-center mb-8">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-xs font-medium text-outline">Final Step</div>
      </header>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-on-surface mb-1">Create Profile</h1>
        <p className="text-on-surface-variant">Set up your identity and hero features.</p>
      </div>

      <div className="flex justify-center mb-8">
        <div className="relative group cursor-pointer w-32 h-32">
        <div className="w-full h-full rounded-full glass-card flex items-center justify-center overflow-hidden border-2 border-dashed border-outline hover:border-primary transition-colors relative z-10">
            <div className="absolute inset-0 flex flex-col items-center justify-center text-primary bg-background/40">
              <Camera className="w-6 h-6 mb-1" />
              <span className="text-xs font-medium">Upload</span>
            </div>
          </div>
          <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl scale-90 group-hover:scale-110 transition-transform duration-500 z-0"></div>
        </div>
      </div>

      <div className="flex flex-col gap-6 mb-8">
        <div className="relative">
          <input 
            type="text" 
            id="name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full bg-surface-variant border-0 border-b border-outline focus:border-primary focus:ring-0 px-4 pt-6 pb-2 text-lg text-on-surface rounded-t-lg transition-colors peer placeholder-transparent outline-none" 
            placeholder="Name" 
          />
          <label htmlFor="name" className="absolute left-4 top-4 text-sm text-on-surface-variant transition-all peer-focus:-translate-y-3 peer-focus:text-xs peer-focus:text-primary peer-placeholder-shown:translate-y-0 peer-placeholder-shown:text-sm pointer-events-none origin-left">
            Full Name
          </label>
        </div>
        
        <div className="relative">
          <textarea 
            id="bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full bg-surface-variant border-0 border-b border-outline focus:border-primary focus:ring-0 px-4 pt-6 pb-2 text-on-surface rounded-t-lg transition-colors peer placeholder-transparent resize-none outline-none" 
            placeholder="Bio" 
            rows={2}
          ></textarea>
          <label htmlFor="bio" className="absolute left-4 top-4 text-sm text-on-surface-variant transition-all peer-focus:-translate-y-3 peer-focus:text-xs peer-focus:text-primary peer-placeholder-shown:translate-y-0 peer-placeholder-shown:text-sm pointer-events-none origin-left">
            Bio (Optional)
          </label>
        </div>
      </div>

      <div className="glass-card rounded-xl p-5 mb-8 relative overflow-hidden group shadow-[0_0_20px_rgba(34,197,94,0.05)]">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-error/20 rounded-full blur-2xl opacity-50"></div>
        
        <div className="flex justify-between items-start mb-4 relative z-10">
          <div className="flex items-center gap-2">
            <BatteryWarning className="w-5 h-5 text-error" />
            <h3 className="font-semibold text-lg text-on-surface">Battery Protection</h3>
          </div>
        </div>
        
        <p className="text-sm text-on-surface-variant mb-6 relative z-10">
          Automatically ends calls before your phone dies to preserve power.
        </p>
        
        <div className="relative z-10">
          <div className="flex justify-between mb-2 text-xs font-medium text-outline">
            <span>10%</span>
            <span>7%</span>
            <span>5%</span>
          </div>
          
          <input 
            type="range" 
            min="5" max="10" step="1"
            value={batteryLimit}
            onChange={(e) => setBatteryLimit(Number(e.target.value))}
            className="w-full accent-primary h-2 bg-surface-variant rounded-full appearance-none cursor-pointer outline-none"
            style={{ 
              background: `linear-gradient(to right, ${getSliderBg()} ${(batteryLimit-5)*20}%, #31353d ${(batteryLimit-5)*20}%)` 
            }}
          />
          
          <div className="bg-surface-variant/30 rounded-lg p-3 text-center mt-4">
            <p className={`text-sm font-medium ${batteryLimit === 5 ? 'text-tertiary' : 'text-primary'}`}>
              Calls end when battery hits <span className="font-bold">{batteryLimit}%</span>.
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1"></div>

      <button 
        onClick={handleFinish}
        disabled={loading || !displayName.trim()}
        className="w-full btn-primary-liquid rounded-full py-4 px-6 flex items-center justify-center gap-2 font-semibold text-lg shadow-[0_4px_20px_rgba(34,197,94,0.3)] disabled:opacity-50"
      >
        {loading ? 'Saving...' : 'Finish Setup'}
        <ArrowRight className="w-5 h-5" />
      </button>
      <style>{`
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #22c55e;
          box-shadow: 0 0 10px rgba(34, 197, 94, 0.5);
        }
      `}</style>
    </main>
  );
}
