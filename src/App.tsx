import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Splash from './pages/Splash';
import Welcome from './pages/Welcome';
import Login from './pages/Login';
import ProfileSetup from './pages/ProfileSetup';
import Home from './pages/Home';
import Chat from './pages/Chat';
import ActiveCall from './pages/ActiveCall';
import { useStore } from './store/useStore';

export default function App() {
  const user = useStore((state) => state.user);
  
  return (
    <BrowserRouter>
      <div className="liquid-bg fixed inset-0 z-[-1]"></div>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile-setup" element={<ProfileSetup />} />
        
        {/* Protected Routes */}
        <Route 
          path="/home" 
          element={user ? <Home /> : <Navigate to="/welcome" />} 
        />
        <Route 
          path="/chat/:id" 
          element={user ? <Chat /> : <Navigate to="/welcome" />} 
        />
        <Route 
          path="/call/:id" 
          element={user ? <ActiveCall /> : <Navigate to="/welcome" />} 
        />
      </Routes>
    </BrowserRouter>
  );
}
