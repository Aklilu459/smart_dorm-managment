

import React, { useState } from 'react';
import './header.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import logo from '../../assets/logo.png';
import { Link } from 'react-router-dom';

const Header = ({ onNavigate, active, loggedIn, user }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // loggedIn prop overrides active check
  const userLogged = loggedIn || active === 'student_dashboard' || active === 'admin_dashboard' || active === 'proctor_dashboard';

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const navigate = (sectionId) => {
    if (typeof onNavigate === 'function') {
      onNavigate(sectionId);
    }
    setIsMenuOpen(false);
  };

  const dashboardSection = active === 'admin_dashboard'
    ? 'admin_dashboard'
    : active === 'proctor_dashboard'
      ? 'proctor_dashboard'
      : active === 'student_dashboard'
        ? 'student_dashboard'
        : user?.role === 'admin'
          ? 'admin_dashboard'
          : user?.role === 'proctor'
            ? 'proctor_dashboard'
            : 'student_dashboard';

  const handleLogoClick = () => {
    navigate(userLogged ? dashboardSection : 'home');
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo" onClick={handleLogoClick} style={{ cursor: 'pointer' }}>
          <img src={logo} alt="MAU SmartDorm Logo" className="logo-img" />
          <h1>MAU SmartDorm</h1>
        </div>

        <button className="mobile-menu-btn" onClick={toggleMenu}>
          ☰
        </button>

        <nav className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          <ul>
            {userLogged ? (
              <> 
                <li><button onClick={() => navigate('home')} className={`nav-link ${active === 'home' ? 'active' : ''}`}>Home</button></li>
                <li><button onClick={() => navigate('services')} className={`nav-link ${active === 'services' ? 'active' : ''}`}>Services</button></li>
                <li><button onClick={() => navigate('about')} className={`nav-link ${active === 'about' ? 'active' : ''}`}>About Us</button></li>
                <li><button onClick={() => navigate('contact')} className={`nav-link ${active === 'contact' ? 'active' : ''}`}>Contact Us</button></li>
                <li><button onClick={() => navigate('rooms')} className={`nav-link ${active === 'rooms' ? 'active' : ''}`}>Rooms</button></li>
                <li><button onClick={() => navigate(dashboardSection)} className={`nav-link ${active === 'student_dashboard' || active === 'admin_dashboard' || active === 'proctor_dashboard' ? 'active' : ''}`}>Dashboard</button></li>
                <li><button onClick={() => navigate('logout')} className="nav-link logout">Logout</button></li>
              </>
            ) : (
              <> 
                <li><button onClick={() => navigate('home')} className={`nav-link ${active === 'home' ? 'active' : ''}`}>Home</button></li>
                <li><button onClick={() => navigate('services')} className={`nav-link ${active === 'services' ? 'active' : ''}`}>Services</button></li>
                <li><button onClick={() => navigate('about')} className={`nav-link ${active === 'about' ? 'active' : ''}`}>About</button></li>
                <li><button onClick={() => navigate('contact')} className={`nav-link ${active === 'contact' ? 'active' : ''}`}>Contact</button></li>
                <li><button onClick={() => navigate('login')} className="nav-link login-btn" id='login'>Login</button></li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
};
export default Header;