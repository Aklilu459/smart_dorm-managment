import React, { useState, useEffect } from 'react';
import './App.css';
import Header from './components/navbar/header';
import Home from './components/pages/Home';
import About from './components/pages/About';
import Contact from './components/pages/Contact';
import Services from './components/pages/Services';
import Login from './components/authentication/Login';
import Register from './components/authentication/Register';
import ForgotPassword from './components/authentication/ForgotPassword';
import ResetPassword from './components/authentication/ResetPassword';
import LoginSuccessModal from './components/authentication/LoginSuccessModal';
import Footer from './components/footer/Footer';
import StudentDashboard from './components/pages/StudentDashboard';
import AdminDashboard from './components/pages/admin_dashboard';
import ProctorDashboard from './components/pages/proctor_dashboard';
import Rooms from './components/pages/Rooms';
// placeholder subviews for later (if needed)


function App() {
  const initialResetToken = new URLSearchParams(window.location.search).get('token');
  const [active, setActive] = useState(initialResetToken ? 'reset_password' : 'home');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [showLoginSuccess, setShowLoginSuccess] = useState(false);
  const [pendingUserData, setPendingUserData] = useState(null);

  const resetToken = initialResetToken;

  useEffect(() => {
    if (resetToken) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [resetToken]);

  const handleNavigate = (sectionId) => {
    console.log('Navigating to:', sectionId); // Debugging log
    if (sectionId === 'logout') {
      setIsLoggedIn(false);
      setUser(null);
      setActive('home');
      return;
    }

    setActive(sectionId);
  };

  const handleLoginSuccess = (userData) => {
    setPendingUserData(userData);
    setShowLoginSuccess(true);
  };

  const handleLoginSuccessModalClose = () => {
    setShowLoginSuccess(false);
    setIsLoggedIn(true);
    setUser(pendingUserData);

    if (pendingUserData && pendingUserData.role === 'admin') {
      setActive('admin_dashboard');
    } else if (pendingUserData && pendingUserData.role === 'proctor') {
      setActive('proctor_dashboard');
    } else {
      setActive('student_dashboard');
    }

    setPendingUserData(null);
  };

  // called when profile edits are saved from the dashboard
  const handleUserUpdate = (updatedUser) => {
    setUser(updatedUser);

    // also update stored registration so changes survive reloads
    try {
      const regs = JSON.parse(localStorage.getItem('registered')) || [];
      const updatedRegs = regs.map(r =>
        r.email === updatedUser.email
          ? { ...r, fullName: updatedUser.name, photo: updatedUser.photo }
          : r
      );
      localStorage.setItem('registered', JSON.stringify(updatedRegs));
    } catch (e) {
      // ignore storage errors
      console.warn('Could not persist profile update', e);
    }
  };

  return (
    <div className="App">
      {/* header is always visible; it will adapt based on `active` */}
      <Header onNavigate={handleNavigate} active={active} loggedIn={isLoggedIn} user={user} />

      <main>
        {active === 'home' && (
          <section id="home">
            <Home onNavigate={handleNavigate} />
          </section>
        )}

        {active === 'about' && (
          <section id="about">
            <About />
          </section>
        )}

        {active === 'contact' && (
          <section id="contact">
            <Contact />
          </section>
        )}

        {active === 'services' && (
          <section id="services">
            <Services onNavigate={handleNavigate} />
          </section>
        )}

        {active === 'login' && (
          <section id="login">
            <Login onNavigate={handleNavigate} onLoginSuccess={handleLoginSuccess} />
          </section>
        )}

        {active === 'register' && (
          <section id="register">
            <Register onNavigate={handleNavigate} />
          </section>
        )}

        {active === 'forgot_password' && (
          <section id="forgot_password">
            <ForgotPassword onNavigate={handleNavigate} />
          </section>
        )}

        {active === 'reset_password' && (
          <section id="reset_password">
            <ResetPassword onNavigate={handleNavigate} token={resetToken} />
          </section>
        )}

        {active === 'student_dashboard' && (
          <section id="student_dashboard">
            <StudentDashboard
              onNavigate={handleNavigate}
              user={user}
              onUserUpdate={handleUserUpdate}
            />
          </section>
        )}

        {active === 'admin_dashboard' && (
          <section id="admin_dashboard">
            <AdminDashboard
              onNavigate={handleNavigate}
              admin={user}
            />
          </section>
        )}

        {active === 'proctor_dashboard' && (
          <section id="proctor_dashboard">
            <ProctorDashboard
              proctor={user}
            />
          </section>
        )}

        {active === 'rooms' && (
          <section id="rooms">
            <Rooms />
          </section>
        )}
      </main>

      {/* Login Success Modal */}
      {showLoginSuccess && (
        <LoginSuccessModal
          user={pendingUserData}
          onClose={handleLoginSuccessModalClose}
        />
      )}

      {/* always show the footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default App;