import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function MainLayout() {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'admin';

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="sidebar-brand">
          <h1>NTData</h1>
          <p>NT analizės įrankis</p>
          <p>{user?.username} ({isAdmin ? 'administratorius' : 'naudotojas'})</p>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/" end className="sidebar-link">
            Pagrindinis
          </NavLink>
          <NavLink to="/skelbimai" className="sidebar-link">
            Skelbimai
          </NavLink>
          <NavLink to="/grafikai" className="sidebar-link">
            Grafikai
          </NavLink>
          <NavLink to="/izvalgos" className="sidebar-link">
            Įžvalgos
          </NavLink>

          {isAdmin && (
            <>
              <p className="sidebar-section-title">Administravimas</p>
              <NavLink to="/admin/filtrai" className="sidebar-link">
                Duomenų gavimas su filtracija
              </NavLink>
              <NavLink to="/admin/api" className="sidebar-link">
                Decodo API nustatymai
              </NavLink>
              <NavLink to="/admin/surinkimas" className="sidebar-link">
                Nekilnojamojo turto skelbimų duomenų gavimas
              </NavLink>
            </>
          )}
        </nav>

        <button type="button" className="secondary-button sidebar-logout" onClick={logout}>
          Atsijungti
        </button>
      </aside>

      <div className="app-main">
        <Outlet />
      </div>
    </div>
  );
}

export default MainLayout;
