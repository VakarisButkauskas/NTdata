import { useState } from 'react';
import { useAuth } from '../context/useAuth';

const EMPTY_FORM = { username: '', password: '' };

function AuthPage() {
  const { login, register } = useAuth();
  const [loginForm, setLoginForm] = useState(EMPTY_FORM);
  const [registerForm, setRegisterForm] = useState(EMPTY_FORM);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const submit = async (action, form) => {
    setIsBusy(true);
    setMessage('');

    try {
      await action(form.username, form.password);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsBusy(false);
    }
  };

  const closeRegister = () => {
    setIsRegisterOpen(false);
    setMessage('');
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <h1>NTData</h1>
        <p>NT analizės įrankis</p>
      </div>

      <form
        className="auth-card"
        onSubmit={(event) => {
          event.preventDefault();
          submit(login, loginForm);
        }}
      >
        <h2>Prisijungimas</h2>
        {message && !isRegisterOpen && <p className="auth-message">{message}</p>}
        <div className="form-group">
          <label>Prisijungimo vardas</label>
          <input
            type="text"
            autoComplete="username"
            value={loginForm.username}
            onChange={(event) => setLoginForm({ ...loginForm, username: event.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Slaptažodis</label>
          <input
            type="password"
            autoComplete="current-password"
            value={loginForm.password}
            onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })}
          />
        </div>
        <button type="submit" className="primary-button" disabled={isBusy}>
          Prisijungti
        </button>
        <button
          type="button"
          className="secondary-button"
          onClick={() => {
            setMessage('');
            setIsRegisterOpen(true);
          }}
        >
          Registruotis
        </button>
      </form>

      {isRegisterOpen && (
        <div className="modal-backdrop" onClick={closeRegister}>
          <section
            className="modal auth-modal"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <h2>Registracija</h2>
              <button type="button" className="secondary-button" onClick={closeRegister}>
                Uždaryti
              </button>
            </div>
            {message && <p className="auth-message">{message}</p>}
            <form
              className="auth-register-form"
              onSubmit={(event) => {
                event.preventDefault();
                submit(register, registerForm);
              }}
            >
              <div className="form-group">
                <label>Prisijungimo vardas</label>
                <input
                  type="text"
                  autoComplete="username"
                  value={registerForm.username}
                  onChange={(event) => setRegisterForm({ ...registerForm, username: event.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Slaptažodis</label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={registerForm.password}
                  onChange={(event) => setRegisterForm({ ...registerForm, password: event.target.value })}
                />
              </div>
              <button type="submit" className="primary-button" disabled={isBusy}>
                Sukurti paskyrą
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default AuthPage;
