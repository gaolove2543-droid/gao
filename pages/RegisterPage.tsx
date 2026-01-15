
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserRole } from '../types';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    callSign: '',
    stationName: '',
    phone: '',
    emergencyPhone: '',
    password: '',
    confirmPassword: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert('รหัสผ่านไม่ตรงกัน');
      return;
    }

    const volunteers = JSON.parse(localStorage.getItem('volunteers') || '[]');
    const newUser = {
      ...formData,
      id: Date.now().toString(),
      role: UserRole.VOLUNTEER
    };

    volunteers.push(newUser);
    localStorage.setItem('volunteers', JSON.stringify(volunteers));
    alert('สมัครสมาชิกสำเร็จ!');
    navigate('/login');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-red-600 p-6 text-center">
          <h2 className="text-2xl font-bold text-white">สมัครสมาชิกอาสา</h2>
          <p className="text-red-100 text-sm">กรอกข้อมูลให้ครบถ้วนเพื่อการประสานงานที่มีประสิทธิภาพ</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase">ชื่อ</label>
              <input name="firstName" required onChange={handleChange} className="w-full border-b-2 border-gray-200 py-2 focus:border-red-500 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase">นามสกุล</label>
              <input name="lastName" required onChange={handleChange} className="w-full border-b-2 border-gray-200 py-2 focus:border-red-500 outline-none" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase">นามเรียกขาน</label>
            <input name="callSign" required onChange={handleChange} placeholder="เช่น กุศล 001" className="w-full border-b-2 border-gray-200 py-2 focus:border-red-500 outline-none" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase">ชื่อจุด/ฐาน</label>
            <input name="stationName" required onChange={handleChange} placeholder="เช่น จุดหลักเมือง" className="w-full border-b-2 border-gray-200 py-2 focus:border-red-500 outline-none" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase">เบอร์โทรศัพท์ส่วนตัว</label>
            <input name="phone" type="tel" required onChange={handleChange} className="w-full border-b-2 border-gray-200 py-2 focus:border-red-500 outline-none" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase">เบอร์ติดต่อฉุกเฉิน</label>
            <input name="emergencyPhone" type="tel" required onChange={handleChange} className="w-full border-b-2 border-gray-200 py-2 focus:border-red-500 outline-none" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase">รหัสผ่าน</label>
            <input name="password" type="password" required onChange={handleChange} className="w-full border-b-2 border-gray-200 py-2 focus:border-red-500 outline-none" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase">ยืนยันรหัสผ่าน</label>
            <input name="confirmPassword" type="password" required onChange={handleChange} className="w-full border-b-2 border-gray-200 py-2 focus:border-red-500 outline-none" />
          </div>

          <button type="submit" className="w-full bg-red-600 text-white py-3 rounded-xl font-bold shadow-lg hover:bg-red-700 transition mt-6">
            ยืนยันการสมัคร
          </button>

          <p className="text-center text-sm text-gray-500">
            มีบัญชีอยู่แล้ว? <Link to="/login" className="text-red-600 font-bold">เข้าสู่ระบบ</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
