import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SignupPage = () => {
  const { signup, isAuthenticated } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await signup(form);
    } catch (err) {
      setError(err?.response?.data?.message || 'Signup failed');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 dark:bg-slate-950">
      <form className="card w-full max-w-md space-y-4" onSubmit={handleSubmit}>
        <h1 className="text-2xl font-semibold">Create account</h1>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <input className="input" name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
        <input className="input" name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
        <input className="input" name="password" type="password" placeholder="Password" minLength={6} value={form.password} onChange={handleChange} required />
        <button className="btn-primary w-full" type="submit">Create account</button>
        <p className="text-sm">Already have account? <Link className="text-brand-700" to="/login">Login</Link></p>
      </form>
    </div>
  );
};

export default SignupPage;
