import React, { useState } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  FileCheck2,
  FolderOpen,
  Lock,
  ShieldCheck,
  User,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { PROJECT_INFO } from '../data/seedData';
import type { ActionResult } from '../store/useSimRmStore';

interface LoginPageProps {
  onLogin: (username: string, password: string) => ActionResult;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Silakan isi username dan password terlebih dahulu.');
      setShakeKey((k) => k + 1);
      return;
    }
    const res = onLogin(username, password);
    if (!res.ok) {
      setError(res.message);
      setShakeKey((k) => k + 1);
    } else {
      setError('');
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#092047] p-4 sm:p-6">
      {/* Decorative maritime geometric background inspired by PDF Page 1 Cover */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-40 -bottom-44 h-[620px] w-[620px] rounded-full bg-[#133A79]/65" />
        <div className="absolute -right-20 -bottom-24 h-[430px] w-[430px] rounded-full bg-[#0C2C60]/90 ring-1 ring-white/10" />
        <div className="absolute right-[7%] bottom-[11%] h-20 w-20 rounded-full bg-[#F2C200] shadow-xl shadow-[#F2C200]/20 sm:h-24 sm:w-24" />
        <div className="absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-[#174891]/35" />
        <div className="absolute top-12 left-10 hidden h-2 w-2 rounded-full bg-[#F2C200]/70 sm:block" />
        <div className="absolute top-28 left-24 hidden h-1.5 w-1.5 rounded-full bg-sky-300/50 sm:block" />
      </div>

      {/* Main Split Login Card (faithful to PDF Pages 1 & 4) */}
      <div
        key={shakeKey}
        className="relative z-10 grid w-full max-w-[920px] overflow-hidden rounded-3xl bg-white shadow-[0_28px_80px_rgba(3,12,30,0.55)] ring-1 ring-white/15 md:grid-cols-12 animate-fade-up"
      >
        {/* Left Navy Hero Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#0B2A5B] p-8 text-white sm:p-10 md:col-span-5">
          <div className="pointer-events-none absolute -right-16 -bottom-16 h-56 w-56 rounded-full border-[26px] border-white/[0.04]" />
          <div className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-[#1D6FD6]/15" />

          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#F2C200] ring-1 ring-white/15">
              <Sparkles className="h-3.5 w-3.5" />
              {PROJECT_INFO.program}
            </span>

            <h1 className="mt-8 text-3xl leading-[1.15] font-extrabold tracking-tight text-white sm:text-[32px]">
              Sistem Informasi Rekam Medis
            </h1>
            <div className="mt-4 h-1 w-14 rounded-full bg-[#F2C200]" />
            <p className="mt-5 text-sm leading-relaxed text-sky-100/85">
              Peminjaman dan pengembalian berkas rekam medis, tercatat rapi dari rak sampai kembali
              ke rak.
            </p>

            {/* Compact capability highlights */}
            <div className="mt-8 space-y-2.5 text-xs text-sky-100/85">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/10 text-[#F2C200]">
                  <FolderOpen className="h-3.5 w-3.5" />
                </span>
                <span>Manajemen master data berkas &amp; unit peminjam</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/10 text-[#F2C200]">
                  <FileCheck2 className="h-3.5 w-3.5" />
                </span>
                <span>Deteksi otomatis keterlambatan &gt; 3 hari</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/10 text-[#F2C200]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </span>
                <span>Riwayat lengkap &amp; ekspor laporan PDF resmi</span>
              </div>
            </div>
          </div>

          <div className="relative mt-10 pt-5 border-t border-white/10">
            <p className="text-sm font-extrabold text-[#F2C200]">{PROJECT_INFO.institution}</p>
            <p className="mt-0.5 text-[11px] text-sky-200/75">
              Database: <span className="font-mono text-sky-100">{PROJECT_INFO.databaseName}</span>{' '}
              · Proyek {PROJECT_INFO.course}
            </p>
          </div>
        </div>

        {/* Right White Login Form Panel */}
        <div className="relative flex flex-col justify-center bg-white md:col-span-7">
          {/* Exact Crimson Top Accent Bar matching PDF screenshot */}
          <div className="h-1.5 w-full bg-[#B81D24]" />

          <div className="flex flex-1 flex-col justify-center px-7 py-8 sm:px-12 sm:py-10">
            <div className="flex flex-col items-center text-center">
              <BrandLogo size={96} badge={false} />
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0B2A5B]">
                {PROJECT_INFO.appName}
              </h2>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                Sistem Peminjaman &amp; Pengembalian
                <br />
                Berkas Rekam Medis
              </p>
              <p className="mt-2 text-xs font-extrabold text-[#0B2A5B]">
                {PROJECT_INFO.institution}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B81D24] animate-fade-in"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="login-username"
                  className="mb-1.5 block text-xs font-bold text-[#0B2A5B]"
                >
                  Username
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-username"
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Masukkan username petugas"
                    autoComplete="username"
                    autoFocus
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/50 py-2.5 pr-4 pl-10 text-sm text-[#0F213B] outline-none transition placeholder:text-slate-400 focus:border-[#0B2A5B] focus:bg-white focus:ring-4 focus:ring-[#0B2A5B]/10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-bold text-[#0B2A5B]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Masukkan password akun"
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/50 py-2.5 pr-11 pl-10 text-sm text-[#0F213B] outline-none transition placeholder:text-slate-400 focus:border-[#0B2A5B] focus:bg-white focus:ring-4 focus:ring-[#0B2A5B]/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 w-full cursor-pointer rounded-xl bg-[#B81D24] py-3 text-sm font-extrabold tracking-wider text-white shadow-md shadow-[#B81D24]/25 transition hover:bg-[#99161C] active:scale-[0.99]"
              >
                LOGIN
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Academic Attribution below card */}
      <p className="relative z-10 mt-6 text-center text-xs text-sky-100/70">
        Disusun oleh <strong className="text-white">{PROJECT_INFO.authorName}</strong> (
        {PROJECT_INFO.authorNim}) · Dosen Pengampu: {PROJECT_INFO.lecturer}
      </p>
    </div>
  );
};
