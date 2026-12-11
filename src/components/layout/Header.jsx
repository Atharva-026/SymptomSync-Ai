import React from 'react';
import { Navbar, Container, Button, Nav } from 'react-bootstrap';
import { FaHeartbeat, FaCalendarCheck, FaUserFriends, FaInfoCircle } from 'react-icons/fa';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const handleBookClick = () => {
    if (location.pathname === '/patient') {
      const event = new CustomEvent('trigger-assessment');
      window.dispatchEvent(event);
    } else {
      navigate('/patient');
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('trigger-assessment'));
      }, 500);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <Navbar className="ss-header" variant="light" expand="lg" sticky="top">
      <a href="#main-content" className="ss-skip-link">Skip to main content</a>
      <Container>
        <Navbar.Brand as={Link} to="/" className="ss-brand p-0">
          <span className="ss-brand-mark" aria-hidden="true">
            <FaHeartbeat />
          </span>
          <span>SymptomSync AI</span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-navbar-nav" aria-label="Toggle navigation" />

        <Navbar.Collapse id="main-navbar-nav">
          <Nav className="ms-auto align-items-lg-center gap-lg-1 pt-3 pt-lg-0">
            <Nav.Link
              as={Link}
              to="/about"
              className="ss-nav-link"
              aria-current={isActive('/about') ? 'page' : undefined}
            >
              <FaInfoCircle aria-hidden="true" />
              About
            </Nav.Link>

            {user && (
              <>
                <Nav.Link
                  as={Link}
                  to="/family-access"
                  className="ss-nav-link"
                  aria-current={isActive('/family-access') ? 'page' : undefined}
                >
                  <FaUserFriends aria-hidden="true" />
                  Family Access
                </Nav.Link>

                <Button
                  variant="primary"
                  className="d-inline-flex align-items-center justify-content-center gap-2 ms-lg-2 mt-2 mt-lg-0"
                  onClick={handleBookClick}
                >
                  <FaCalendarCheck aria-hidden="true" />
                  <span>Book a Consultation</span>
                </Button>
              </>
            )}

            {!user && (
              <div className="d-flex gap-2 ms-lg-2 mt-2 mt-lg-0">
                <Button as={Link} to="/login" variant="outline-secondary">
                  Log in
                </Button>
                <Button as={Link} to="/register" variant="primary">
                  Get Started
                </Button>
              </div>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
