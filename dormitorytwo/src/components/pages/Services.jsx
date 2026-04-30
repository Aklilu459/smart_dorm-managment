import React from 'react';
import './services.css';

const Services = () => {
  const services = [
    {
      icon: '🏠',
      title: 'Room Allocation',
      route: 'room-allocation',
      description: 'Automated room assignment system ensuring fair and efficient accommodation distribution for all students. Our intelligent algorithm considers preferences, academic year, and special requirements to optimize room assignments.'
    },
    {
      icon: '👥',
      title: 'Student Management',
      route: 'student-management',
      description: 'Comprehensive student profile management with academic tracking, contact information, emergency contacts, and personal records. Monitor student progress and maintain complete resident databases.'
    },
    {
      icon: '👨‍🏫',
      title: 'Proctor Supervision',
      route: 'proctor-supervision',
      description: 'Real-time monitoring and supervision system for proctors to manage dormitory activities, student welfare, and disciplinary matters. Enable effective communication between proctors and residents.'
    },
    {
      icon: '📝',
      title: 'Complaint Management',
      route: 'complaint-management',
      description: 'Streamlined complaint submission and resolution system for quick response to student concerns and issues. Track complaint status, assign priorities, and ensure timely resolution of all reported problems.'
    },
    {
      icon: '🔧',
      title: 'Maintenance Requests',
      route: 'maintenance-requests',
      description: 'Online maintenance request system for reporting and tracking facility repairs and maintenance needs. Submit requests with photos, track progress, and receive notifications when work is completed.'
    },
    {
      icon: '👤',
      title: 'Visitor Management',
      route: 'visitor-management',
      description: 'Digital visitor registration and tracking system for secure and organized guest access to dormitory facilities. Pre-approve visitors, generate access codes, and maintain visitor logs for security purposes.'
    },
    {
      icon: '🔒',
      title: 'Security Monitoring',
      route: 'security-monitoring',
      description: 'Advanced security surveillance and access control system ensuring 24/7 safety and security for residents. Monitor entry/exit points, track suspicious activities, and maintain comprehensive security logs.'
    },
    {
      icon: '📢',
      title: 'Announcement System',
      route: 'announcement-system',
      description: 'Centralized announcement platform for important notices, events, and updates. Send targeted announcements to specific groups, schedule messages, and ensure all residents stay informed about dormitory matters.'
    }
  ];

  const handleServiceClick = (route, title) => {
    if (route) {
      window.history.replaceState(null, '', `#${route}`);
    }
    alert(`${title || 'That'} service page coming soon!`);
  };

  return (
    <div id="services" className="services-page">
      <div className="services-hero">
        <div className="container">
          <h1 className="services-hero-title">Our Services</h1>
          <p className="services-hero-subtitle">
            Comprehensive dormitory management solutions designed to create a safe, efficient, and comfortable living environment for all residents
          </p>
        </div>
      </div>

      <div className="services-content">
        <div className="container">
          <div className="services-intro">
            <h2>Complete Dormitory Management Solutions</h2>
            <p>
              Our integrated platform provides everything you need to manage modern dormitory operations efficiently.
              From room allocation to security monitoring, we offer comprehensive tools that streamline administrative tasks
              and enhance the resident experience.
            </p>
          </div>

          <div className="services-grid">
            {services.map((service, index) => (
              <div className="service-card" key={index}>
                <div className="service-icon-wrapper">
                  <div className="service-icon">{service.icon}</div>
                </div>
                <div className="service-content">
                  <h3
                    className="service-title-link"
                    onClick={() => handleServiceClick(service.route, service.title)}
                    style={{ cursor: 'pointer' }}
                  >
                    {service.title}
                  </h3>
                  <p className="service-description">{service.description}</p>
                  <button
                    className="btn btn-primary service-cta-btn"
                    onClick={() => handleServiceClick(service.route, service.title)}
                  >
                    Get Started Today
                  </button>
                </div>
                <div className="service-hover-overlay">
                  <div className="service-number">{String(index + 1).padStart(2, '0')}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="services-cta">
            <div className="cta-content">
              <h3>Ready to Experience Smart Dormitory Management?</h3>
              <p>Join thousands of satisfied residents and administrators who trust our platform for their dormitory needs.</p>
              <button className="cta-button" onClick={() => window.location.href = '#contact'}>
                Get Started Today
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Services;