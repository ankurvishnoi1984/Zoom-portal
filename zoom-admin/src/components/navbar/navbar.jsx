import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

const PAGE_TITLES = {
  "/dashboard": ["Dashboard", "Meeting activity across clients and departments"],
  "/summaryReport": ["Summary Report", "Browse and export meeting records"],
  "/group": ["Client Management", "Manage clients and their departments"],
  "/employee": ["Employees", "Manage employee accounts"],
};

function Navbar({ children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const roleId = sessionStorage.getItem('roleId');

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('nc-admin-sidebar') === 'collapsed');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const profileRef = useRef(null);

  const [title, subtitle] = PAGE_TITLES[pathname] || ["Admin Portal", ""];

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen && !mobileOpen && !isLogoutModalOpen) return;
    const onDown = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setMobileOpen(false);
        setIsLogoutModalOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, mobileOpen, isLogoutModalOpen]);

  const toggleSidebar = () => {
    if (window.matchMedia("(max-width: 960px)").matches) {
      setMobileOpen((v) => !v);
      return;
    }
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem('nc-admin-sidebar', next ? 'collapsed' : 'open');
  };

  const handleLogoutClick = () => {
    setMenuOpen(false);
    setMobileOpen(false);
    setIsLogoutModalOpen(true);
  };

  const handleLogoutConfirm = () => {
    sessionStorage.clear();
    navigate("/");
  };

  const handleLogoutCancel = () => {
    setIsLogoutModalOpen(false);
  };

  const navClass = ({ isActive }) => `nc-nav-item${isActive ? " active" : ""}`;

  return (
    <div id="page-top" className={`nc-shell${collapsed ? " is-collapsed" : ""}${mobileOpen ? " is-open" : ""}`}>
      <aside className="nc-sidebar" aria-label="Main navigation">
        <Link to="/dashboard" className="nc-brand" aria-label="Netcast home">
          <img src="/images/Logo.png" alt="Logo" />
          <span className="nc-brand-mark">N</span>
        </Link>

        <div className="nc-nav-label">Admin</div>
        <nav className="nc-nav">
          <NavLink to="/dashboard" className={navClass} title="Dashboard">
            <i className="fas fa-tachometer-alt" />
            <span className="nc-nav-text">Dashboard</span>
          </NavLink>
          <NavLink to="/summaryReport" className={navClass} title="Summary Report">
            <i className="fas fa-file-alt" />
            <span className="nc-nav-text">Summary Report</span>
          </NavLink>
          {roleId == 200 && (
            <NavLink to="/group" className={navClass} title="Client Management">
              <i className="fas fa-users" />
              <span className="nc-nav-text">Client Management</span>
            </NavLink>
          )}
        </nav>

        <div className="nc-side-foot">
          <button type="button" className="nc-nav-item" onClick={handleLogoutClick} title="Logout">
            <i className="fas fa-sign-out-alt" />
            <span className="nc-nav-text">Logout</span>
          </button>
        </div>
      </aside>

      <div className="nc-scrim" onClick={() => setMobileOpen(false)} />

      <div className="nc-main">
        <header className="nc-topbar">
          <button type="button" className="nc-icon-btn" onClick={toggleSidebar} aria-label="Toggle menu">
            <i className="fas fa-bars" />
          </button>
          <div className="nc-topbar-title">
            <strong>{title}</strong>
            <span>Netcast Meeting Portal Admin</span>
          </div>

          <div className="nc-profile" ref={profileRef}>
            <button
              type="button"
              className="nc-profile-btn"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Account menu"
            >
              <img src="/images/userimg.png" alt="" />
              <span className="nc-profile-name">Admin</span>
              <i className={`fas fa-chevron-down nc-chevron${menuOpen ? " open" : ""}`} />
            </button>
            {menuOpen && (
              <div className="nc-menu" role="menu">
                <div className="nc-menu-head">
                  <strong>Admin</strong>
                  Administrator account
                </div>
                <button type="button" role="menuitem" onClick={handleLogoutClick}>
                  <i className="fas fa-sign-out-alt" /> Logout
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="nc-content nc-page">
          <div className="nc-page-head nc-rise">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          {children}
        </main>
      </div>

      <button
        type="button"
        className={`nc-top${showTop ? " show" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Scroll to top"
        tabIndex={showTop ? 0 : -1}
      >
        <i className="fas fa-arrow-up" />
      </button>

      {isLogoutModalOpen && (
        <div className="popup-container" onClick={handleLogoutCancel}>
          <div className="popup" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="popup-icon info"><i className="fas fa-sign-out-alt" /></div>
            <h3>Ready to Leave?</h3>
            <p>Select Logout below if you are ready to end your current session.</p>
            <div className="popup-buttons">
              <button type="button" className="nc-btn nc-btn-ghost" onClick={handleLogoutCancel}>Cancel</button>
              <button type="button" className="nc-btn nc-btn-primary" onClick={handleLogoutConfirm} autoFocus>Logout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Navbar;
