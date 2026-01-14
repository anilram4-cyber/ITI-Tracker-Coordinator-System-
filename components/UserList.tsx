
import React, { useState } from 'react';
import { User, UserRole, Trainee, Instructor } from '../types';
import { MAHARASHTRA_DISTRICTS, ITI_RECORDS } from '../data/maharashtraData';
import { APP_CONFIG } from '../constants';
import * as XLSX from 'xlsx';

interface UserListProps {
  users: User[];
  currentUser: User;
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  addNotification: (message: string, type?: 'success' | 'info') => void;
}

const UserList: React.FC<UserListProps> = ({ users, currentUser, setUsers, addNotification }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDist, setSelectedDist] = useState('');
  const [showSecrets, setShowSecrets] = useState(false);
  const [newUser, setNewUser] = useState<Partial<User>>({
    name: '', email: '', mobile: '', role: UserRole.COORDINATOR, itiName: '', itiCode: '', status: 'Active', 
    password: APP_CONFIG.defaultPassword, secretQuestion: '', secretAnswer: ''
  });

  const isAdmin = currentUser.role === UserRole.ADMIN;
  const availableITIs = ITI_RECORDS[selectedDist] || [];

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (users.find(u => u.email.toLowerCase() === newUser.email?.toLowerCase())) {
      alert("Error: A user with this email already exists.");
      return;
    }
    const id = `user-${Date.now()}`;
    setUsers(prev => [...prev, { ...newUser, id, status: 'Active' } as User]);
    setIsModalOpen(false);
    setNewUser({ name: '', email: '', mobile: '', role: UserRole.COORDINATOR, itiName: '', itiCode: '', status: 'Active', password: APP_CONFIG.defaultPassword, secretQuestion: '', secretAnswer: '' });
    addNotification('New Staff Authorized Successfully', 'success');
  };

  const handleResetPassword = (user: User) => {
    if (!isAdmin) {
      addNotification('Unauthorized: Only Admin can reset passwords', 'info');
      return;
    }
    const newPass = prompt(`Enter new password for ${user.name}:`, user.password || APP_CONFIG.defaultPassword);
    if (newPass) {
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, password: newPass } : u));
      addNotification(`Password for ${user.email} updated.`);
    }
  };

  const exportGlobalSystemBackup = () => {
    const trainees: Trainee[] = JSON.parse(localStorage.getItem('iti_trainees') || '[]');
    const instructors: Instructor[] = JSON.parse(localStorage.getItem('iti_instructors') || '[]');
    
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(users), "SYSTEM_USERS");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(trainees), "ALL_TRAINEES");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(instructors), "ALL_INSTRUCTORS");
    XLSX.writeFile(workbook, `GLOBAL_MASTER_BACKUP_${Date.now()}.xlsx`);
    addNotification('Complete System Backup Generated.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Global Staff Management</h3>
            <p className="text-xs text-slate-500">Master Audit Panel for Institutional Accounts</p>
          </div>
          <div className="flex gap-3">
            {isAdmin && (
              <button 
                onClick={() => setShowSecrets(!showSecrets)}
                className={`px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${showSecrets ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600'}`}
              >
                <i className={`fa-solid ${showSecrets ? 'fa-eye-slash' : 'fa-eye'}`}></i> {showSecrets ? 'Hide Passwords' : 'Reveal Credentials'}
              </button>
            )}
            <button 
              onClick={exportGlobalSystemBackup}
              className="px-6 py-2 bg-blue-100 text-blue-700 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-blue-200"
            >
              <i className="fa-solid fa-cloud-arrow-down"></i> Global Backup
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-black"
            >
              <i className="fa-solid fa-plus mr-2"></i>Authorize Staff
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Full Name / ID</th>
                <th className="px-6 py-4">Access Level</th>
                <th className="px-6 py-4">Institutional Mapping</th>
                {showSecrets && isAdmin && <th className="px-6 py-4 text-emerald-600">Password</th>}
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/50 transition-all">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-800">{u.name}</p>
                    <p className="text-xs text-slate-400 font-mono">{u.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase ${u.role === UserRole.ADMIN ? 'bg-slate-900 text-white' : 'bg-blue-50 text-blue-700'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-medium text-slate-600">{u.itiName}</p>
                    <p className="text-[10px] text-slate-400 font-mono uppercase">Code: {u.itiCode}</p>
                  </td>
                  {showSecrets && isAdmin && (
                    <td className="px-6 py-4">
                       <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-lg font-mono font-bold text-xs border border-emerald-100">
                         {u.password || APP_CONFIG.defaultPassword}
                       </span>
                    </td>
                  )}
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleResetPassword(u)} className={`p-2 rounded-lg transition-colors ${isAdmin ? 'text-orange-600 hover:bg-orange-50' : 'text-slate-200 cursor-not-allowed'}`}>
                      <i className="fa-solid fa-key"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
              <h3 className="text-xl font-bold">New Staff Authorization</h3>
              <button onClick={() => setIsModalOpen(false)}><i className="fa-solid fa-xmark text-xl"></i></button>
            </div>
            <form onSubmit={handleAddUser} className="p-10 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <input required placeholder="Full Name" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none" />
                <input required type="email" placeholder="Login Email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <select required value={selectedDist} onChange={e => setSelectedDist(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none text-sm">
                  <option value="">Select District</option>
                  {MAHARASHTRA_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <select required value={newUser.itiCode} onChange={e => {
                  const iti = availableITIs.find(i => i.code === e.target.value);
                  setNewUser({...newUser, itiCode: e.target.value, itiName: iti?.name || ''});
                }} className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none text-sm" disabled={!selectedDist}>
                  <option value="">Select ITI</option>
                  {availableITIs.map(i => <option key={i.code} value={i.code}>{i.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-6">
                 <select required value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value as UserRole})} className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none text-sm">
                   <option value={UserRole.COORDINATOR}>Coordinator</option>
                   <option value={UserRole.PRINCIPAL}>Principal</option>
                 </select>
                 <input placeholder="Password (Default: admin123)" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none" />
              </div>
              <button type="submit" className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-xl hover:bg-black transition-all">Authorize Access</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;
