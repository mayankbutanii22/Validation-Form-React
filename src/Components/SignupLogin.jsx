import React, { useState, useEffect } from 'react';
import styles from './SignupLogin.module.css';
import InputField from './InputField';
import PasswordStrengthBar from './PasswordStrengthBar';
import { useDispatch, useSelector } from 'react-redux';
import { signupUser, loginUser, selectAuth, resetAuthStatus } from '../Redux/authSlice';

const initialSignup = { name: '', email: '', phone: '', password: '' };
const initialLogin = { email: '', password: '' };

export default function SignupLogin() {
  const dispatch = useDispatch();
  const auth = useSelector(selectAuth);

  const [mode, setMode] = useState('signup'); // 'signup' or 'login'

  // local form states
  
  const [signup, setSignup] = useState(() => {
    const s = sessionStorage.getItem('signupForm');
    return s ? JSON.parse(s) : initialSignup;
  });
  const [login, setLogin] = useState(() => {
    const s = sessionStorage.getItem('loginForm');
    return s ? JSON.parse(s) : initialLogin;
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [passwordScore, setPasswordScore] = useState(0);

  useEffect(() => { sessionStorage.setItem('signupForm', JSON.stringify(signup)); }, [signup]);
  useEffect(() => { sessionStorage.setItem('loginForm', JSON.stringify(login)); }, [login]);

useEffect(() => {
  if (auth.status === 'success') {
    alert(`${mode === 'signup' ? 'Signup' : 'Login'} successful!`);
    setTimeout(() => {
      setSignup(initialSignup);
      setLogin(initialLogin);
      setPasswordScore(0);
      dispatch(resetAuthStatus());
    }, 0);
  } else if (auth.status === 'failed') {
    alert(auth.error);
    setTimeout(() => {
      dispatch(resetAuthStatus());
    }, 0);
  }
}, [auth.status, auth.error, mode, dispatch]);



  // Regex validators
  const emailRegex = /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/;
  const phoneRegex = /^\+?[0-9]{7,15}$/; // simple international
  const passwordChecks = (pwd) => {
    const checks = {
      length: pwd.length >= 8,
      upper: /[A-Z]/.test(pwd),
      lower: /[a-z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      special: /[^A-Za-z0-9]/.test(pwd)
    };
    const score = Object.values(checks).reduce((s, v) => s + (v ? 1 : 0), 0);
    return { checks, score };
  };

  // inline validation

  const validateSignup = (fieldVals = signup) => {
    const temp = { ...errors };
    if ('name' in fieldVals)
      temp.name = fieldVals.name ? '' : 'Name is required.';
    if ('email' in fieldVals)
      temp.email = emailRegex.test(fieldVals.email) ? '' : 'Enter a valid email.';
    if ('phone' in fieldVals)
      temp.phone = phoneRegex.test(fieldVals.phone) ? '' : 'Enter a valid phone number (digits only).';
    if ('password' in fieldVals) {
      const { checks } = passwordChecks(fieldVals.password || '');
      temp.password = checks.length && checks.upper && checks.lower && checks.number ? '' : 'Password must be strong (8+ chars, upper, lower, number).';
    }
    setErrors(temp);
    return Object.values(temp).every(x => x === '');
  };

  const validateLogin = (fieldVals = login) => {
    const temp = { ...errors };
    if ('email' in fieldVals)
      temp.email = emailRegex.test(fieldVals.email) ? '' : 'Enter a valid email.';
    if ('password' in fieldVals)
      temp.password = fieldVals.password ? '' : 'Password is required.';
    setErrors(temp);
    return Object.values(temp).every(x => x === '');
  };

  const handleSignupChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...signup, [name]: value };
    setSignup(updated);
    validateSignup({ [name]: value });
    if (name === 'password') {
      const { score } = passwordChecks(value);
      setPasswordScore(score);
    }
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...login, [name]: value };
    setLogin(updated);
    validateLogin({ [name]: value });
  };

  const handleSignup = (e) => {
    e.preventDefault();
    if (validateSignup()) {
      dispatch(signupUser(signup));
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (validateLogin()) {
      dispatch(loginUser(login));
    }
  };

  const toggleMode = () => {
    setErrors({});
    setMode((m) => (m === 'signup' ? 'login' : 'signup'));
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h2>{mode === 'signup' ? 'Create account' : 'Welcome back'}</h2>
        <p className={styles.sub}>{mode === 'signup' ? 'Join us — secure, fast, delightful.' : 'Login to continue'}</p>
      </div>

      <div className={styles.toggleRow}>
        <button onClick={() => setMode('signup')} className={`${styles.tab} ${mode==='signup'?styles.active:''}`}>Sign up</button>
        <button onClick={() => setMode('login')} className={`${styles.tab} ${mode==='login'?styles.active:''}`}>Log in</button>
      </div>

      {mode === 'signup' ? (
        <form className={styles.form} onSubmit={handleSignup} noValidate>
          <InputField label="Full name" name="name" value={signup.name} onChange={handleSignupChange} placeholder="Your full name" error={errors.name} />
          <InputField label="Email" name="email" value={signup.email} onChange={handleSignupChange} placeholder="you@example.com" error={errors.email} />
          <InputField label="Phone" name="phone" value={signup.phone} onChange={handleSignupChange} placeholder="+911234567890" error={errors.phone} />

          <div className={styles.pwContainer}>
            <InputField label="Password" name="password" type={showPassword? 'text':'password'} value={signup.password} onChange={handleSignupChange} placeholder="Create a strong password" error={errors.password} />
            <div className={styles.showHideRow}>
              <button type="button" className={styles.showBtn} onClick={() => setShowPassword(p => !p)}>{showPassword? 'Hide' : 'Show'}</button>
            </div>
            <PasswordStrengthBar score={passwordScore} checks={passwordChecks(signup.password || '').checks} />
          </div>

          <button className={styles.primary} type="submit">Create account</button>

          <div className={styles.altRow}>
            <small>Already have an account?</small>
            <button type="button" className={styles.linkBtn} onClick={toggleMode}>Log in</button>
          </div>
        </form>
      ) : (
        <form className={styles.form} onSubmit={handleLogin} noValidate>
          <InputField label="Email" name="email" value={login.email} onChange={handleLoginChange} placeholder="you@example.com" error={errors.email} />

          <div className={styles.pwContainer}>
            <InputField label="Password" name="password" type={showPassword? 'text':'password'} value={login.password} onChange={handleLoginChange} placeholder="Your password" error={errors.password} />
            <div className={styles.showHideRow}>
              <button type="button" className={styles.showBtn} onClick={() => setShowPassword(p => !p)}>{showPassword? 'Hide' : 'Show'}</button>
            </div>
          </div>

          <button className={styles.primary} type="submit">Log in</button>

          <div className={styles.altRow}>
            <small>New here?</small>
            <button type="button" className={styles.linkBtn} onClick={toggleMode}>Create account</button>
          </div>
        </form>
      )}

      <div className={styles.footer}>
        <small>Demo state: {auth.status}</small>
      </div>
    </div>
  );
}
