
import React, { useState, useMemo } from 'react';
import { Instructor, Trade } from '../types';
import { ITI_TRADES, MAHARASHTRA_DISTRICTS, ITI_RECORDS, MasterRegistry } from '../data/maharashtraData';

interface InstructorListProps {
  instructors: Instructor[];
  setInstructors?: React.Dispatch<React.SetStateAction<Instructor[]>>;
  addNotification?: (message: string, type?: 'success' | 'info') => void;
}

const InstructorList: React.FC<InstructorListProps> = ({ instructors, setInstructors, addNotification }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [tradeNameFilter, setTradeNameFilter] = useState('');
  const [tradeCodeFilter, setTradeCodeFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [tradeMatches, setTradeMatches] = useState<Trade[]>([]);
  
  const [form, setForm] = useState<Partial<Instructor>>({
    employeeName: '', employeeId: '', itiName: '', itiCode: '', tradeName: '', tradeCode: '', 
    contactNumber: '', emailId: '', joiningDate: new Date().toISOString().split('T')[0], relievingDate: '', status: 'ACTIVE'
  });

  const availableITIs = useMemo(() => ITI_RECORDS[selectedDistrict] || [], [selectedDistrict]);
  const currentITI = useMemo(() => availableITIs.find(i => i.code === form.itiCode), [availableITIs, form.itiCode]);
  
  const availableTrades = useMemo(() => {
    if (!currentITI) return ITI_TRADES; 
    return ITI_TRADES.filter(t => currentITI.trades.includes(t.code));
  }, [currentITI]);

  const handleITISelection = (code: string) => {
    const iti = availableITIs.find(i => i.code === code);
    if (iti) {
      setForm(prev => ({ ...prev, itiCode: iti.code, itiName: iti.name, tradeCode: '', tradeName: '' }));
      setTradeMatches([]);
    }
  };

  const handleTradeNameChange = (val: string) => {
    setForm(prev => ({ ...prev, tradeName: val }));
    
    if (val.length < 2) {
      setTradeMatches([]);
      setForm(prev => ({ ...prev, tradeCode: '' }));
      return;
    }

    const cleanInput = MasterRegistry.normalize(val);
    const matches = availableTrades.filter(t => 
      MasterRegistry.normalize(t.name).includes(cleanInput) ||
      t.code.includes(val) ||
      t.aliases?.some(a => a.includes(val))
    );

    setTradeMatches(matches);

    if (matches.length === 1) {
      setForm(prev => ({ ...prev, tradeCode: matches[0].code }));
    } else {
      setForm(prev => ({ ...prev, tradeCode: '' }));
    }
  };

  const selectTrade = (trade: Trade) => {
    setForm(prev => ({
      ...prev,
      tradeName: trade.name,
      tradeCode: trade.code
    }));
    setTradeMatches([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!setInstructors) return;

    const finalStatus = form.relievingDate ? 'INACTIVE' : 'ACTIVE';
    const finalFormData = { ...form, status: finalStatus };

    if (editingId) {
      setInstructors(prev => prev.map(i => i.id === editingId ? { ...i, ...finalFormData } as Instructor : i));
      addNotification?.('Staff Record Updated', 'success');
    } else {
      const id = `inst-${Date.now()}`;
      setInstructors(prev => [{ ...finalFormData as Instructor, id, srNo: String(instructors.length + 1) }, ...prev]);
      addNotification?.('Instructor Authorized', 'success');
    }
    
    setIsModalOpen(false);
    setEditingId(null);
  };

  const startEdit = (inst: Instructor) => {
    const dist = Object.keys(ITI_RECORDS).find(key => 
      ITI_RECORDS[key].some(iti => iti.code === inst.itiCode)
    ) || '';
    
    setSelectedDistrict(dist);
    setEditingId(inst.id);
    setForm({ ...inst });
    setIsModalOpen(true);
  };

  const filtered = instructors.filter(i => {
    const term = searchTerm.toLowerCase();
    const tradeNameTerm = tradeNameFilter.toLowerCase();
    
    const matchesSearch = 
      i.employeeName.toLowerCase().includes(term) ||
      i.employeeId.toLowerCase().includes(term);
    
    const matchesTradeName = tradeNameFilter === '' || i.tradeName.toLowerCase().includes(tradeNameTerm);
    const matchesTradeCode = tradeCodeFilter === '' || i.tradeCode.includes(tradeCodeFilter);
    
    return matchesSearch && matchesTradeName && matchesTradeCode;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col gap-6">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
             <div>
                <h3 className="text-lg font-black text-slate-800">Faculty Registry</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Manage Institutional Instructors</p>
             </div>
             <button 
               onClick={() => { setEditingId(null); setSelectedDistrict(''); setForm({ employeeName: '', employeeId: '', itiName: '', itiCode: '', tradeName: '', tradeCode: '', contactNumber: '', emailId: '', status: 'ACTIVE', joiningDate: new Date().toISOString().split('T')[0], relievingDate: '' }); setIsModalOpen(true); }}
               className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-900/10 shrink-0"
             >
               <i className="fa-solid fa-user-plus"></i> Add Instructor
             </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* General Search */}
            <div className="relative">
              <i className="fa-solid fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input 
                type="text" 
                placeholder="Search Name or ID..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none text-sm focus:border-blue-500 transition-all shadow-inner font-medium"
              />
            </div>

            {/* Trade Name Filter */}
            <div className="relative">
              <i className="fa-solid fa-gears absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input 
                type="text" 
                placeholder="Filter by Trade Name..." 
                value={tradeNameFilter}
                onChange={(e) => setTradeNameFilter(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none text-sm focus:border-blue-500 transition-all shadow-inner font-medium"
              />
            </div>

            {/* Trade Code Filter */}
            <div className="relative">
              <i className="fa-solid fa-barcode absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input 
                type="text" 
                placeholder="Filter by Trade Code..." 
                value={tradeCodeFilter}
                onChange={(e) => setTradeCodeFilter(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none text-sm focus:border-blue-500 transition-all shadow-inner font-medium font-mono"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Faculty Name / ID</th>
                <th className="px-6 py-4">Contact Detail</th>
                <th className="px-6 py-4">Assigned Trade</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((i) => (
                <tr key={i.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-800">{i.employeeName}</p>
                    <p className="text-[10px] text-slate-400 font-mono uppercase">{i.employeeId}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs font-bold text-slate-700">{i.contactNumber}</p>
                    <p className="text-[10px] text-slate-400">{i.emailId}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <span className="px-2 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-[9px] font-black border border-indigo-100 w-fit">
                        {i.tradeName}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400 ml-1">CODE: {i.tradeCode}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-lg text-[9px] font-black border uppercase ${i.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                      {i.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEdit(i)} className="h-8 w-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all">
                        <i className="fa-solid fa-pen-to-square text-xs"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-24 text-center">
                    <div className="opacity-20 flex flex-col items-center">
                       <i className="fa-solid fa-folder-open text-6xl mb-4"></i>
                       <p className="text-xs font-black uppercase tracking-widest">No matching faculty found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl">
                   <i className={`fa-solid ${editingId ? 'fa-user-pen' : 'fa-user-plus'} text-xl`}></i>
                </div>
                <div>
                   <h3 className="text-xl font-bold">{editingId ? 'Edit Faculty' : 'Add New Faculty'}</h3>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Master Cloud Records</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white hover:rotate-90 transition-all">
                <i className="fa-solid fa-xmark text-2xl"></i>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-10 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Full Name</label>
                  <input required value={form.employeeName} onChange={e => setForm({...form, employeeName: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold shadow-inner outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Employee ID</label>
                  <input required value={form.employeeId} onChange={e => setForm({...form, employeeId: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-mono font-bold shadow-inner outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 border-t border-slate-100 pt-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Work District</label>
                  <select required value={selectedDistrict} onChange={e => {
                    setSelectedDistrict(e.target.value);
                    setForm(prev => ({ ...prev, itiCode: '', itiName: '', tradeCode: '', tradeName: '' }));
                  }} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option value="">-- Choose District --</option>
                    {MAHARASHTRA_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Assigned Institute</label>
                  <select required value={form.itiCode} onChange={e => handleITISelection(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500/20" disabled={!selectedDistrict}>
                    <option value="">-- Choose ITI --</option>
                    {availableITIs.map(iti => <option key={iti.code} value={iti.code}>{iti.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4 relative">
                <div className="space-y-1.5 relative">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Specialist Trade Name</label>
                  <input 
                    required
                    value={form.tradeName}
                    onChange={e => handleTradeNameChange(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500 shadow-inner"
                    placeholder="Search Trade (e.g. Fitter)"
                    disabled={!form.itiCode}
                  />
                  {tradeMatches.length > 1 && (
                    <div className="absolute z-50 left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-2xl shadow-2xl max-h-48 overflow-y-auto animate-in slide-in-from-top-2">
                       <p className="px-4 py-2 bg-slate-50 text-[9px] font-black text-orange-600 uppercase tracking-widest border-b">Ambiguous Match: Please Select</p>
                       {tradeMatches.map(t => (
                         <div key={t.code} onClick={() => selectTrade(t)} className="px-4 py-3 hover:bg-blue-50 cursor-pointer flex justify-between items-center transition-colors">
                            <span className="text-xs font-bold text-slate-700">{t.name}</span>
                            <span className="text-[10px] font-mono font-bold text-blue-600">Code: {t.code}</span>
                         </div>
                       ))}
                    </div>
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Trade Code (Auto-Fetched)</label>
                  <div className={`w-full px-4 py-3 border rounded-2xl text-sm font-mono font-bold flex items-center gap-2 shadow-inner transition-colors ${form.tradeCode ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 border-slate-200 text-slate-400'}`}>
                    {form.tradeCode ? <i className="fa-solid fa-check-circle text-emerald-500"></i> : <i className="fa-solid fa-fingerprint"></i>}
                    {form.tradeCode || 'Select Trade to Fetch'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">WhatsApp Number</label>
                  <input required value={form.contactNumber} onChange={e => setForm({...form, contactNumber: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold shadow-inner outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Email</label>
                  <input required type="email" value={form.emailId} onChange={e => setForm({...form, emailId: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium shadow-inner outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Joining Date</label>
                  <input required type="date" value={form.joiningDate} onChange={e => setForm({...form, joiningDate: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none shadow-inner" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Relieving Date (Optional)</label>
                  <input type="date" value={form.relievingDate || ''} onChange={e => setForm({...form, relievingDate: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none shadow-inner" />
                  <p className="text-[9px] text-slate-400 font-bold uppercase mt-1 flex items-center gap-1 italic">
                    <i className="fa-solid fa-info-circle"></i> Remark: Only use if resigned, left job, or deceased. Upcoming dates are OK.
                  </p>
                  {form.relievingDate && (
                    <p className="text-[9px] text-red-600 font-black uppercase mt-1 flex items-center gap-1 animate-pulse">
                      <i className="fa-solid fa-user-slash"></i> FLAG: MARKING RECORD AS INACTIVE
                    </p>
                  )}
                </div>
              </div>

              <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-[28px] font-black text-sm uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3 hover:bg-black transition-all active:scale-95">
                <i className="fa-solid fa-save"></i> {editingId ? 'Update Faculty Record' : 'Authorize Faculty Access'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstructorList;
