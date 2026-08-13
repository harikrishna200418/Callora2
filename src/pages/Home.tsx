import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BatteryCharging, MessageCircle, Phone, CircleDot, Camera, PhoneMissed, PhoneIncoming, PhoneOutgoing, Video, Plus, MoreVertical, CheckCircle2 } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function Home() {
  const navigate = useNavigate();
  const user = useStore(state => state.user);
  const [activeTab, setActiveTab] = useState<'chats' | 'status' | 'calls' | 'settings'>('chats');
  
  const [dbConversations, setDbConversations] = useState<any[]>([]);
  const [waStatus, setWaStatus] = useState({ enabled: false });
  const [loading, setLoading] = useState(true);
  const authCookie = 'DEMO_TOKEN'; // Mock local handling, should use real token usually

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [waRes, convRes] = await Promise.all([
          fetch('/api/whatsapp/status'),
          fetch('/api/conversations', {
            headers: { 'Authorization': `Bearer DEMO_TOKEN` }
          }).catch(() => null)
        ]);

        if (waRes.ok) setWaStatus(await waRes.json());
        if (convRes && convRes.ok) setDbConversations(await convRes.json());
      } catch (e) {
        console.error("Failed to load data", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);
  
  // Two specific people contacted, with Snap-like usernames
  const mockChats = [
    {
      id: 'chat-1',
      name: 'Alex Mercer',
      username: 'alex_m',
      time: '12:42 PM',
      preview: 'Incoming secure file transfer...',
      unread: 2,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
      online: true,
      type: 'direct'
    },
    {
      id: 'chat-2',
      name: 'Sarah Chen',
      username: 'sarahc_99',
      time: 'Mon',
      preview: 'typing...',
      unread: 0,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop',
      online: true,
      type: 'direct'
    }
  ];

  // Merge real DB WhatsApp conversations with mock
  const mergedChats = [...dbConversations.map(c => ({
    id: c.id,
    name: c.title || 'Unknown',
    username: c.type === 'whatsapp' ? 'WhatsApp' : 'user',
    time: 'Now',
    preview: 'Tap to view messages',
    unread: 0,
    avatar: 'https://images.unsplash.com/photo-1511367461989-f85a21fda167?q=80&w=200&auto=format&fit=crop',
    online: true,
    type: c.type
  })), ...mockChats];

  const calls = [
    { id: 1, name: 'Alex Mercer', time: 'Today, 10:30 AM', type: 'missed', isVideo: true, avatar: mockChats[0].avatar },
    { id: 2, name: 'Sarah Chen', time: 'Yesterday, 8:45 PM', type: 'outgoing', isVideo: false, avatar: mockChats[1].avatar },
    { id: 3, name: 'Alex Mercer', time: 'Monday, 2:15 PM', type: 'incoming', isVideo: true, avatar: mockChats[0].avatar },
  ];

  const statuses = [
    { id: 1, name: 'Sarah Chen', time: '45 minutes ago', avatar: mockChats[1].avatar, viewed: false },
    { id: 2, name: 'Alex Mercer', time: '2 hours ago', avatar: mockChats[0].avatar, viewed: true },
  ];

  return (
    <div className="min-h-screen relative overflow-x-hidden pb-32">
      <header className="fixed top-0 w-full z-50 bg-[#050505]/80 backdrop-blur-md border-b border-[#1f1f1f] flex items-center justify-between px-5 h-16">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-[#1a1a1a]">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-primary font-bold">
                {user?.displayName?.charAt(0) || 'U'}
              </div>
            )}
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            CallShield
          </span>
        </div>
        <div className="flex items-center gap-4 text-gray-400">
          <input 
            type="file" 
            accept="image/*,video/*" 
            capture="environment" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={(e) => {
              console.log(e.target.files);
            }}
          />
          <Camera onClick={handleCameraClick} className="w-6 h-6 cursor-pointer hover:text-white transition-colors" />
          <BatteryCharging className="w-6 h-6 text-primary cursor-pointer hover:opacity-80 transition-opacity" />
          <MoreVertical onClick={() => setActiveTab('settings')} className="w-6 h-6 cursor-pointer hover:text-white transition-colors" />
        </div>
      </header>

      {/* Floating Action Button */}
      {activeTab !== 'settings' && (
        <button 
          type="button"
          onClick={activeTab === 'status' ? handleCameraClick : undefined}
          className="fixed bottom-24 right-5 w-14 h-14 bg-primary text-white rounded-xl shadow-lg shadow-primary/20 flex items-center justify-center z-40 hover:scale-105 transition-transform active:scale-95"
        >
          {activeTab === 'chats' && <MessageCircle className="w-6 h-6 fill-current" />}
          {activeTab === 'calls' && <Phone className="w-6 h-6 fill-current" />}
          {activeTab === 'status' && <Camera className="w-6 h-6 fill-current" />}
        </button>
      )}

      {activeTab !== 'settings' && (
        <div className="pt-20 px-5 pb-4 sticky top-0 z-30 bg-[#050505]/95 backdrop-blur-md">
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5 opacity-40" />
            <input 
              type="text" 
              placeholder={activeTab === 'chats' ? "Search conversations..." : "Search..."}
              className="w-full bg-[#151515] rounded-xl py-3 pl-12 pr-4 text-sm text-gray-300 placeholder:text-gray-500 border-none focus:ring-1 focus:ring-primary outline-none"
            />
          </div>
        </div>
      )}

      <main className={`px-5 pb-24 ${activeTab === 'settings' ? 'pt-24' : 'space-y-3'}`}>
        {activeTab === 'chats' && mergedChats.map(chat => (
          <div 
            key={chat.id}
            onClick={() => navigate(`/chat/${chat.id}${chat.type === 'whatsapp' ? '?wa=true' : ''}`)}
            className={`glass-card rounded-xl p-4 flex items-center gap-4 active:scale-[0.98] transition-transform duration-200 cursor-pointer ${chat.unread === 0 ? 'opacity-80' : ''}`}
          >
            <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 relative bg-gradient-to-tr from-orange-400 to-pink-500 p-[2px]">
              <div className="w-full h-full rounded-full overflow-hidden border-2 border-[#050505]">
                <img src={chat.avatar} alt={chat.name} className="w-full h-full object-cover" />
              </div>
              {chat.online && (
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-primary rounded-full border-2 border-[#050505]"></div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline mb-0.5">
                <h3 className="text-base font-bold text-white truncate flex items-center gap-2">
                  {chat.name}
                  {chat.type === 'whatsapp' && (
                    <span className="text-[10px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded uppercase tracking-wider">WA</span>
                  )}
                </h3>
                <span className={`text-[10px] ${chat.unread > 0 ? 'text-primary font-bold' : 'text-gray-500'}`}>
                  {chat.time}
                </span>
              </div>
              <p className="text-xs text-primary font-medium mb-1 tracking-wide">@{chat.username}</p>
              <p className={`text-sm truncate ${chat.unread > 0 ? 'text-gray-300 font-medium' : chat.preview === 'typing...' ? 'text-primary italic font-medium' : 'text-gray-500'}`}>
                {chat.preview}
              </p>
            </div>
            
            {chat.unread > 0 && (
              <div className="flex-shrink-0 flex flex-col items-end gap-1">
                <div className="min-w-[20px] h-5 px-1.5 rounded-full bg-primary flex items-center justify-center text-[10px] text-white font-bold">
                  {chat.unread}
                </div>
              </div>
            )}
          </div>
        ))}

        {activeTab === 'status' && (
          <div className="space-y-4">
            <div className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer">
              <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 relative border-2 border-gray-600">
                <img src={user?.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop'} alt="My Status" className="w-full h-full object-cover opacity-50" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                  <Plus className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold text-white">My Status</h3>
                <p className="text-sm text-gray-500">Tap to add status update</p>
              </div>
            </div>

            <div className="pt-2">
              <h4 className="text-xs font-bold text-gray-600 uppercase tracking-widest px-2 mb-3">Recent Updates</h4>
              <div className="space-y-3">
                {statuses.map(status => (
                  <div key={status.id} className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer">
                    <div className={`w-14 h-14 rounded-full overflow-hidden flex-shrink-0 relative p-[2px] ${status.viewed ? 'bg-gray-600' : 'bg-primary'}`}>
                      <div className="w-full h-full rounded-full overflow-hidden border-2 border-[#050505]">
                        <img src={status.avatar} alt={status.name} className="w-full h-full object-cover" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-bold text-white truncate">{status.name}</h3>
                      <p className="text-sm text-gray-500">{status.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'calls' && (
          <div className="space-y-3">
            <div className="flex items-center gap-4 mb-4 px-2 cursor-pointer group">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary group-hover:bg-primary/30 transition-colors">
                <Phone className="w-5 h-5 fill-current" />
              </div>
              <h3 className="text-base font-bold text-white">Create call link</h3>
            </div>
            
            <h4 className="text-xs font-bold text-gray-600 uppercase tracking-widest px-2 mb-3 mt-4">Recent</h4>
            
            {calls.map(call => (
              <div key={call.id} className="glass-card rounded-xl p-4 flex items-center gap-4 cursor-pointer">
                <img src={call.avatar} alt={call.name} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                
                <div className="flex-1 min-w-0">
                  <h3 className={`text-base font-bold truncate ${call.type === 'missed' ? 'text-error' : 'text-white'}`}>
                    {call.name}
                  </h3>
                  <div className="flex items-center gap-1 mt-0.5">
                    {call.type === 'missed' && <PhoneMissed className="w-3 h-3 text-error" />}
                    {call.type === 'incoming' && <PhoneIncoming className="w-3 h-3 text-gray-500" />}
                    {call.type === 'outgoing' && <PhoneOutgoing className="w-3 h-3 text-primary" />}
                    <span className="text-xs text-gray-500">{call.time}</span>
                  </div>
                </div>
                
                <div className="flex-shrink-0 text-primary p-2 hover:bg-white/5 rounded-full transition-colors">
                  {call.isVideo ? <Video className="w-6 h-6" /> : <Phone className="w-6 h-6" />}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6 animate-[slideUp_0.4s_ease-out_forwards]">
            <h2 className="text-2xl font-bold text-white mb-6">Settings</h2>
            
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-primary/20 flex items-center justify-center">
                  <img src="https://images.unsplash.com/photo-1614680376593-902f74a5cecb?q=80&w=150&auto=format&fit=crop" className="w-8 h-8 rounded-full" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">WhatsApp Integration</h3>
                  <p className="text-sm text-gray-400">Zero-Cost Official Meta API</p>
                </div>
              </div>

              {waStatus.enabled ? (
                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-green-500 font-bold mb-1">Active & Configured</h4>
                    <p className="text-sm text-gray-400">
                      Your environment variables are set. Incoming messages will be processed securely via webhook and routed to your inbox. 
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4">
                  <h4 className="text-orange-400 font-bold mb-2">Not Configured</h4>
                  <p className="text-sm text-gray-400 mb-4">
                    WhatsApp features are gracefully disabled because credentials are missing from your <code className="bg-black/50 px-1 py-0.5 rounded">.env</code> file.
                  </p>
                  <ul className="text-xs text-gray-500 space-y-2 list-disc pl-4">
                    <li>WHATSAPP_ACCESS_TOKEN</li>
                    <li>WHATSAPP_PHONE_NUMBER_ID</li>
                    <li>WHATSAPP_VERIFY_TOKEN</li>
                  </ul>
                </div>
              )}
            </div>
            
            <div className="glass-card rounded-2xl p-6 opacity-50">
              <h3 className="text-base font-bold text-white mb-2">Database Connection</h3>
              <p className="text-sm text-primary flex items-center gap-2">
                <CircleDot className="w-3 h-3 fill-current" />
                Connected to PostgreSQL
              </p>
            </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 w-full px-4 pb-8 pt-4 flex justify-around items-center bg-[#050505] border-t border-[#1f1f1f] z-50">
        <button 
          type="button"
          onClick={() => setActiveTab('chats')}
          className={`flex flex-col items-center justify-center transition-colors relative ${activeTab === 'chats' ? 'text-primary' : 'text-gray-500 hover:text-gray-300'}`}
        >
          <MessageCircle className={`mb-1 w-6 h-6 ${activeTab === 'chats' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-bold">Chats</span>
        </button>
        <button 
          type="button"
          onClick={() => setActiveTab('status')}
          className={`flex flex-col items-center justify-center transition-colors relative ${activeTab === 'status' ? 'text-primary' : 'text-gray-500 hover:text-gray-300'}`}
        >
          <CircleDot className={`mb-1 w-6 h-6 ${activeTab === 'status' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-bold">Status</span>
        </button>
        <button 
          type="button"
          onClick={() => setActiveTab('calls')}
          className={`flex flex-col items-center justify-center transition-colors relative ${activeTab === 'calls' ? 'text-primary' : 'text-gray-500 hover:text-gray-300'}`}
        >
          <Phone className={`mb-1 w-6 h-6 ${activeTab === 'calls' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-bold">Calls</span>
        </button>
      </nav>
    </div>
  );
}
