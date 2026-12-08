import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { Department } from '../types';
import { apiDepartments } from '../services/api';
import { StudioLamp } from '../components/StudioLamp';
import { Eye, EyeOff } from 'lucide-react';

export const AuthStudioPage: React.FC = () => {
  const { login, register, isLoading } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const isRegister = location.pathname === '/register';

  // Lamp state: starts OFF when entering via top nav or direct URL; stays ON when flipping between Login & Register
  const [lampOn, setLampOn] = useState(false);

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register Form State
  const [departments, setDepartments] = useState<Department[]>([]);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regForm, setRegForm] = useState({
    studentId: '',
    fullName: '',
    email: '',
    password: '',
    departmentId: '',
  });

  useEffect(() => {
    apiDepartments.getAll().then(setDepartments).catch(() => {});
  }, []);

  // If user navigated via Navbar without keepLampOn state, reset lamp to OFF as requested
  useEffect(() => {
    const state = location.state as { keepLampOn?: boolean } | null;
    if (!state?.keepLampOn) {
      setLampOn(false);
    }
  }, [location.pathname, location.key]);

  const handleFlipTo = (target: 'login' | 'register') => {
    navigate(target === 'login' ? '/login' : '/register', {
      state: { keepLampOn: true },
    });
  };

  const handleLoginSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!loginEmail || !loginPassword) {
      toast.error('Please enter email and password');
      return;
    }
    try {
      const loggedUser = await login(loginEmail, loginPassword);
      if (loggedUser?.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/my-activity');
      }
    } catch {
      // handled in context
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register({
        studentId: regForm.studentId,
        fullName: regForm.fullName,
        email: regForm.email,
        password: regForm.password,
        departmentId: regForm.departmentId ? Number(regForm.departmentId) : undefined,
      });
      handleFlipTo('login');
    } catch {
      // handled
    }
  };

  const fillCredentials = (fillEmail: string, fillPass: string) => {
    setLoginEmail(fillEmail);
    setLoginPassword(fillPass);
    toast.info(`Filled credentials for ${fillEmail}`);
  };

  const cardSurfaceClasses =
    'w-full rounded-[10px] p-6 sm:p-7 space-y-4 bg-[#FFFFFF] dark:bg-[#131210] border border-[#D4CFC6] dark:border-white/10 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.12)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75),inset_1px_0_0_rgba(245,205,145,0.12)]';

  return (
    <div
      className={`relative min-h-[calc(100vh-3.5rem)] flex flex-col justify-center items-center px-4 py-10 overflow-hidden transition-colors duration-700 ${
        lampOn
          ? 'bg-[#E6E4DE] text-[#222222] dark:bg-[#0D0B09] dark:text-[#F4F4F5]'
          : 'bg-[#D6D3CB] text-[#222222] dark:bg-[#070709] dark:text-[#F4F4F5]'
      }`}
    >
      {/* Subtle Architectural Warm Room Wash when Lamp is ON */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
          lampOn ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="hidden dark:block absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_34%_42%,rgba(235,178,104,0.13)_0%,rgba(160,108,54,0.05)_42%,transparent_75%)]" />
        <div className="block dark:hidden absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_34%_42%,rgba(217,138,44,0.12)_0%,rgba(245,190,100,0.05)_45%,transparent_72%)]" />
      </div>

      {/* Interactive Stage Container */}
      <div className="relative z-10 w-full max-w-[850px] flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12">
        {/* LEFT COLUMN: Interactive Studio Lamp */}
        <div
          className={`relative flex flex-col items-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            lampOn ? 'md:translate-x-0' : 'md:translate-x-[220px]'
          }`}
        >
          <StudioLamp lampOn={lampOn} onToggle={() => setLampOn((p) => !p)} idPrefix="auth-studio" />
        </div>

        {/* RIGHT COLUMN: 3D Flippable Auth Card (Login Front <-> Register Back) */}
        <div
          aria-hidden={!lampOn}
          className={`flip-perspective w-full max-w-[420px] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            lampOn
              ? 'visible opacity-100 translate-y-0 scale-100 pointer-events-auto max-h-[920px]'
              : 'invisible opacity-0 translate-y-4 scale-[0.97] pointer-events-none max-h-0 md:max-h-[920px] overflow-hidden md:overflow-visible'
          }`}
        >
          <div className={`flip-card-inner items-center ${isRegister ? 'is-flipped' : ''}`}>
            {/* FRONT FACE: LOGIN FORM */}
            <div
              aria-hidden={isRegister}
              className={`flip-card-face flip-card-front ${cardSurfaceClasses} ${
                isRegister ? 'pointer-events-none select-none' : 'pointer-events-auto'
              }`}
            >
              {/* Editorial Header */}
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#7A6E5D] dark:text-[#C8A675] font-medium block">
                  {t('Studio Access')}
                </span>
                <h1 className="font-heading font-semibold text-2xl text-[#222222] dark:text-[#F4F4F5] tracking-tight leading-tight">
                  {t('Welcome back.')}
                </h1>
                <p className="font-brand italic text-lg text-[#666666] dark:text-[#A8A29E] leading-snug">
                  {t('Pull up a chair.')}
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-3.5 pt-1">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#555555] dark:text-[#9CA3AF] mb-1.5">
                    {t('Email')}
                  </label>
                  <input
                    type="email"
                    required
                    tabIndex={!lampOn || isRegister ? -1 : 0}
                    placeholder="student@test.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs text-[#222222] dark:text-[#F4F4F5] bg-[#FAF9F6] dark:bg-black/35 border border-[#D4D0C8] dark:border-white/12 rounded-[6px] focus:border-[#222222] dark:focus:border-[#E8BA7A] focus:ring-0 transition-colors"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#555555] dark:text-[#9CA3AF]">
                      {t('Password')}
                    </label>
                    <button
                      type="button"
                      tabIndex={!lampOn || isRegister ? -1 : 0}
                      onClick={() => toast.info('Password reset instructions sent to your email.')}
                      className="text-[11px] text-[#555555] dark:text-[#C8A675] hover:underline cursor-pointer"
                    >
                      {t('Forgot password?')}
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      tabIndex={!lampOn || isRegister ? -1 : 0}
                      placeholder={t('Enter your password')}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full pl-3 pr-9 py-2 text-xs text-[#222222] dark:text-[#F4F4F5] font-mono bg-[#FAF9F6] dark:bg-black/35 border border-[#D4D0C8] dark:border-white/12 rounded-[6px] focus:border-[#222222] dark:focus:border-[#E8BA7A] focus:ring-0 transition-colors"
                    />
                    <button
                      type="button"
                      tabIndex={!lampOn || isRegister ? -1 : 0}
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute right-2.5 text-[#777777] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-[#F4F4F5] cursor-pointer"
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                    >
                      {showLoginPassword ? (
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
                  tabIndex={!lampOn || isRegister ? -1 : 0}
                  className="w-full text-xs py-2.5 mt-1 rounded-[6px] font-semibold tracking-wide transition-all cursor-pointer disabled:opacity-60 bg-[#222222] hover:bg-black text-white dark:bg-[#E7BD7E] dark:hover:bg-[#F0CB92] dark:text-[#16120D] shadow-sm hover:-translate-y-0.5 active:translate-y-0"
                >
                  {isLoading ? t('Logging in...', 'Logging in...') : t('Login')}
                </button>
              </form>

              <p className="text-center text-xs text-[#666666] dark:text-[#9CA3AF]">
                {t("Don't have an account?")}{' '}
                <button
                  type="button"
                  tabIndex={!lampOn || isRegister ? -1 : 0}
                  onClick={() => handleFlipTo('register')}
                  className="text-[#222222] dark:text-[#E7BD7E] font-medium hover:underline cursor-pointer"
                >
                  {t('Sign up')}
                </button>
              </p>

              {/* Quick Test Accounts */}
              <div className="pt-3 border-t border-[#E5E2DB] dark:border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-[#777777] dark:text-[#9CA3AF] uppercase tracking-wider block">
                    {t('Quick Test Accounts')}
                  </span>
                  <span className="text-[10px] font-mono text-[#555555] dark:text-[#C8A675] font-medium">
                    One-Click
                  </span>
                </div>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    tabIndex={!lampOn || isRegister ? -1 : 0}
                    onClick={() => fillCredentials('admin@test.com', '12345678')}
                    className="w-full flex items-center justify-between p-2 rounded-[5px] bg-[#F6F5F0] dark:bg-white/[0.04] hover:bg-[#ECEAE3] dark:hover:bg-white/[0.08] border border-[#E2DFD7] dark:border-white/10 text-left cursor-pointer transition-colors group"
                  >
                    <span className="text-xs font-semibold text-[#222222] dark:text-[#F4F4F5]">
                      Admin
                    </span>
                    <span className="text-xs font-mono text-[#666666] dark:text-[#9CA3AF]">
                      admin@test.com
                    </span>
                    <span className="text-xs font-mono text-[#666666] dark:text-[#9CA3AF]">
                      12345678
                    </span>
                  </button>
                  <button
                    type="button"
                    tabIndex={!lampOn || isRegister ? -1 : 0}
                    onClick={() => fillCredentials('user@test.com', '12345678')}
                    className="w-full flex items-center justify-between p-2 rounded-[5px] bg-[#F6F5F0] dark:bg-white/[0.04] hover:bg-[#ECEAE3] dark:hover:bg-white/[0.08] border border-[#E2DFD7] dark:border-white/10 text-left cursor-pointer transition-colors group"
                  >
                    <span className="text-xs font-semibold text-[#222222] dark:text-[#F4F4F5]">
                      Student
                    </span>
                    <span className="text-xs font-mono text-[#666666] dark:text-[#9CA3AF]">
                      user@test.com
                    </span>
                    <span className="text-xs font-mono text-[#666666] dark:text-[#9CA3AF]">
                      12345678
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* BACK FACE: REGISTER FORM */}
            <div
              aria-hidden={!isRegister}
              className={`flip-card-face flip-card-back ${cardSurfaceClasses} ${
                !isRegister ? 'pointer-events-none select-none' : 'pointer-events-auto'
              }`}
            >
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

              <form onSubmit={handleRegisterSubmit} className="space-y-3 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#555555] dark:text-[#9CA3AF] mb-1.5">
                      {t('IIUC Student ID *')}
                    </label>
                    <input
                      type="text"
                      required
                      tabIndex={!lampOn || !isRegister ? -1 : 0}
                      placeholder="e.g. C221001"
                      value={regForm.studentId}
                      onChange={(e) => setRegForm({ ...regForm, studentId: e.target.value })}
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
                      tabIndex={!lampOn || !isRegister ? -1 : 0}
                      placeholder="e.g. Alice Rahman"
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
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
                    tabIndex={!lampOn || !isRegister ? -1 : 0}
                    placeholder="student@iiuc.ac.bd"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    className="w-full px-3 py-2 text-xs text-[#222222] dark:text-[#F4F4F5] font-mono bg-[#FAF9F6] dark:bg-black/35 border border-[#D4D0C8] dark:border-white/12 rounded-[6px] focus:border-[#222222] dark:focus:border-[#E8BA7A] focus:ring-0 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[#555555] dark:text-[#9CA3AF] mb-1.5">
                    {t('Academic Department')}
                  </label>
                  <select
                    tabIndex={!lampOn || !isRegister ? -1 : 0}
                    value={regForm.departmentId}
                    onChange={(e) => setRegForm({ ...regForm, departmentId: e.target.value })}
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
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      tabIndex={!lampOn || !isRegister ? -1 : 0}
                      placeholder="Min 6 characters"
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                      className="w-full pl-3 pr-9 py-2 text-xs text-[#222222] dark:text-[#F4F4F5] font-mono bg-[#FAF9F6] dark:bg-black/35 border border-[#D4D0C8] dark:border-white/12 rounded-[6px] focus:border-[#222222] dark:focus:border-[#E8BA7A] focus:ring-0 transition-colors"
                    />
                    <button
                      type="button"
                      tabIndex={!lampOn || !isRegister ? -1 : 0}
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-2.5 text-[#777777] dark:text-[#9CA3AF] hover:text-[#222222] dark:hover:text-[#F4F4F5] cursor-pointer"
                      aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                    >
                      {showRegPassword ? (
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
                  tabIndex={!lampOn || !isRegister ? -1 : 0}
                  className="w-full text-xs py-2.5 mt-1 rounded-[6px] font-semibold tracking-wide transition-all cursor-pointer disabled:opacity-60 bg-[#222222] hover:bg-black text-white dark:bg-[#E7BD7E] dark:hover:bg-[#F0CB92] dark:text-[#16120D] shadow-sm hover:-translate-y-0.5 active:translate-y-0"
                >
                  {isLoading ? t('Creating Account...', 'Creating Account...') : t('Create Account')}
                </button>
              </form>

              <p className="text-center text-xs text-[#666666] dark:text-[#9CA3AF] pt-2 border-t border-[#E5E2DB] dark:border-white/10">
                {t('Already registered?')}{' '}
                <button
                  type="button"
                  tabIndex={!lampOn || !isRegister ? -1 : 0}
                  onClick={() => handleFlipTo('login')}
                  className="text-[#222222] dark:text-[#E7BD7E] font-medium hover:underline cursor-pointer"
                >
                  {t('Login here')}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
