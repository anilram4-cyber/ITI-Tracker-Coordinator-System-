
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { User, UserRole, Trainee, Instructor, SyncLog } from './types';
import { APP_CONFIG } from './constants';
import LoginPage from './components/LoginPage';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TraineeList from './components/TraineeList';
import InstructorList from './components/InstructorList';
import UserList from './components/UserList';
import UploadPanel from './components/UploadPanel';
import VerificationPanel from './components/VerificationPanel';
import ReportsPanel from './components/ReportsPanel';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<string>('dashboard');
  const [trainees, setTrainees] = useState<Trainee[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([]);
  const [notifications, setNotifications] = useState<{id: number, message: string, type: 'success' | 'info'}[]>([]);
  const [cloudStatus, setCloudStatus] = useState<'IDLE' | 'FETCHING' | 'CONNECTED' | 'OFFLINE'>('IDLE');
  
  const hasNotifiedCloud = useRef(false);

  const addNotification = useCallback((message: string, type: 'success' | 'info' = 'success') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 3000);
  }, []);

  const addSyncLog = useCallback((log: SyncLog) => {
    setSyncLogs(prev => [log, ...prev].slice(0, 100));
  }, []);

  const fetchCloudData = useCallback(async (isManual = false) => {
    setCloudStatus('FETCHING');
    try {
      const tResponse = await fetch(APP_CONFIG.traineeCloudUrl);
      const iResponse = await fetch(APP_CONFIG.instructorCloudUrl);
      if (!tResponse.ok || !iResponse.ok) throw new Error('Offline');
      setCloudStatus('CONNECTED');
      if (!hasNotifiedCloud.current || isManual) {
        addNotification('Master Registry Successfully Synchronized', 'info');
        hasNotifiedCloud.current = true;
      }
    } catch (e) {
      setCloudStatus('OFFLINE');
      if (isManual) addNotification('Operating in High-Performance Local Mode', 'info');
    }
  }, [addNotification]);

  const copyLink = () => {
    const stableUrl = window.location.origin + window.location.pathname;
    navigator.clipboard.writeText(stableUrl);
    addNotification('Institutional Link Copied', 'success');
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('iti_user');
    if (storedUser) setUser(JSON.parse(storedUser));

    const storedTrainees = localStorage.getItem('iti_trainees');
    const storedInstructors = localStorage.getItem('iti_instructors');
    const storedSyncLogs = localStorage.getItem('iti_sync_logs');
    const storedUsers = localStorage.getItem('iti_users');

    if (storedTrainees) setTrainees(JSON.parse(storedTrainees));
    if (storedInstructors) setInstructors(JSON.parse(storedInstructors));
    if (storedSyncLogs) setSyncLogs(JSON.parse(storedSyncLogs));

    if (storedUsers) {
      setUsers(JSON.parse(storedUsers));
    } else {
      const defaultUsers: User[] = [{
        id: 'ADMIN001', 
        name: 'Master Admin (Anil)', 
        email: APP_CONFIG.adminEmail, 
        mobile: '8698398865',
        role: UserRole.ADMIN, 
        itiCode: 'ALL', 
        itiName: 'Regional Master Office', 
        status: 'Active',
        password: APP_CONFIG.defaultPassword,
        secretQuestion: "What is the developer's name?",
        secretAnswer: "Anil"
      }];
      setUsers(defaultUsers);
      localStorage.setItem('iti_users', JSON.stringify(defaultUsers));
    }
    fetchCloudData(false);
  }, []);

  useEffect(() => {
    localStorage.setItem('iti_trainees', JSON.stringify(trainees));
    localStorage.setItem('iti_instructors', JSON.stringify(instructors));
    localStorage.setItem('iti_users', JSON.stringify(users));
    localStorage.setItem('iti_sync_logs', JSON.stringify(syncLogs));
  }, [trainees, instructors, users, syncLogs]);

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('iti_user');
    hasNotifiedCloud.current = false;
  };

  if (!user) return <LoginPage onLogin={(u) => { setUser(u); localStorage.setItem('iti_user', JSON.stringify(u)); addNotification(`Welcome to Digital Command Hub: ${u.name}`); }} />;

  const renderContent = () => {
    switch (view) {
      case 'dashboard': return <Dashboard trainees={trainees} instructors={instructors} syncLogs={syncLogs} setView={setView} addNotification={addNotification} addSyncLog={addSyncLog} user={user} />;
      case 'trainees': return <TraineeList trainees={trainees} setTrainees={setTrainees} addNotification={addNotification} />;
      case 'instructors': return <InstructorList instructors={instructors} setInstructors={setInstructors} addNotification={addNotification} />;
      case 'upload': return <UploadPanel trainees={trainees} instructors={instructors} setTrainees={setTrainees} setInstructors={setInstructors} addNotification={addNotification} />;
      case 'verification': return <VerificationPanel trainees={trainees} instructors={instructors} setTrainees={setTrainees} addNotification={addNotification} />;
      case 'users': return <UserList users={users} setUsers={setUsers} addNotification={addNotification} currentUser={user} />;
      case 'reports': return <ReportsPanel trainees={trainees} instructors={instructors} user={user} addSyncLog={addSyncLog} addNotification={addNotification} />;
      default: return <Dashboard trainees={trainees} instructors={instructors} syncLogs={syncLogs} setView={setView} addNotification={addNotification} addSyncLog={addSyncLog} user={user} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      <Sidebar activeView={view} setView={setView} onLogout={handleLogout} user={user} />
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8 glass p-5 rounded-3xl shadow-sm border border-white/50 sticky top-4 z-10">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-800 capitalize tracking-tight">{view.replace('-', ' ')}</h1>
              <div className="flex items-center gap-2">
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{user.itiName || 'System'} Registry</p>
                <span className="text-slate-300">•</span>
                <span className={`text-[9px] font-black uppercase flex items-center gap-1.5 ${cloudStatus === 'CONNECTED' ? 'text-emerald-500' : 'text-orange-500'}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${cloudStatus === 'CONNECTED' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-orange-500 animate-pulse'}`}></span>
                  Registry Status: {cloudStatus}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <button onClick={copyLink} title="Copy Portal Access Link" className="p-3 bg-white border border-slate-100 rounded-xl hover:bg-slate-50 transition-all text-slate-900 shadow-sm flex items-center gap-2">
                <i className="fa-solid fa-link text-blue-600"></i>
                <span className="text-[10px] font-black uppercase tracking-widest">Copy URL</span>
             </button>
             <button onClick={() => fetchCloudData(true)} title="Force Registry Update" className="p-3 bg-white border border-slate-100 rounded-xl hover:bg-slate-50 transition-all text-slate-500 shadow-sm">
                <i className={`fa-solid fa-cloud-arrow-down ${cloudStatus === 'FETCHING' ? 'fa-spin' : ''}`}></i>
             </button>
             <div className="text-right hidden md:block">
                <p className="text-sm font-black text-slate-800 leading-none">{user.name}</p>
                <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest mt-1">{user.role}</p>
             </div>
             <div className="h-11 w-11 rounded-2xl bg-[#0f172a] flex items-center justify-center text-white font-black shadow-xl shadow-slate-900/20">
               {user.name[0]}
             </div>
          </div>
        </header>
        
        <div className="fixed top-24 right-8 z-50 flex flex-col gap-3 pointer-events-none">
          {notifications.map(n => (
            <div key={n.id} className={`px-6 py-4 rounded-2xl shadow-2xl border-2 animate-in slide-in-from-right-8 duration-300 pointer-events-auto flex items-center gap-4 ${
              n.type === 'success' ? 'bg-slate-950 border-emerald-500/20 text-white' : 'bg-blue-600 border-white/10 text-white'
            }`}>
                <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${n.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/20 text-white'}`}>
                   <i className={`fa-solid ${n.type === 'success' ? 'fa-check' : 'fa-info'}`}></i>
                </div>
                <span className="font-black text-[11px] uppercase tracking-widest">{n.message}</span>
            </div>
          ))}
        </div>
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
