import React from 'react';
import './footer.css';
import { Link } from 'react-router-dom';
const Footer = ({ onNavigate }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>🏢 SmartDorm</h3>
          <p>Making student living smarter, safer, and more comfortable.</p>
        </div>

        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
      
            <li><button onClick={() => onNavigate('home')}>Home</button></li>
            <li><button onClick={() => onNavigate('about')}>About</button></li>
            <li><button onClick={() => onNavigate('contact')}>Contact</button></li>
            <li><button onClick={() => onNavigate('login')}>Login</button></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Contact Info</h4>
          <ul>
            <li>Mekdela Amba University</li>
            <li>📞 +251962714305 </li>
            <li>📞 0931623352</li>
            <li>✉️ <a href="https://www.mkau.edu.et" target="_blank" rel="noopener noreferrer">MAU Website</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Follow Us</h4>
          <div className="social-links">
            <a href="#">📘 Facebook</a>
            <a href="#">🐦 Twitter</a>
            <a href="#">📷 Instagram</a>
            <a href="#">💼 LinkedIn</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {currentYear} SmartDorm Management System. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;