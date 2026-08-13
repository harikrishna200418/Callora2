import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ArrowLeft, Video, Phone, CheckCheck, BatteryWarning, PlusCircle, Mic, Paperclip, Smile, Camera, MoreVertical, Send } from 'lucide-react';
import { useStore } from '../store/useStore';

export default function Chat() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const isWhatsApp = new URLSearchParams(location.search).get('wa') === 'true';
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const batteryProtectionLevel = useStore(state => state.user?.batteryProtectionLevel) || 7;
  const user = useStore(state => state.user);

  // Mock contact details based on ID with Snap-like usernames
  const contact = {
    name: id === 'chat-1' ? 'Alex Mercer' : isWhatsApp ? 'WhatsApp Contact' : 'Sarah Chen',
    username: id === 'chat-1' ? 'alex_m' : isWhatsApp ? 'WhatsApp' : 'sarahc_99',
    online: true,
    avatar: id === 'chat-1' 
      ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop'
      : isWhatsApp 
      ? 'https://images.unsplash.com/photo-1511367461989-f85a21fda167?q=80&w=200&auto=format&fit=crop'
      : 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop'
  };

  const [messages, setMessages] = useState([
    { id: 1, text: 'Hey! Are we still on for the sync later?', time: '10:42 AM', sender: 'them', status: 'read' },
    { id: 2, text: 'Yes absolutely. I have the updated designs ready to review.', time: '10:45 AM', sender: 'me', status: 'read' },
    { id: 3, text: 'Awesome. We can also test out the battery guard feature.', time: '10:46 AM', sender: 'them', status: 'read' }
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };

  const handleSend = async () => {
    if (!message.trim()) return;
    const currentMessage = message;
    setMessage('');
    
    setMessages(prev => [...prev, {
      id: Date.now(),
      text: currentMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sender: 'me',
      status: 'sent'
    }]);

    if (isWhatsApp) {
      try {
        await fetch('/api/whatsapp/send', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer DEMO_TOKEN`
          },
          body: JSON.stringify({
            to: "1234567890", // In a real app, this would be the contact's actual phone number
            text: currentMessage,
            conversationId: id
          })
        });
      } catch (e) {
        console.error("Failed to send WA message:", e);
      }
    }
  };

  const handleCall = (video: boolean) => {
    navigate(`/call/${id}?video=${video}`);
  };

  return (
    <div className="h-screen w-full flex flex-col relative bg-[#050505] overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none opacity-20" style={{
        backgroundImage: `radial-gradient(#22c55e 1px, transparent 1px)`,
        backgroundSize: '24px 24px'
      }}></div>

      <header className="fixed top-0 w-full z-50 bg-[#0a0a0a] border-b border-[#1f1f1f] flex items-center justify-between px-4 h-16 shadow-md">
        <div className="flex items-center gap-2 flex-1">
          <button type="button" onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          
          <div className="flex items-center gap-3 cursor-pointer">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-tr from-orange-400 to-pink-500 p-[2px]">
              <div className="w-full h-full rounded-full overflow-hidden border-2 border-[#0a0a0a]">
                <img src={contact.avatar} alt={contact.name} className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="flex flex-col">
              <h2 className="font-bold text-[15px] text-white leading-tight">{contact.name}</h2>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-gray-400 font-medium">@{contact.username}</span>
                {contact.online && (
                  <span className="text-[10px] text-primary flex items-center gap-1 ml-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                    Online
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-5 text-gray-400">
          <Video onClick={() => handleCall(true)} className="w-6 h-6 cursor-pointer hover:text-white transition-colors" />
          <Phone onClick={() => handleCall(false)} className="w-5 h-5 cursor-pointer hover:text-white transition-colors" />
          <MoreVertical className="w-6 h-6 cursor-pointer hover:text-white transition-colors" />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pt-20 pb-24 px-4 flex flex-col gap-4 relative z-10 scroll-smooth">
        <div className="flex justify-center w-full my-2">
          <span className="text-[11px] px-3 py-1 bg-[#1a1a1a] border border-[#2a2a2a] text-gray-400 font-medium rounded-lg shadow-sm">
            E2E ENCRYPTED
          </span>
        </div>
        <div className="flex justify-center w-full my-2">
          <span className="text-xs text-gray-500 font-medium px-3 py-1 bg-white/5 rounded-full uppercase tracking-widest shadow-sm">Today</span>
        </div>

        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-2 max-w-[85%] ${msg.sender === 'me' ? 'self-end flex-col items-end' : 'self-start flex-col items-start'}`}>
            <div className={`p-3 px-4 text-[15px] shadow-sm leading-relaxed ${
              msg.sender === 'me' 
                ? 'bg-[#075e54] text-white rounded-[18px] rounded-tr-[4px]' 
                : 'bg-[#1a1a1a] text-[#e0e0e0] border border-[#2a2a2a] rounded-[18px] rounded-tl-[4px]'
            }`}>
              {msg.text}
            </div>
            <div className={`flex items-center gap-1 px-1 ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
              <span className="text-[10px] text-gray-500 font-medium">{msg.time}</span>
              {msg.sender === 'me' && (
                <CheckCheck className={`w-3.5 h-3.5 ${msg.status === 'read' ? 'text-blue-400' : 'text-gray-500'}`} />
              )}
            </div>
          </div>
        ))}

        <div className="flex justify-center w-full my-4">
          <div className="bg-[#1a1a1a] px-4 py-2.5 rounded-xl flex items-center gap-3 border border-red-500/20 shadow-md">
            <div className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center">
              <BatteryWarning className="w-4 h-4 text-red-500" />
            </div>
            <span className="text-xs text-gray-300 font-medium">Power Guard set to <strong className="text-red-400">{batteryProtectionLevel}%</strong>.</span>
          </div>
        </div>

        <div ref={messagesEndRef} />
      </main>

      {/* WhatsApp style Input Area */}
      <div className="fixed bottom-0 left-0 w-full px-2 py-3 pb-6 bg-[#0a0a0a] border-t border-[#1f1f1f] z-50 flex items-end gap-2">
        <button type="button" className="w-10 h-10 mb-1 rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-colors flex-shrink-0">
          <PlusCircle className="w-6 h-6" />
        </button>
        
        <div className="flex-1 min-h-[48px] bg-[#151515] border border-[#2a2a2a] rounded-3xl flex items-end px-2 py-1 shadow-inner">
          <button type="button" className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-primary transition-colors flex-shrink-0">
            <Smile className="w-6 h-6" />
          </button>
          
          <textarea 
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Message..." 
            className="flex-1 bg-transparent border-none text-white placeholder:text-gray-500 text-[15px] focus:ring-0 py-2.5 outline-none resize-none max-h-32"
            rows={1}
            style={{ minHeight: '40px' }}
          />
          
          <div className="flex items-center gap-1 pb-1 flex-shrink-0">
            <input 
              type="file" 
              accept="image/*,video/*" 
              capture="environment" 
              ref={fileInputRef} 
              className="hidden" 
              onChange={(e) => {
                // handle file selection in the future
                console.log(e.target.files);
              }}
            />
            <button type="button" className="w-9 h-9 rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-colors">
              <Paperclip className="w-5 h-5 -rotate-45" />
            </button>
            {!message.trim() && (
              <button type="button" onClick={handleCameraClick} className="w-9 h-9 rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                <Camera className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
        
        <button 
          type="button"
          onClick={message.trim() ? handleSend : undefined}
          className="w-12 h-12 mb-0.5 rounded-full bg-primary flex items-center justify-center text-white cursor-pointer hover:scale-105 transition-transform flex-shrink-0 shadow-lg shadow-primary/20"
        >
          {message.trim() ? <Send className="w-5 h-5 ml-1" /> : <Mic className="w-6 h-6" />}
        </button>
      </div>
    </div>
  );
}
