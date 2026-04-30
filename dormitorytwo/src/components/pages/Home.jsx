import React from 'react';
import { Carousel } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './home.css';
import mau8 from '../../assets/mau8.png';
import mau9 from '../../assets/mau9.png';
import mau10 from '../../assets/mau10.png';
import mau5 from '../../assets/mau5.png';
import mau6 from '../../assets/mau6.png';


const Home = ({ onNavigate }) => {
  const carouselImages = [
    {
      src: mau8,
      alt: 'Modern Dormitory Building',
      title: 'Welcome to Smart Dormitory Management',
      subtitle: 'Experience the future of student living with our intelligent dormitory management system'
    },
    {
      src: mau9,
      alt: 'Student Facilities',
      title: 'State-of-the-Art Facilities',
      subtitle: 'Modern amenities designed for student comfort and convenience'
    },
    {
      src: mau10,
      alt: 'Campus Environment',
      title: 'Safe & Secure Environment',
      subtitle: 'Advanced security systems ensuring peace of mind for all residents'
    },
    {
      src: mau5,
      alt: 'Recreational Areas',
      title: 'Recreational & Study Spaces',
      subtitle: 'Dedicated areas for relaxation, study, and social activities'
    },
    {
      src: mau6,
      alt: 'Dining Facilities',
      title: 'Quality Dining Experience',
      subtitle: 'Nutritious meals served in comfortable dining environments'
    }
  ];

  const features = [
    {
      icon: '🏠',
      title: 'Smart Room Management',
      description: 'Automated room allocation and maintenance tracking'
    },
    {
      icon: '👥',
      title: 'Student Portal',
      description: 'Easy access to personal information and dormitory services'
    },
    {
      icon: '📱',
      title: 'Mobile Access',
      description: 'Manage everything from your smartphone or tablet'
    },
    {
      icon: '🔒',
      title: 'Security System',
      description: 'Advanced security features for resident safety'
    },
    {
      icon: '💳',
      title: 'Payment Integration',
      description: 'Seamless fee payment and financial management'
    },
    {
      icon: '📊',
      title: 'Analytics Dashboard',
      description: 'Comprehensive reporting and insights for administrators'
    }
  ];

  const services = [
    {
      icon: '🏠',
      title: 'Room Allocation',
      description: 'Automated room assignment system ensuring fair and efficient accommodation distribution for all students'
    },
    {
      icon: '👥',
      title: 'Student Management',
      description: 'Comprehensive student profile management with academic tracking, contact information, and personal records'
    },
    {
      icon: '👨‍🏫',
      title: 'Proctor Supervision',
      description: 'Real-time monitoring and supervision system for proctors to manage dormitory activities and student welfare'
    },
    {
      icon: '📝',
      title: 'Complaint Management',
      description: 'Streamlined complaint submission and resolution system for quick response to student concerns and issues'
    },
    {
      icon: '🔒',
      title: 'Security Monitoring',
      description: 'Advanced security surveillance and access control system ensuring 24/7 safety and security for residents'
    },
    {
      icon: '🔧',
      title: 'Maintenance Requests',
      description: 'Online maintenance request system for reporting and tracking facility repairs and maintenance needs'
    },
    {
      icon: '👤',
      title: 'Visitor Management',
      description: 'Digital visitor registration and tracking system for secure and organized guest access to dormitory facilities'
    }
  ];

  return (
    <div id="home" className="home">
      <div className="hero-section">
        <Carousel
          fade
          interval={1000}
          controls={true}
          indicators={true}
          className="hero-carousel"
        >
          {carouselImages.map((image, index) => (
            <Carousel.Item key={index}>
              <img
                className="d-block w-100 hero-carousel-image"
                src={image.src}
                alt={image.alt}
              />
              <Carousel.Caption className="hero-carousel-caption">
                <h1 className="hero-carousel-title">{image.title}</h1>
                <p className="hero-carousel-subtitle">{image.subtitle}</p>
                <button className="cta-button" onClick={() => onNavigate('register')}>
                  Get Started
                </button>
              </Carousel.Caption>
            </Carousel.Item>
          ))}
        </Carousel>
      </div>
    
      

      <div className="features-section">
        <h2>Smart Features for Modern Living</h2>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div className="feature-card" key={index}>
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="services-section" id="services">
        <div className="container">
          <h2 className="services-title">Our Comprehensive Services</h2>
          <p className="services-subtitle">Everything you need for efficient dormitory management</p>
          <div className="services-grid">
            {services.map((service, index) => (
              <div className="service-card" key={index}>
                <div className="service-icon">{service.icon}</div>
                <h3 className="service-title">{service.title}</h3>
                <p className="service-description">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="stats-section">
        <div className="stat-item">
          <h3>500+</h3>
          <p>Happy Residents</p>
        </div>
        <div className="stat-item">
          <h3>24/7</h3>
          <p>Support Available</p>
        </div>
        <div className="stat-item">
          <h3>98%</h3>
          <p>Satisfaction Rate</p>
        </div>
        <div className="stat-item">
          <h3>10+</h3>
          <p>Smart Features</p>
        </div>
      </div>
    </div>
     );
};

export default Home;