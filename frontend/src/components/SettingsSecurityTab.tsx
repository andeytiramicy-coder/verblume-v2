import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ShieldCheck, KeyRound, Globe, Plus, Trash2, Check } from 'lucide-react';

interface SecurityCfg {
  twoFaEnabled: boolean;
  twoFaPin: string;
  ipBindEnabled: boolean;
  trustedIps: string[];
}

export const SettingsSecurityTab: React.FC<{ username: string }> = ({ username }) => {
  const storageKey = 'vb_security_' + (username || 'Admin');
  const [cfg, setCfg] = useState<SecurityCfg>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || 'null') || {
        twoFaEnabled: false,
        twoFaPin: '',
        ipBindEnabled: false,
        trustedIps: [],
      };
    } catch {
      return { twoFaEnabled: false, twoFaPin: '', ipBindEnabled: false, trustedIps: [] };
    }
  });
  const [currentIp, setCurrentIp] = useState('Определение IP...');
  const [ipInput, setIpInput] = useState('');
  const [toast, setToast] = useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  useEffect(() => {
    axios.get('https://ipify.org', { timeout: 4000 })
      .then((res) => setCurrentIp(res.data?.ip || '127.0.0.1'))
      .catch(() => setCurrentIp('127.0.0.1 (локальная сеть)'));
  }, []);

  const saveCfg = (next: SecurityCfg) => {
    setCfg(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  };

  const handleSave2FA = () => {
    if (cfg.twoFaEnabled && !/^\d{4,6}$/.test(cfg.twoFaPin.trim())) {
      notify('Введите 4–6 цифр для PIN-кода 2FA');
      return;
    }
    saveCfg({ ...cfg, twoFaPin: cfg.twoFaPin.trim() });
    notify('Настройки двухфакторной защиты сохранены!');
  };

  const addIp = (ipToAdd: string) => {
    const clean = ipToAdd.split(' ')[0].trim();
    if (!clean || cfg.trustedIps.includes(clean)) return;
    saveCfg({ ...cfg, trustedIps: [...cfg.trustedIps, clean] });
    setIpInput('');
    notify(`IP ${clean} добавлен в белый список`);
  };

  const removeIp = (ip: string) => {
    saveCfg({ ...cfg, trustedIps: cfg.trustedIps.filter((x) => x !== ip) });
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}>
          <Check className="w-4 h-4" /> {toast}
        </div>
      )}

      <div className="rounded-2xl border p-5 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-sm">
            <KeyRound className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span>Двухфакторная аутентификация (2FA PIN)</span>
          </div>
          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={cfg.twoFaEnabled}
              onChange={(e) => saveCfg({ ...cfg, twoFaEnabled: e.target.checked })}
              className="w-4 h-4 accent-amber-500"
            />
            <span>{cfg.twoFaEnabled ? 'Включена' : 'Отключена'}</span>
          </label>
        </div>
        <p className="text-xs opacity-70">При входе в аккаунт с нового устройства или после сброса сессии потребуется подтвердить 4–6-значный защитный PIN-код.</p>
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="password"
            maxLength={6}
            value={cfg.twoFaPin}
            onChange={(e) => setCfg({ ...cfg, twoFaPin: e.target.value.replace(/\D/g, '') })}
            placeholder="Задайте 4–6 цифр PIN"
            className="border rounded-xl px-3.5 py-2 text-xs font-mono tracking-widest w-48"
            style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
          />
          <button type="button" onClick={handleSave2FA} className="px-4 py-2 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
            Сохранить 2FA
          </button>
        </div>
      </div>

      <div className="rounded-2xl border p-5 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Globe className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span>Привязка аккаунта к IP-адресу</span>
          </div>
          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={cfg.ipBindEnabled}
              onChange={(e) => saveCfg({ ...cfg, ipBindEnabled: e.target.checked })}
              className="w-4 h-4 accent-amber-500"
            />
            <span>{cfg.ipBindEnabled ? 'Активна' : 'Отключена'}</span>
          </label>
        </div>

        <div className="p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Ваш текущий IP: <strong className="font-mono">{currentIp}</strong></span>
          </div>
          <button type="button" onClick={() => addIp(currentIp)} className="px-3 py-1.5 rounded-lg text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
            Привязать текущий IP
          </button>
        </div>

        <div className="flex gap-2">
          <input
            value={ipInput}
            onChange={(e) => setIpInput(e.target.value)}
            placeholder="Добавить доверенный IP (например, 192.168.1.1)"
            className="flex-1 border rounded-xl px-3 py-2 text-xs font-mono"
            style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
          />
          <button type="button" onClick={() => addIp(ipInput)} className="px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
            <Plus className="w-3.5 h-3.5" /> Добавить
          </button>
        </div>

        {cfg.trustedIps.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {cfg.trustedIps.map((ip) => (
              <span key={ip} className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-mono" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--accent)' }}>
                {ip}
                <button type="button" onClick={() => removeIp(ip)} className="text-rose-500 hover:opacity-80">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
