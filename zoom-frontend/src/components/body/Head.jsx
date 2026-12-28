import { useContext, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { FiMenu, FiGrid, FiPlusCircle, FiChevronDown, FiMapPin, FiVideo, FiLogOut } from 'react-icons/fi'
import { LoginContext } from '../../context/LoginContext'

const PAGE_TITLES = [
  ['/dashboard', 'Dashboard', 'Overview of your meetings'],
  ['/virtualMeeting', 'Virtual Meeting', 'Create a new online meeting'],
  ['/physicalMeeting', 'Physical Meeting', 'Create a new in-person event'],
  ['/meetingDetails', 'Meeting Details', 'Review and share this meeting'],
  ['/editPhysicalMeeting', 'Edit Physical Meeting', 'Update this in-person event'],
  ['/editVirtualMeeting', 'Edit Virtual Meeting', 'Update this online meeting'],
]

const Head = () => {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { handelSetClientId, handelSetDeptId } = useContext(LoginContext)
  const isAddRoute = pathname === '/physicalMeeting' || pathname === '/virtualMeeting'

  const [showItem, setShowItem] = useState(isAddRoute)
  const [isLogout, setIsLogout] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('nc-sidebar') === 'collapsed')
  const [mobileOpen, setMobileOpen] = useState(false)
  const profileRef = useRef(null)

  const [, title, subtitle] = PAGE_TITLES.find(([p]) => pathname.startsWith(p)) || ['', 'Meeting Portal', '']

  useEffect(() => {
    setMobileOpen(false)
    setIsLogout(false)
    if (isAddRoute) setShowItem(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname, isAddRoute])

  useEffect(() => {
    if (!isLogout && !mobileOpen) return
    const onDown = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setIsLogout(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setIsLogout(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [isLogout, mobileOpen])

  const setSidebar = (value) => {
    setCollapsed(value)
    localStorage.setItem('nc-sidebar', value ? 'collapsed' : 'open')
  }

  const handelShowMenu = () => {
    if (window.matchMedia('(max-width: 960px)').matches) setMobileOpen((v) => !v)
    else setSidebar(!collapsed)
  }

  const toggleAddMenu = () => {
    if (collapsed && !window.matchMedia('(max-width: 960px)').matches) {
      setSidebar(false)
      setShowItem(true)
      return
    }
    setShowItem((v) => !v)
  }

  const handelLogOut = () => {
    handelSetClientId(null)
    handelSetDeptId(null)
    sessionStorage.clear()
    navigate('/')
  }

  const navClass = ({ isActive }) => `nc-nav-item${isActive ? ' active' : ''}`
  const subClass = ({ isActive }) => `nc-subnav-item${isActive ? ' active' : ''}`

  return (
    <div className={`nc-shell${collapsed ? ' is-collapsed' : ''}${mobileOpen ? ' is-open' : ''}`}>
      <aside className="nc-sidebar" aria-label="Main navigation">
        <Link to="/dashboard" className="nc-brand" aria-label="Netcast home">
          <img src="/images/Logo.png" alt="Logo" />
          <span className="nc-brand-mark">N</span>
        </Link>

        <div className="nc-nav-label">Menu</div>
        <nav className="nc-nav">
          <NavLink to="/dashboard" className={navClass} title="Dashboard">
            <FiGrid />
            <span className="nc-nav-text">Dashboard</span>
          </NavLink>

          <button
            type="button"
            className={`nc-nav-item${isAddRoute ? ' active' : ''}`}
            onClick={toggleAddMenu}
            aria-expanded={showItem}
            title="Add Meeting"
          >
            <FiPlusCircle />
            <span className="nc-nav-text">Add Meeting</span>
            <FiChevronDown className={`nc-chevron${showItem ? ' open' : ''}`} />
          </button>

          <div className={`nc-subnav${showItem ? ' open' : ''}`}>
            <div>
              <NavLink to="/physicalMeeting" className={subClass}>
                <FiMapPin /> Physical
              </NavLink>
              <NavLink to="/virtualMeeting" className={subClass}>
                <FiVideo /> Virtual
              </NavLink>
            </div>
          </div>
        </nav>

        <div className="nc-side-foot">
          <button type="button" className="nc-nav-item" onClick={handelLogOut} title="Logout">
            <FiLogOut />
            <span className="nc-nav-text">Logout</span>
          </button>
        </div>
      </aside>

      <div className="nc-scrim" onClick={() => setMobileOpen(false)} />

      <div className="nc-main">
        <header className="nc-topbar">
          <button type="button" className="nc-icon-btn" onClick={handelShowMenu} aria-label="Toggle menu">
            <FiMenu />
          </button>
          <div className="nc-topbar-title" key={title}>
            <strong className="nc-rise">{title}</strong>
            <span className="nc-rise" style={{ '--d': '60ms' }}>{subtitle}</span>
          </div>

          <div className="nc-profile" ref={profileRef}>
            <button
              type="button"
              className="nc-profile-btn"
              onClick={() => setIsLogout((v) => !v)}
              aria-expanded={isLogout}
              aria-haspopup="menu"
              aria-label="Account menu"
            >
              <img src="/images/avatar-4.jpg" alt="" />
              <span className="nc-profile-name">User</span>
              <FiChevronDown className={`nc-chevron${isLogout ? ' open' : ''}`} />
            </button>
            {isLogout && (
              <div className="nc-menu" role="menu">
                <div className="nc-menu-head">
                  <strong>User</strong>
                  Meeting coordinator
                </div>
                <button type="button" role="menuitem" onClick={handelLogOut}>
                  <FiLogOut /> Logout
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="nc-content">
          <div className="nc-page" key={pathname}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default Head
