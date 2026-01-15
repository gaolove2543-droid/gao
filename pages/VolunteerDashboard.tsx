
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { UserProfile, VehicleType, AttendanceRecord } from '../types';

interface VolunteerDashboardProps {
  user: UserProfile;
  onLogout: () => void;
}

const VolunteerDashboard: React.FC<VolunteerDashboardProps> = ({ user, onLogout }) => {
  const [attendance, setAttendance] = useState<AttendanceRecord | null>(null);
  const [vehicleType, setVehicleType] = useState<VehicleType>(VehicleType.AMBULANCE);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profile, setProfile] = useState(user);
  const [isHelping, setIsHelping] = useState(false);
  
  const notificationAudio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    notificationAudio.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
  }, []);

  const playNotification = () => {
    notificationAudio.current?.play().catch(e => console.log('Audio blocked', e));
  };

  const handleCheckIn = () => {
    if (!navigator.geolocation) {
      alert('เบราว์เซอร์ของคุณไม่รองรับ GPS');
      return;
    }

    navigator.geolocation.getCurrentPosition((pos) => {
      const newAttendance: AttendanceRecord = {
        userId: profile.id,
        userName: `${profile.firstName} ${profile.lastName}`,
        callSign: profile.callSign,
        checkInTime: Date.now(),
        vehicleType: vehicleType,
        isOnline: true,
        isHelpingAssociation: isHelping,
        location: {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          lastUpdated: Date.now()
        }
      };
      setAttendance(newAttendance);
      
      // Update central state
      const allActive = JSON.parse(localStorage.getItem('active_volunteers') || '[]');
      allActive.push(newAttendance);
      localStorage.setItem('active_volunteers', JSON.stringify(allActive));
      
      playNotification();
    }, (err) => {
      alert('ไม่สามารถดึงข้อมูลพิกัดได้: ' + err.message);
    });
  };

  const handleCheckOut = () => {
    if (!attendance) return;
    
    const allActive = JSON.parse(localStorage.getItem('active_volunteers') || '[]');
    const filtered = allActive.filter((a: AttendanceRecord) => a.userId !== user.id);
    localStorage.setItem('active_volunteers', JSON.stringify(filtered));
    
    // Save to history
    const history = JSON.parse(localStorage.getItem('attendance_history') || '[]');
    history.push({ ...attendance, checkOutTime: Date.now(), isOnline: false });
    localStorage.setItem('attendance_history', JSON.stringify(history));

    setAttendance(null);
    playNotification();
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const volunteers = JSON.parse(localStorage.getItem('volunteers') || '[]');
    const updatedVolunteers = volunteers.map((v: UserProfile) => v.id === profile.id ? profile : v);
    localStorage.setItem('volunteers', JSON.stringify(updatedVolunteers));
    localStorage.setItem('logged_user', JSON.stringify(profile));
    setIsEditingProfile(false);
    alert('บันทึกข้อมูลสำเร็จ');
  };

  // GPS Accuracy Update Simulation
  useEffect(() => {
    if (!attendance) return;
    const interval = setInterval(() => {
      navigator.geolocation.getCurrentPosition((pos) => {
        setAttendance(prev => {
          if (!prev) return null;
          const updated = {
            ...prev,
            location: {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              lastUpdated: Date.now()
            }
          };
          // Sync with central
          const allActive = JSON.parse(localStorage.getItem('active_volunteers') || '[]');
          const idx = allActive.findIndex((a: AttendanceRecord) => a.userId === user.id);
          if (idx !== -1) {
            allActive[idx] = updated;
            localStorage.setItem('active_volunteers', JSON.stringify(allActive));
          }
          return updated;
        });
      });
    }, 10000); // Sync every 10s
    return () => clearInterval(interval);
  }, [attendance, user.id]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-lg mx-auto border-x border-gray-200">
      {/* Header */}
      <header className="bg-red-600 text-white p-4 sticky top-0 z-10 flex justify-between items-center shadow-md">
        <div>
          <h1 className="font-bold text-lg leading-tight">{profile.callSign}</h1>
          <p className="text-xs text-red-100">{profile.firstName} {profile.lastName} • {profile.stationName}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setIsEditingProfile(true)} className="w-10 h-10 flex items-center justify-center bg-white/20 rounded-full hover:bg-white/30">
            <i className="fa-solid fa-user-pen"></i>
          </button>
          <button onClick={onLogout} className="w-10 h-10 flex items-center justify-center bg-white/20 rounded-full hover:bg-red-800">
            <i className="fa-solid fa-power-off"></i>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 space-y-6">
        
        {/* Status Card */}
        <div className={`p-6 rounded-2xl shadow-sm border transition-all ${attendance ? 'bg-green-50 border-green-200' : 'bg-white border-gray-100'}`}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">สถานะปฏิบัติการ</h3>
              <p className={`text-2xl font-bold ${attendance ? 'text-green-600' : 'text-gray-400'}`}>
                {attendance ? 'กำลังออนไลน์' : 'ออฟไลน์'}
              </p>
            </div>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${attendance ? 'bg-green-100 text-green-600 animate-pulse' : 'bg-gray-100 text-gray-400'}`}>
              <i className={`fa-solid ${attendance ? 'fa-satellite-dish' : 'fa-moon'}`}></i>
            </div>
          </div>

          {!attendance ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">เลือกประเภทรถปฏิบัติการ</label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.values(VehicleType).map(type => (
                    <button 
                      key={type}
                      onClick={() => setVehicleType(type)}
                      className={`py-2 px-3 rounded-xl text-sm font-medium border transition ${vehicleType === type ? 'bg-red-600 border-red-600 text-white' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-xl border border-blue-100 cursor-pointer" onClick={() => setIsHelping(!isHelping)}>
                <input type="checkbox" checked={isHelping} readOnly className="w-5 h-5 rounded text-blue-600" />
                <span className="text-sm font-medium text-blue-800">ช่วยงานสมาคม (งานสนับสนุน)</span>
              </div>

              <button 
                onClick={handleCheckIn}
                className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-red-200 active:scale-95 transition"
              >
                เข้าจุด (CHECK-IN)
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-3 rounded-xl border border-green-100">
                  <span className="text-xs text-gray-400 block uppercase">รถปฏิบัติการ</span>
                  <span className="font-bold text-gray-700">{attendance.vehicleType}</span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-green-100">
                  <span className="text-xs text-gray-400 block uppercase">เวลาที่เข้าจุด</span>
                  <span className="font-bold text-gray-700">{new Date(attendance.checkInTime).toLocaleTimeString()}</span>
                </div>
              </div>
              
              <div className="bg-white p-3 rounded-xl border border-green-100 flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 block uppercase">พิกัดปัจจุบัน</span>
                  <span className="text-sm font-mono text-gray-700">
                    {attendance.location?.lat.toFixed(6)}, {attendance.location?.lng.toFixed(6)}
                  </span>
                </div>
                <i className="fa-solid fa-location-crosshairs text-green-500"></i>
              </div>

              <button 
                onClick={handleCheckOut}
                className="w-full bg-gray-800 text-white py-4 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition"
              >
                ออกจุด (CHECK-OUT)
              </button>
            </div>
          )}
        </div>

        {/* Association Help Quick Button */}
        {!attendance && (
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-2xl flex items-center justify-between">
            <div>
              <h4 className="font-bold text-orange-800">ช่วยงานสมาคม</h4>
              <p className="text-xs text-orange-600">ลงชื่อช่วยงานทั่วไปโดยไม่เอารถเข้าจุด</p>
            </div>
            <button 
               onClick={() => {
                 setIsHelping(true);
                 handleCheckIn();
               }}
               className="bg-orange-500 text-white px-4 py-2 rounded-xl font-bold shadow-md"
            >
              ลงชื่อช่วยงาน
            </button>
          </div>
        )}
      </main>

      {/* Profile Modal */}
      {isEditingProfile && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="bg-red-600 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold">แก้ไขข้อมูลส่วนตัว</h3>
              <button onClick={() => setIsEditingProfile(false)}><i className="fa-solid fa-xmark"></i></button>
            </div>
            <form onSubmit={handleUpdateProfile} className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase">นามเรียกขาน</label>
                <input value={profile.callSign} onChange={e => setProfile({...profile, callSign: e.target.value})} className="w-full border-b py-2 outline-none focus:border-red-500" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase">ชื่อจุด</label>
                <input value={profile.stationName} onChange={e => setProfile({...profile, stationName: e.target.value})} className="w-full border-b py-2 outline-none focus:border-red-500" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase">เบอร์โทร</label>
                <input value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} className="w-full border-b py-2 outline-none focus:border-red-500" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase">เบอร์ฉุกเฉิน</label>
                <input value={profile.emergencyPhone} onChange={e => setProfile({...profile, emergencyPhone: e.target.value})} className="w-full border-b py-2 outline-none focus:border-red-500" />
              </div>
              <button type="submit" className="w-full bg-red-600 text-white py-3 rounded-xl font-bold">บันทึกข้อมูล</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VolunteerDashboard;
