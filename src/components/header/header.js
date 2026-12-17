
import { NavLink } from "react-router-dom";
import { CircleUser, Home } from "lucide-react";
import "./header.css";

const Header = () => {
  return (
    <header className="app-header">
      <NavLink to="/" className="edusphere-brand" aria-label="Edusphere home">
        <div className="edusphere-brand-icon">E</div>

        <div className="edusphere-brand-text">
          <span>EDUSPHERE</span>
          <small>Learning Platform</small>
        </div>
      </NavLink>

      <nav className="header-navigation">
        <NavLink to="/" className="header-nav-link" aria-label="Home">
          <Home size={25} strokeWidth={1.8} />
        </NavLink>

        <NavLink
          to="/profile"
          className="header-nav-link"
          aria-label="Profile"
        >
          <CircleUser size={25} strokeWidth={1.8} />
        </NavLink>
      </nav>
    </header>
  );
};

export default Header;
