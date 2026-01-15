
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserProfile, UserRole } from '../types';

interface LoginPageProps {
  onLogin: (user: UserProfile) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isCenterMode, setIsCenterMode] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate auth logic
    if (isCenterMode) {
      if (password === '1669') {
        onLogin({
          id: 'center-1',
          firstName: 'เจ้าหน้าที่',
          lastName: 'ศูนย์วิทยุ',
          callSign: 'ศูนย์ 1669',
          stationName: 'กองอำนวยการกลาง',
          phone: '1669',
          emergencyPhone: '1669',
          role: UserRole.CENTER
        });
      } else {
        alert('รหัสผ่านศูนย์ไม่ถูกต้อง');
      }
      return;
    }

    // Volunteer Auth
    const volunteers = JSON.parse(localStorage.getItem('volunteers') || '[]');
    const found = volunteers.find((v: UserProfile) => v.phone === phone && v.password === password);
    
    if (found) {
      onLogin(found);
    } else {
      alert('เบอร์โทรศัพท์หรือรหัสผ่านไม่ถูกต้อง');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <i className="fa-solid fa-truck-medical text-5xl text-red-600 mb-4"></i>
          <h2 className="text-2xl font-bold text-gray-800">ระบบอาสาสมัครกู้ชีพ</h2>
          <p className="text-gray-500">เข้าสู่ระบบเพื่อปฏิบัติหน้าที่</p>
        </div>

        <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
          <button 
            onClick={() => setIsCenterMode(false)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${!isCenterMode ? 'bg-white shadow text-red-600' : 'text-gray-500'}`}
          >
            อาสาสมัคร
          </button>
          <button 
            onClick={() => setIsCenterMode(true)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${isCenterMode ? 'bg-white shadow text-red-600' : 'text-gray-500'}`}
          >
            ศูนย์วิทยุ
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isCenterMode && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">เบอร์โทรศัพท์</label>
              <input 
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 outline-none"
                placeholder="08XXXXXXXX"
                required
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {isCenterMode ? 'รหัสเข้าห้องศูนย์' : 'รหัสผ่าน'}
            </label>
            <input 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-red-500 outline-none"
              placeholder={isCenterMode ? "ตัวอย่าง: 1669" : "••••••••"}
              required
            />
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center text-gray-600">
              <input type="checkbox" className="mr-2 rounded text-red-600" /> จดจำรหัสผ่าน
            </label>
            <button type="button" onClick={() => alert('โปรดติดต่อศูนย์ควบคุมเพื่อรีเซ็ตรหัสผ่าน')} className="text-red-600 hover:underline">ลืมรหัสผ่าน?</button>
          </div>

          <button type="submit" className="w-full bg-red-600 text-white py-3 rounded-xl font-bold text-lg shadow-lg hover:bg-red-700 transition">
            เข้าสู่ระบบ
          </button>
        </form>

        {!isCenterMode && (
          <p className="text-center mt-6 text-gray-600">
            ยังไม่มีบัญชี? <Link to="/register" className="text-red-600 font-bold hover:underline">สมัครสมาชิก</Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
