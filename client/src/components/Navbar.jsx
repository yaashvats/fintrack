import { NavLink } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="nav">
      <strong className="brand">FinTrack</strong>
      <nav>
        <NavLink to="/" end>Dashboard</NavLink>
        <NavLink to="/transactions">Transactions</NavLink>
        <NavLink to="/budgets">Budgets</NavLink>
        <NavLink to="/goals">Goals</NavLink>
      </nav>
      <div className="user">
        <span>{user.name}</span>
        <button className="btn ghost" onClick={logout}>Logout</button>
      </div>
    </header>
  );
}
