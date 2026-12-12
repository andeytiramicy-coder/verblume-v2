import React from 'react';

interface Props {
  isRegister: boolean;
  setIsRegister: (v: boolean) => void;
  loginInput: string;
  setLoginInput: (v: string) => void;
  emailInput: string;
  setEmailInput: (v: string) => void;
  passwordInput: string;
  setPasswordInput: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export const AuthModal: React.FC<Props> = ({
  isRegister,
  setIsRegister,
  loginInput,
  setLoginInput,
  emailInput,
  setEmailInput,
  passwordInput,
  setPasswordInput,
  onSubmit,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <form
        onSubmit={onSubmit}
        className="bg-[#16181d] border border-slate-700 rounded-2xl p-6 w-full max-w-sm space-y-4 shadow-2xl"
      >
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-100">
            {isRegister ? 'Регистрация в Verblume' : 'Вход в Verblume'}
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white text-lg">
            ✕
          </button>
        </div>

        <input
          required
          value={loginInput}
          onChange={(e) => setLoginInput(e.target.value)}
          placeholder={isRegister ? 'Придумайте никнейм' : 'Email или никнейм'}
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
        />

        {isRegister && (
          <input
            required
            type="email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="Ваш Email"
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
          />
        )}

        <input
          required
          type="password"
          value={passwordInput}
          onChange={(e) => setPasswordInput(e.target.value)}
          placeholder="Пароль"
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
        />

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 font-bold text-sm text-white transition"
        >
          {isRegister ? 'Создать аккаунт' : 'Войти'}
        </button>

        <div className="flex justify-between items-center text-xs text-slate-400 pt-1">
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="underline hover:text-amber-400"
          >
            {isRegister ? 'Уже есть аккаунт' : 'Нет аккаунта? Регистрация'}
          </button>
          <button type="button" onClick={onClose} className="hover:text-slate-200">
            Закрыть
          </button>
        </div>
      </form>
    </div>
  );
};
