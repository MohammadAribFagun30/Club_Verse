import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Department } from '../types';
import { apiDepartments } from '../services/api';
import { StudioLamp } from '../components/StudioLamp';
import { Eye, EyeOff } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register, isLoading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [lampOn, setLampOn] = useState(true);
  const [form, setForm] = useState({
    studentId: '',
    fullName: '',
    email: '',
    password: '',
    departmentId: '',
  });

  useEffect(() => {
    apiDepartments.getAll().then(setDepartments);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register({
        studentId: form.studentId,
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        departmentId: form.departmentId ? Number(form.departmentId) : undefined,
      });
      navigate('/login');
    } catch {
      // handled
    }
  };

  return (
    <div
      className={`relative min-h-[calc(100vh-3.5rem)] flex flex-col justify-center items-center px-4 py-10 overflow-hidden transition-colors duration-700 ${
        lampOn
          ? 'bg-[#EAE7E0] text-[#222222] dark:bg-[#0D0B09] dark:text-[#F4F4F5]'
          : 'bg-[#DDDAD3] text-[#222222] dark:bg-[#070709] dark:text-[#F4F4F5]'
      }`}
    >
      {/* Subtle Architectural Warm Room Wash when Lamp is ON */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
          lampOn ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="hidden dark:block absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_34%_42%,rgba(235,178,104,0.13)_0%,rgba(160,108,54,0.05)_42%,transparent_75%)]" />
        <div className="block dark:hidden absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_34%_42%,rgba(255,244,224,0.75)_0%,transparent_72%)]" />
      </div>

      {/* Interactive Stage Container */}
      <div className="relative z-10 w-full max-w-[850px] flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12">
        {/* LEFT COLUMN: Interactive Studio Lamp */}
        <div
          className={`relative flex flex-col items-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            lampOn ? 'md:translate-x-0' : 'md:translate-x-[225px]'
          }`}
        >
          <StudioLamp lampOn={lampOn} onToggle={() => setLampOn((p) => !p)} idPrefix="register" />
        </div>

        {/* RIGHT COLUMN: Editorial Enrollment Card */}
        <div
          aria-hidden={!lampOn}
          className={`w-full max-w-[425px] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            lampOn
              ? 'visible opacity-100 translate-y-0 scale-100 pointer-events-auto max-h-[900px]'
              : 'invisible opacity-0 translate-y-4 scale-[0.97] pointer-events-none max-h-0 md:max-h-[900px] overflow-hidden md:overflow-visible'
          }`}
        >
          <div className="relative w-full rounded-[10px] p-6 sm:p-7 space-y-4 bg-[#FFFFFF]/95 dark:bg-[#131210]/95 backdrop-blur-xl border border-[#D4CFC6] dark:border-white/10 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.12)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75),inset_1px_0_0_rgba(245,205,145,0.12)]">
            {/* Editorial Header */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#7A6E5D] dark:text-[#C8A675] font-medium block">
                {t('Student Enrollment')}
              </span>
              <h1 className="font-heading font-semibold text-2xl text-[#222222] dark:text-[#F4F4F5] tracking-tight leading-tight">
                {t('Create profile.')}
              </h1>
              <p className="font-brand italic text-lg text-[#666666] dark:text-[#A8A29E] leading-snug">
                {t('Take your seat.')}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#555555] dark:text-[#9CA3AF] mb-1.5">
                    {t('IIUC Student ID *')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. C221001"
                    value={form.studentId}
                    onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                    className="w-full px-3 py-2 text-xs text-[#222222] dark:text-[#F4F4F5] font-mono bg-[#FAF9F6] dark:bg-black/35 border border-[#D4D0C8] dark:border-white/12 rounded-[6px] focus:border-[#222222] dark:focus:border-[#E8BA7A] focus:ring-0 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#555555] dark:text-[#9CA3AF] mb-1.5">
                    {t('Full Name *')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alice Rahman"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-3 py-2 text-xs text-[#222222] dark:text-[#F4F4F5] bg-[#FAF9F6] dark:bg-black/35 border border-[#D4D0C8] dark:border-white/12 rounded-[6px] focus:border-[#222222] dark:focus:border-[#E8BA7A] focus:ring-0 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#555555] dark:text-[#9CA3AF] mb-1.5">
                  {t('IIUC Institutional Email *')}
                </label>
                <input
                  type="email"
                  required
                  placeholder="student@iiuc.ac.bd"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-[#222222] dark:text-[#F4F4F5] font-mono bg-[#FAF9F6] dark:bg-black/35 border border-[#D4D0C8] dark:border-white/12 rounded-[6px] focus:border-[#222222] dark:focus:border-[#E8BA7A] focus:ring-0 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#555555] dark:text-[#9CA3AF] mb-1.5">
                  {t('Academic Department')}
                </label>
                <select
                  value={form.departmentId}
                  onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                  className="w-full px-3 py-2 text-xs text-[#222222] dark:text-[#F4F4F5] bg-[#FAF9F6] dark:bg-black/35 border border-[#D4D0C8] dark:border-white/12 rounded-[6px] focus:border-[#222222] dark:focus:border-[#E8BA7A] focus:ring-0 transition-colors"
                >
                  <option value="">{t('Select Department (Optional)')}</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.departmentName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#555555] dark:text-[#9CA3AF] mb-1.5">
                  {t('Password *')}
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full pl-3 pr-9 py-2 text-xs text-[#222222] dark:text-[#F4F4F5] font-mono bg-[#FAF9F6] dark:bg-black/35 border border-[#D4D0C8] dark:border-white/12 rounded-[6px] focus:border-[#222222] dark:focus:border-[#E8BA7A] focus:ring-0 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 text-[#777777] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-[#F4F4F5] cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-3.5 h-3.5" strokeWidth={1.5} />
                    ) : (
                      <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full text-xs py-2.5 mt-1 rounded-[6px] font-semibold tracking-wide transition-all cursor-pointer disabled:opacity-60 bg-[#222222] hover:bg-black text-white dark:bg-[#E7BD7E] dark:hover:bg-[#F0CB92] dark:text-[#16120D] shadow-sm hover:-translate-y-0.5 active:translate-y-0"
              >
                {isLoading ? t('Creating Account...', 'Creating Account...') : t('Create Account')}
              </button>
            </form>

            <p className="text-center text-xs text-[#666666] dark:text-[#9CA3AF] pt-2 border-t border-[#E5E2DB] dark:border-white/10">
              {t('Already registered?')}{' '}
              <Link
                to="/login"
                className="text-[#222222] dark:text-[#E7BD7E] font-medium hover:underline"
              >
                {t('Login here')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
