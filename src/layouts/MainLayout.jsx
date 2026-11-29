import { NavLink, Outlet } from 'react-router-dom';

function MainLayout() {
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="sidebar-brand">
          <h1>NTData</h1>
          <p>NT analizės įrankis</p>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/" end className="sidebar-link">
            Pagrindinis
          </NavLink>
          <NavLink to="/paieska" className="sidebar-link">
            Paieška
          </NavLink>
          <NavLink to="/skelbimai" className="sidebar-link">
            Skelbimai
          </NavLink>
          <NavLink to="/palyginimas" className="sidebar-link">
            Palyginimas
          </NavLink>
          <NavLink to="/grafikai" className="sidebar-link">
            Grafikai
          </NavLink>
          <NavLink to="/izvalgos" className="sidebar-link">
            Įžvalgos
          </NavLink>
          <NavLink to="/analizes" className="sidebar-link">
            Analizės
          </NavLink>
        </nav>
      </aside>

      <div className="app-main">
        <Outlet />
      </div>
    </div>
  );
}

export default MainLayout;

