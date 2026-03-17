import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-brand-500 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-slate-50 to-slate-100 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-700 dark:bg-slate-900/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-semibold">MindTrack Journal</Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <span className="hidden text-sm text-slate-600 dark:text-slate-300 md:block">{user?.name}</span>
            <button className="btn-secondary" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-4 px-4 py-4 md:grid-cols-[220px_1fr]">
        <aside className="card h-fit">
          <nav className="flex flex-col gap-1">
            <NavLink className={linkClass} to="/">Dashboard</NavLink>
            <NavLink className={linkClass} to="/journal">Journal</NavLink>
            <NavLink className={linkClass} to="/calendar">Calendar</NavLink>
          </nav>
        </aside>
        <section className="space-y-4">{children}</section>
      </main>
    </div>
  );
};

export default Layout;
