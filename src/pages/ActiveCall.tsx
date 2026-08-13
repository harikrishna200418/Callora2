import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { useBattery } from '../hooks/useBattery';
import { Mic, MicOff, Video, VideoOff, Volume2, PhoneOff, BatteryWarning } from 'lucide-react';

export default function ActiveCall() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isVideo = searchParams.get('video') === 'true';
  const user = useStore(state => state.user);
  
  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(isVideo);
  const [duration, setDuration] = useState(0);
  
  const battery = useBattery();
  const threshold = user?.batteryProtectionLevel || 7;
  
  // For testing in environment, if battery is not supported, we pretend it's 8%.
  const [simulatedBattery, setSimulatedBattery] = useState(battery.supported ? battery.level : 8);
  const currentBattery = battery.supported ? battery.level : simulatedBattery;
  const isCritical = currentBattery <= threshold;
  
  useEffect(() => {
    const timer = setInterval(() => setDuration(d => d + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleEndCall = () => {
    navigate(-1);
  };

  // Auto hangup logic
  useEffect(() => {
    if (isCritical) {
      const timeout = setTimeout(() => {
        handleEndCall();
      }, 5000); // 5 seconds warning before auto hangup
      return () => clearTimeout(timeout);
    }
  }, [isCritical]);

  const contact = {
    name: id === 'chat-1' ? 'Alex Mercer' : 'Sarah Jenkins',
    videoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1200&auto=format&fit=crop',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop'
  };

  // Draggable PiP (simplified for React)
  const [pipPos, setPipPos] = useState({ x: 0, y: 0 });

  return (
    <div className="h-screen w-full bg-background flex flex-col relative overflow-hidden select-none text-on-surface">
      {/* Background Media */}
      <div className={`absolute inset-0 z-0 w-full h-full transition-opacity duration-1000 ${isCritical ? 'opacity-40 filter blur-xl' : 'opacity-90'}`}>
        {videoOn ? (
          <img src={contact.videoUrl} alt="Video Feed" className="w-full h-full object-cover object-center" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-surface-container-lowest">
            <img src={contact.avatar} alt="Avatar" className="w-32 h-32 rounded-full mb-4 shadow-2xl" />
            <h2 className="text-2xl font-bold">{contact.name}</h2>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 pointer-events-none mix-blend-multiply"></div>
      </div>

      {isCritical && (
        <div className="absolute inset-0 z-10 pointer-events-none bg-error/10 animate-[peripheral-pulse_1.5s_ease-in-out_infinite]" />
      )}

      {/* Top Area */}
      <div className={`relative z-20 w-full px-5 pt-12 flex justify-between items-start pointer-events-none transition-opacity duration-500 ${isCritical ? 'opacity-0' : 'opacity-100'}`}>
        <div className="flex flex-col gap-1 pointer-events-auto bg-[#050505]/60 backdrop-blur-md rounded-xl px-5 py-3 border border-[#1f1f1f] shadow-lg">
          <h1 className="text-xl font-bold text-white">{contact.name}</h1>
          <p className="text-sm text-gray-400 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
            {formatTime(duration)}
          </p>
        </div>

        <div className="flex items-center gap-3 bg-surface/40 backdrop-blur-2xl rounded-full pl-3 pr-4 py-2 pointer-events-auto border border-white/10 shadow-lg" onClick={() => !battery.supported && setSimulatedBattery(prev => prev - 1)}>
          <BatteryWarning className={`w-5 h-5 ${currentBattery <= threshold + 5 ? 'text-tertiary' : 'text-primary'}`} />
          <span className="text-sm font-medium drop-shadow-md">{Math.round(currentBattery)}%</span>
        </div>
      </div>

      {/* PiP */}
      {videoOn && (
        <div 
          className={`absolute top-32 right-5 z-20 w-28 h-40 rounded-xl overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.5)] border border-white/20 pointer-events-auto cursor-move transition-transform hover:scale-105 ${isCritical ? 'opacity-0' : 'opacity-100'}`}
          style={{ transform: `translate(${pipPos.x}px, ${pipPos.y}px)` }}
          onClick={() => setPipPos({x: pipPos.x - 10, y: pipPos.y + 10})} // simple demo move
        >
          <img src={user?.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop'} alt="Self" className="w-full h-full object-cover" />
        </div>
      )}

      {/* Critical Battery Overlay */}
      {isCritical && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-6 bg-[#050505]/80 backdrop-blur-md">
          <div className="bg-[#151515] border border-error/30 rounded-2xl p-8 w-full max-w-sm flex flex-col items-center text-center shadow-[0_0_60px_rgba(239,68,68,0.2)]">
            <div className="mb-6 w-16 h-16 rounded-full bg-error/20 text-error flex items-center justify-center shadow-lg relative">
              <div className="absolute inset-0 rounded-full bg-error/20 animate-ping"></div>
              <BatteryWarning className="w-8 h-8 relative z-10" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">POWER GUARD</h1>
            
            <div className="flex items-center gap-2 bg-[#050505] rounded-full px-4 py-2 mb-6 border border-error/20">
              <span className="font-bold text-error">{Math.round(currentBattery)}%</span>
            </div>
            
            <p className="text-gray-400 text-sm mb-8">
              Call automatically terminating to prevent device shutdown.
            </p>
            
            <button 
              onClick={handleEndCall}
              className="w-full py-4 rounded-full bg-error text-white font-semibold shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <PhoneOff className="w-6 h-6" />
              <span>End Now</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Controls */}
      <div className={`mt-auto relative z-20 w-full px-5 pb-12 flex flex-col items-center gap-6 transition-opacity duration-500 ${isCritical ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <div className="bg-surface/20 backdrop-blur-3xl rounded-[32px] p-4 flex items-center gap-4 border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.3)] pointer-events-auto">
          <button 
            onClick={() => setMicOn(!micOn)}
            className={`w-14 h-14 rounded-full flex items-center justify-center backdrop-blur-md transition-all active:scale-90 ${micOn ? 'bg-white/10 text-on-surface border border-white/10' : 'bg-surface-container-highest text-on-surface-variant'}`}
          >
            {micOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
          </button>
          
          <button 
            onClick={() => setVideoOn(!videoOn)}
            className={`w-14 h-14 rounded-full flex items-center justify-center backdrop-blur-md transition-all active:scale-90 ${videoOn ? 'bg-white/10 text-on-surface border border-white/10' : 'bg-surface-container-highest text-on-surface-variant'}`}
          >
            {videoOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
          </button>
          
          <button className="w-14 h-14 rounded-full flex items-center justify-center bg-white/10 text-on-surface border border-white/10 backdrop-blur-md transition-all active:scale-90">
            <Volume2 className="w-6 h-6" />
          </button>
          
          <button 
            onClick={handleEndCall}
            className="w-16 h-16 rounded-full flex items-center justify-center bg-error/90 backdrop-blur-xl border border-error/50 text-on-error shadow-[0_0_25px_rgba(255,180,171,0.4)] hover:bg-error transition-all active:scale-90 ml-2"
          >
            <PhoneOff className="w-8 h-8" />
          </button>
        </div>
      </div>

      <style>{`
        @keyframes pulse-ring {
          0% { transform: scale(0.8); opacity: 0.5; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes peripheral-pulse {
          0%, 100% { box-shadow: inset 0 0 40px rgba(255, 180, 171, 0.1); }
          50% { box-shadow: inset 0 0 100px rgba(255, 180, 171, 0.4); }
        }
      `}</style>
    </div>
  );
}
