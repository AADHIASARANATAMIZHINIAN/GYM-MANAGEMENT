import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import './Home.css';

const Home = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    {
      icon: 'EQUIPMENT',
      title: 'Modern Equipment',
      description: 'State-of-the-art gym equipment for all your fitness needs',
      color: '#dc2626'
    },
    {
      icon: 'TRAINER',
      title: 'Expert Trainers',
      description: 'Certified personal trainers to guide your fitness journey',
      color: '#991b1b'
    },
    {
      icon: 'DIGITAL',
      title: 'Digital Management',
      description: 'Easy online bill payments and membership management',
      color: '#dc2626'
    },
    {
      icon: 'HOURS',
      title: 'Flexible Hours',
      description: 'Open 7 days a week with extended hours for your convenience',
      color: '#991b1b'
    }
  ];

  const plans = [
    {
      name: 'Monthly',
      price: '₹2,500',
      duration: 'Per month',
      features: ['Access to all equipment', 'Basic fitness assessment', 'Locker facility'],
      color: '#dc2626',
      popular: false
    },
    {
      name: 'Quarterly',
      price: '₹6,750',
      duration: '3 months',
      features: ['All Monthly features', '1 Personal training session', '10% discount', 'Diet consultation'],
      color: '#991b1b',
      popular: true
    },
    {
      name: 'Yearly',
      price: '₹24,000',
      duration: '12 months',
      features: ['All Quarterly features', 'Unlimited PT sessions', '20% discount', 'Premium locker', 'Guest passes'],
      color: '#dc2626',
      popular: false
    }
  ];

  const stats = [
    { number: '5000+', label: 'Happy Members', icon: 'MEMBERS' },
    { number: '50+', label: 'Expert Trainers', icon: 'TRAINERS' },
    { number: '100+', label: 'Equipment', icon: 'WEIGHTS' },
    { number: '24/7', label: 'Support', icon: 'SUPPORT' }
  ];

  const renderIcon = (iconType) => {
    const iconStyles = {
      width: '60px',
      height: '60px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '0.75rem',
      fontWeight: '900',
      letterSpacing: '1px',
      color: '#dc2626',
      border: '3px solid #dc2626',
      borderRadius: '50%',
      background: 'white'
    };

    return <div style={iconStyles}>{iconType}</div>;
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section" style={{ transform: `translateY(${scrollY * 0.5}px)` }}>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title animate-fade-in-up">
            Transform Your Body<br />
            <span className="hero-gradient">Transform Your Life</span>
          </h1>
          <p className="hero-subtitle animate-fade-in-up delay-1">
            Join the ultimate fitness experience with cutting-edge equipment,
            expert trainers, and a community that pushes you to be your best
          </p>
          <div className="hero-buttons animate-fade-in-up delay-2">
            <Link to="/register" className="hero-btn hero-btn-primary">
              Start Your Journey
            </Link>
            <Link to="/login" className="hero-btn hero-btn-secondary">
              Member Login
            </Link>
          </div>
          <div className="scroll-indicator">
            <span>Scroll to explore</span>
            <div className="scroll-arrow">↓</div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-item animate-scale-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="stat-icon">{renderIcon(stat.icon)}</div>
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Why Choose Us</h2>
            <p className="section-subtitle">Everything you need to achieve your fitness goals</p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card animate-fade-in-up" style={{ animationDelay: `${index * 0.15}s` }}>
                <div className="feature-icon-wrapper" style={{ backgroundColor: `${feature.color}15` }}>
                  <div className="feature-icon-text" style={{ 
                    color: feature.color,
                    fontSize: '1rem',
                    fontWeight: '900',
                    letterSpacing: '2px'
                  }}>{feature.icon}</div>
                </div>
                <h3 className="feature-title" style={{ color: feature.color }}>{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Membership Plans Section */}
      <section className="plans-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Membership Plans</h2>
            <p className="section-subtitle">Choose the perfect plan for your fitness journey</p>
          </div>
          <div className="plans-grid">
            {plans.map((plan, index) => (
              <div key={index} className={`plan-card animate-scale-in ${plan.popular ? 'plan-popular' : ''}`} style={{ animationDelay: `${index * 0.15}s` }}>
                {plan.popular && <div className="plan-badge">Most Popular</div>}
                <div className="plan-header" style={{ borderColor: plan.color }}>
                  <h3 className="plan-name">{plan.name}</h3>
                  <div className="plan-price" style={{ color: plan.color }}>{plan.price}</div>
                  <div className="plan-duration">{plan.duration}</div>
                </div>
                <ul className="plan-features">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="plan-feature">
                      <span className="feature-check" style={{ color: plan.color }}>•</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link to="/register" className="plan-btn" style={{ backgroundColor: plan.color }}>
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Start Your Fitness Journey?</h2>
            <p className="cta-subtitle">Join thousands of members who have transformed their lives</p>
            <Link to="/register" className="cta-btn">
              Join Now - Limited Offer
            </Link>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact-section">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-info">
              <h2 className="contact-title">Get In Touch</h2>
              <p className="contact-description">
                Have questions? We're here to help you start your fitness journey
              </p>
              <div className="contact-items">
                <div className="contact-item">
                  <div className="contact-icon">
                    <span style={{ fontSize: '1.2rem', fontWeight: '900' }}>E</span>
                  </div>
                  <div>
                    <div className="contact-label">Email</div>
                    <div className="contact-value">info@gym.com</div>
                  </div>
                </div>
                <div className="contact-item">
                  <div className="contact-icon">
                    <span style={{ fontSize: '1.2rem', fontWeight: '900' }}>P</span>
                  </div>
                  <div>
                    <div className="contact-label">Phone</div>
                    <div className="contact-value">+1 (555) 123-4567</div>
                  </div>
                </div>
                <div className="contact-item">
                  <div className="contact-icon">
                    <span style={{ fontSize: '1.2rem', fontWeight: '900' }}>L</span>
                  </div>
                  <div>
                    <div className="contact-label">Location</div>
                    <div className="contact-value">123 Fitness Street, Workout City</div>
                  </div>
                </div>
                <div className="contact-item">
                  <div className="contact-icon">
                    <span style={{ fontSize: '1.2rem', fontWeight: '900' }}>H</span>
                  </div>
                  <div>
                    <div className="contact-label">Hours</div>
                    <div className="contact-value">Mon-Sun: 5:00 AM - 11:00 PM</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="contact-image">
              <div className="contact-image-placeholder">
                <span style={{ fontSize: '4rem', fontWeight: '900', color: 'white', letterSpacing: '3px' }}>GYM</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
