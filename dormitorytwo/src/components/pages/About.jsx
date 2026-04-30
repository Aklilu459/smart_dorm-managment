import React from 'react';
import './about.css';
import mau4 from '../../assets/mau4.png';
import mau2 from '../../assets/mau2.png';

const About = () => {
  const team = [
    {
      name: 'Dr. Sarah Johnson',
      role: 'Founder & CEO',
      image: '👩‍🔬',
      bio: 'PhD in Smart Building Technology with 15+ years of experience'
    },
    {
      name: 'Prof. Michael Chen',
      role: 'Head of Technology',
      image: '👨‍💻',
      bio: 'Former MIT researcher specializing in IoT and automation'
    },
    {
      name: 'Emily Rodriguez',
      role: 'Student Experience Director',
      image: '👩‍💼',
      bio: 'Passionate about creating comfortable living spaces for students'
    }
  ];

  return (
    <div className="about">
      <div className="about-header">
        <h2>About SmartDorm</h2>
        <p className="about-description">
          Revolutionizing student living through innovative technology
        </p>
      </div>

      <div className="about-content">
        <div className="mission-section">
          <div className="mission-flex">
            <img src={mau4} alt="Mission" style={{ width: '400px', borderRadius: '18px', marginRight: '32px', boxShadow: '0 4px 18px rgba(0,0,0,0.12)' }} />
            <div className="mission-text">
              <h3>Our Mission</h3>
              <p>
                At Mekdela Amba University, our Smart Dormitory Management System is dedicated to redefining campus living through innovation, efficiency, and security. We aim to transform traditional dormitory services into a fully digital, intelligent, and student-centered ecosystem that enhances both academic performance and personal well-being.
              </p>
            </div>
          </div>
        </div>

        <div className="vision-section">
          <div className="vision-flex">
            <img src={mau2} alt="Vision" style={{ width: '400px', borderRadius: '18px', marginRight: '32px', boxShadow: '0 4px 18px rgba(0,0,0,0.12)' }} />
            <div className="vision-text">
              <h3>Our Vision</h3>
              <p>
                We envision a future where every student has access to smart, efficient, and 
                comfortable living spaces that adapt to their needs, promote sustainability, 
                and foster community engagement.
              </p>
            </div>
          </div>
        </div>

        <div className="values-section">
          <h3>Our Core Values</h3>
          <div className="values-grid">
            <div className="value-item">
              <span className="value-icon">🔒</span>
              <h4>Security First</h4>
              <p>Your safety is our top priority</p>
            </div>
            <div className="value-item">
              <span className="value-icon">🌱</span>
              <h4>Sustainability</h4>
              <p>Committed to green living</p>
            </div>
            <div className="value-item">
              <span className="value-icon">🤝</span>
              <h4>Community</h4>
              <p>Building meaningful connections</p>
            </div>
            <div className="value-item">
              <span className="value-icon">💡</span>
              <h4>Innovation</h4>
              <p>Always improving and evolving</p>
            </div>
          </div>
        </div>

        <div className="team-section">
          <h3>Meet Our Team</h3>
          <div className="team-grid">
            {team.map((member, index) => (
              <div className="team-card" key={index}>
                <div className="team-image">{member.image}</div>
                <h4>{member.name}</h4>
                <p className="team-role">{member.role}</p>
                <p className="team-bio">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;