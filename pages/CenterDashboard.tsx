
import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, AttendanceRecord, UserRole } from '../types';

interface CenterDashboardProps {
  user: UserProfile;
  onLogout: () => void;
}

const CenterDashboard: React.FC<CenterDashboardProps> = ({ onLogout }) => {
  const [activeVolunteers, setActiveVolunteers] = useState<AttendanceRecord[]>([]);
  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'online' | 'stats' | 'users' | 'map'>('online');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<AttendanceRecord | null>(null);

  const notificationAudio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    notificationAudio.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
    
    const syncData = () => {
      const active = JSON.parse(localStorage.getItem('active_volunteers') || '[]');
      const hist = JSON.parse(localStorage.getItem('attendance_history') || '[]');
      
      // Notify if new volunteer joins
      if (active.length > activeVolunteers.length) {
        notificationAudio.current?.play().catch(() => {});
      }

      setActiveVolunteers(active);
      setHistory(hist);
    };

    syncData();
    const interval = setInterval(syncData, 5000);
    return () => clearInterval(interval);
  }, [activeVolunteers.length]);

  const handleDeleteUser = (userId: string) => {
    if (!window.confirm('ยืนยันการลบข้อมูลอาสา?')) return;
    const volunteers = JSON.parse(localStorage.getItem('volunteers') || '[]');
    const filtered = volunteers.filter((v: any) => v.id !== userId);
    localStorage.setItem('volunteers', JSON.stringify(filtered));
    alert('ลบข้อมูลเรียบร้อย');
  };

  const exportToCSV = () => {
    const headers = ['ชื่อ-นามสกุล', 'นามเรียกขาน', 'รถ', 'เวลาเข้า', 'เวลาออก', 'ช่วยงานสมาคม'];
    const rows = history.map(h => [
      h.userName,
      h.callSign,
      h.vehicleType,
      new Date(h.checkInTime).toLocaleString(),
      h.checkOutTime ? new Date(h.checkOutTime).toLocaleString() : '-',
      h.isHelpingAssociation ? 'ใช่' : 'ไม่ใช่'
    ]);
    
    let csvContent = "\uFEFF"; // BOM for Thai text
    csvContent += headers.join(",") + "\n";
    rows.forEach(row => {
      csvContent += row.join(",") + "\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `volunteer_report_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 text-center border-b border-white/10">
          <i className="fa-solid fa-tower-broadcast text-3xl text-red-500 mb-2"></i>
          <h2 className="text-xl font-bold">ศูนย์สั่งการ 1669</h2>
          <p className="text-xs text-gray-400">COMMAND CENTER</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button onClick={() => setActiveTab('online')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'online' ? 'bg-red-600 text-white' : 'text-gray-400 hover:bg-white/5'}`}>
            <i className="fa-solid fa-users-viewfinder"></i> อาสาออนไลน์
            <span className="ml-auto bg-black/20 px-2 py-1 rounded text-xs">{activeVolunteers.length}</span>
          </button>
          <button onClick={() => setActiveTab('map')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'map' ? 'bg-red-600 text-white' : 'text-gray-400 hover:bg-white/5'}`}>
            <i className="fa-solid fa-map-location-dot"></i> ดูพิกัดเรียลไทม์
          </button>
          <button onClick={() => setActiveTab('stats')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'stats' ? 'bg-red-600 text-white' : 'text-gray-400 hover:bg-white/5'}`}>
            <i className="fa-solid fa-chart-pie"></i> สถิติและการออกรายงาน
          </button>
          <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'users' ? 'bg-red-600 text-white' : 'text-gray-400 hover:bg-white/5'}`}>
            <i className="fa-solid fa-id-card"></i> ทะเบียนอาสา
          </button>
        </nav>

        <div className="p-4 border-t border-white/10">
          <button onClick={onLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-950/30 rounded-xl transition">
            <i className="fa-solid fa-right-from-bracket"></i> ออกจากห้องศูนย์
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden flex flex-col">
        <header className="bg-white border-b border-gray-200 p-4 flex justify-between items-center shadow-sm">
          <h3 className="font-bold text-xl text-gray-800">
            {activeTab === 'online' && 'อาสาสมัครที่กำลังออนไลน์'}
            {activeTab === 'map' && 'แผนที่ปฏิบัติการเรียลไทม์'}
            {activeTab === 'stats' && 'รายงานและสถิติ'}
            {activeTab === 'users' && 'ระบบทะเบียนอาสา'}
          </h3>
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="ค้นหานามเรียกขาน..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-4 py-2 bg-gray-100 rounded-lg outline-none focus:ring-2 focus:ring-red-500 text-sm hidden md:block"
            />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          
          {activeTab === 'online' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeVolunteers
                .filter(v => v.callSign.includes(searchTerm))
                .map(v => (
                <div key={v.userId} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:border-red-200 transition-all group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center text-red-600 font-bold">
                      {v.callSign.substring(0, 2)}
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] font-bold uppercase text-green-500 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span> ONLINE
                      </span>
                      <span className="text-xs text-gray-400">{new Date(v.checkInTime).toLocaleTimeString()}</span>
                    </div>
                  </div>
                  <h4 className="font-bold text-lg text-gray-800">{v.callSign}</h4>
                  <p className="text-sm text-gray-500 mb-3">{v.userName}</p>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-1 rounded uppercase">{v.vehicleType}</span>
                    {v.isHelpingAssociation && <span className="bg-orange-50 text-orange-700 text-[10px] font-bold px-2 py-1 rounded uppercase">ช่วยงานสมาคม</span>}
                  </div>

                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setSelectedUser(v)} className="flex-1 bg-red-600 text-white py-2 rounded-lg text-xs font-bold shadow-md shadow-red-100">ดูรายละเอียด</button>
                    <button className="px-3 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"><i className="fa-solid fa-comment"></i></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'map' && (
             <div className="bg-white h-full rounded-2xl border border-gray-200 p-8 flex flex-col items-center justify-center text-center">
                <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-4xl mb-6">
                   <i className="fa-solid fa-map-marked-alt"></i>
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">มุมมองพิกัดแบบแนวรวม</h2>
                <p className="text-gray-500 max-w-md mb-8">แสดงตำแหน่งอาสาทั้งหมดแบบเรียลไทม์ (จำลองพิกัดบนแผนที่)</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                   {activeVolunteers.map(v => (
                     <div key={v.userId} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <p className="font-bold text-gray-700">{v.callSign}</p>
                        <p className="text-[10px] text-gray-400">LAT: {v.location?.lat.toFixed(4)}</p>
                        <p className="text-[10px] text-gray-400">LNG: {v.location?.lng.toFixed(4)}</p>
                     </div>
                   ))}
                </div>
             </div>
          )}

          {activeTab === 'stats' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                 <div>
                    <h3 className="text-lg font-bold">สรุปยอดอาสาสมัครปฏิบัติหน้าที่</h3>
                    <p className="text-sm text-gray-500">ข้อมูลรายวัน / รายเดือน / รายปี</p>
                 </div>
                 <button onClick={exportToCSV} className="bg-green-600 text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-green-700 transition">
                    <i className="fa-solid fa-file-excel"></i> ส่งออกรายงาน (CSV)
                 </button>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-500 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="px-6 py-4">อาสาสมัคร</th>
                      <th className="px-6 py-4">รถปฏิบัติการ</th>
                      <th className="px-6 py-4">เวลาเข้า</th>
                      <th className="px-6 py-4">เวลาออก</th>
                      <th className="px-6 py-4">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {history.map((h, i) => (
                      <tr key={i} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4">
                          <div className="font-bold">{h.callSign}</div>
                          <div className="text-xs text-gray-400">{h.userName}</div>
                        </td>
                        <td className="px-6 py-4">{h.vehicleType}</td>
                        <td className="px-6 py-4">{new Date(h.checkInTime).toLocaleString()}</td>
                        <td className="px-6 py-4">{h.checkOutTime ? new Date(h.checkOutTime).toLocaleString() : 'ยังไม่ระบุ'}</td>
                        <td className="px-6 py-4">
                           <span className="bg-gray-100 text-gray-500 px-2 py-1 rounded text-[10px] font-bold uppercase">COMPLETED</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
               <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-500 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="px-6 py-4">อาสาสมัคร</th>
                      <th className="px-6 py-4">สังกัดจุด</th>
                      <th className="px-6 py-4">เบอร์โทรศัพท์</th>
                      <th className="px-6 py-4 text-center">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(JSON.parse(localStorage.getItem('volunteers') || '[]')).map((u: any) => (
                      <tr key={u.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4">
                           <div className="font-bold text-gray-800">{u.callSign}</div>
                           <div className="text-xs text-gray-400">{u.firstName} {u.lastName}</div>
                        </td>
                        <td className="px-6 py-4">{u.stationName}</td>
                        <td className="px-6 py-4">
                           <div className="text-xs">ส่วนตัว: {u.phone}</div>
                           <div className="text-xs text-red-500 font-medium">ฉุกเฉิน: {u.emergencyPhone}</div>
                        </td>
                        <td className="px-6 py-4 text-center space-x-2">
                           <button className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><i className="fa-solid fa-edit"></i></button>
                           <button onClick={() => handleDeleteUser(u.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><i className="fa-solid fa-trash"></i></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
               </table>
            </div>
          )}

        </div>
      </main>

      {/* User Detail Sidebar/Modal (Simulated) */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-end">
           <div className="w-full max-w-md h-full bg-white shadow-2xl animate-in slide-in-from-right duration-300 overflow-y-auto">
              <div className="bg-red-600 p-8 text-white text-center relative">
                 <button onClick={() => setSelectedUser(null)} className="absolute top-4 left-4 text-white hover:scale-110 transition"><i className="fa-solid fa-xmark text-2xl"></i></button>
                 <div className="w-24 h-24 bg-white/20 rounded-full mx-auto flex items-center justify-center text-4xl mb-4">
                    <i className="fa-solid fa-user-shield"></i>
                 </div>
                 <h2 className="text-2xl font-bold">{selectedUser.callSign}</h2>
                 <p className="text-red-100">{selectedUser.userName}</p>
              </div>
              
              <div className="p-6 space-y-6">
                 <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 border-b pb-1">รายละเอียดการเข้าจุด</h4>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="bg-gray-50 p-4 rounded-xl">
                          <span className="block text-xs text-gray-400 uppercase">พาหนะ</span>
                          <span className="font-bold text-gray-800">{selectedUser.vehicleType}</span>
                       </div>
                       <div className="bg-gray-50 p-4 rounded-xl">
                          <span className="block text-xs text-gray-400 uppercase">เริ่มปฏิบัติงาน</span>
                          <span className="font-bold text-gray-800">{new Date(selectedUser.checkInTime).toLocaleTimeString()}</span>
                       </div>
                    </div>
                 </div>

                 <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 border-b pb-1">การสื่อสาร</h4>
                    <div className="space-y-2">
                       <button className="w-full flex items-center gap-3 bg-green-500 text-white p-4 rounded-xl font-bold hover:bg-green-600 transition">
                          <i className="fa-solid fa-phone"></i> โทรสายตรงอาสา
                       </button>
                       <button className="w-full flex items-center gap-3 bg-blue-500 text-white p-4 rounded-xl font-bold hover:bg-blue-600 transition">
                          <i className="fa-solid fa-comment-dots"></i> ส่งข้อความทางวิทยุ
                       </button>
                    </div>
                 </div>

                 <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                    <h4 className="text-red-800 font-bold mb-1 flex items-center gap-2">
                       <i className="fa-solid fa-triangle-exclamation"></i> ข้อมูลฉุกเฉิน
                    </h4>
                    <p className="text-sm text-red-600">ในกรณีอาสาขาดการติดต่อ โปรดติดต่อเบอร์แจ้งเหตุที่อาสาระบุไว้</p>
                    <button className="mt-2 text-red-700 font-bold underline">ดูทะเบียนราษฎร์จำลอง</button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default CenterDashboard;
