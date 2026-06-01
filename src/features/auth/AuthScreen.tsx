import { FormEvent, useState } from "react";
import { mediaCollage } from "../../shared/data/mockData";
import { useAuth } from "./model/AuthProvider";

export function AuthScreen() {
  const { isConfigured, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setStatus(null);
    setIsSubmitting(true);

    try {
      if (mode === "login") {
        await signIn(email, password);
      } else {
        const message = await signUp({ displayName, email, password });
        setStatus(message);
      }
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Не удалось выполнить действие.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <section className="auth-panel">
        <div className="brand-mark">K</div>
        <h1>Kinogram</h1>
        <p>Лента, чаты, музыка и кино в одном приватном пространстве для друзей.</p>
        {!isConfigured ? (
          <div className="setup-note">
            Supabase ещё не настроен. Создай `.env` по примеру `.env.example` и добавь URL проекта и publishable key.
          </div>
        ) : null}
        <div className="auth-tabs" role="tablist" aria-label="Авторизация">
          <button
            className={`auth-tab ${mode === "login" ? "active" : ""}`}
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
              setStatus(null);
            }}
          >
            Вход
          </button>
          <button
            className={`auth-tab ${mode === "register" ? "active" : ""}`}
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
              setStatus(null);
            }}
          >
            Регистрация
          </button>
        </div>
        {mode === "login" ? (
          <form className="auth-form active" onSubmit={submitAuth}>
            <label>
              Почта
              <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@mail.com" />
            </label>
            <label>
              Пароль
              <input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Минимум 6 символов" />
            </label>
            {error ? <p className="form-message error">{error}</p> : null}
            {status ? <p className="form-message success">{status}</p> : null}
            <button className="primary-action" type="submit" disabled={!isConfigured || isSubmitting}>
              {isSubmitting ? "Входим..." : "Войти"}
            </button>
          </form>
        ) : (
          <form className="auth-form active" onSubmit={submitAuth}>
            <label>
              Имя
              <input required autoComplete="name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Например, Маша" />
            </label>
            <label>
              Почта
              <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@mail.com" />
            </label>
            <label>
              Пароль
              <input required type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Минимум 6 символов" />
            </label>
            {error ? <p className="form-message error">{error}</p> : null}
            {status ? <p className="form-message success">{status}</p> : null}
            <button className="primary-action" type="submit" disabled={!isConfigured || isSubmitting}>
              {isSubmitting ? "Создаём..." : "Создать аккаунт"}
            </button>
          </form>
        )}
      </section>
      <aside className="auth-preview" aria-label="Превью Kinogram">
        <img src={mediaCollage} alt="Коллаж медиа-контента" />
      </aside>
    </div>
  );
}
