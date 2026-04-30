import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../pages/RoomManagementPage.css';

const navItems = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'students', label: 'Student List' },
  { id: 'rooms', label: 'Room Management' },
  { id: 'requests', label: 'Requests' },
  { id: 'maintenance', label: 'Maintenance Reports' },
  { id: 'incidents', label: 'Incident Reports' },
  { id: 'settings', label: 'Settings' }
];

const Sidebar = ({ activeItem, onNavigate }) => {
  return (
    <nav className="rmp-sidebar d-flex flex-column p-3">
      <div className="rmp-sidebar-brand mb-4">
        <h5 className="mb-0">Navigation</h5>
      </div>
      <ul className="nav nav-pills flex-column">
        {navItems.map((item) => (
          <li key={item.id} className="nav-item">
            <button
              type="button"
              className={`nav-link text-start ${activeItem === item.id ? 'active' : ''}`}
              onClick={() => onNavigate && onNavigate(item.id)}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Sidebar;
