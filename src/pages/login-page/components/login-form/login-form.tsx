import type { ReactElement } from 'react';
import { useLoginForm } from './hooks/use-login-form';

function LoginForm(): ReactElement {
  const { emailRef, passwordRef, isSubmitting, loginError, handleSubmit } = useLoginForm();

  return (
    <form className="login__form form" onSubmit={handleSubmit}>
      <div className="login__input-wrapper form__input-wrapper">
        <label className="visually-hidden" htmlFor="login-email">E-mail</label>
        <input
          ref={emailRef}
          className="login__input form__input"
          id="login-email"
          type="email"
          name="email"
          placeholder="Email"
          autoComplete="username"
          disabled={isSubmitting}
          required
        />
      </div>
      <div className="login__input-wrapper form__input-wrapper">
        <label className="visually-hidden" htmlFor="login-password">Password</label>
        <input
          ref={passwordRef}
          className="login__input form__input"
          id="login-password"
          type="password"
          name="password"
          placeholder="Password"
          autoComplete="current-password"
          disabled={isSubmitting}
          required
        />
      </div>
      {loginError && <p role="alert">{loginError}</p>}
      <button className="login__submit form__submit button" type="submit" disabled={isSubmitting}>Sign in</button>
    </form>
  );
}

export default LoginForm;
