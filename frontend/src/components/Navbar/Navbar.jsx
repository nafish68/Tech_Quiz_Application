import { LogIn, LogOut, Award, Menu, X, Shield } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { navbarStyles } from "../../assets/dummyStyles";

export default function Navbar({ logoSrc }) {
  const navigate = useNavigate();
  const [loggedIn, setLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const readUserFromStorage = () => {
      try {
        const token = localStorage.getItem("authToken");
        const rawUser = localStorage.getItem("currentUser");
        let adminFlag = false;
        if (rawUser) {
          const u = JSON.parse(rawUser);
          adminFlag = !!(u && (u.isAdmin || u.role === "admin" || u.role === "teacher"));
        }
        setLoggedIn(!!token);
        setIsAdmin(!!token && adminFlag);
      } catch {
        setLoggedIn(false);
        setIsAdmin(false);
      }
    };

    readUserFromStorage();

    const handler = (ev) => {
      const detailUser = ev?.detail?.user ?? null;
      const hasUser = !!detailUser;
      const adminFlag = !!(
        detailUser &&
        (detailUser.isAdmin ||
          detailUser.role === "admin" ||
          detailUser.role === "teacher")
      );
      setLoggedIn(hasUser);
      setIsAdmin(hasUser && adminFlag);
    };

    window.addEventListener("authChanged", handler);
    return () => window.removeEventListener("authChanged", handler);
  }, []);

  const handleLogout = () => {
    try {
      localStorage.clear();
    } catch {
      
    }

    window.dispatchEvent(
      new CustomEvent("authChanged", { detail: { user: null } })
    );

    setMenuOpen(false);
    try {
      navigate("/login");
    } catch (e) {
      window.location.href = "/login";
    }
  };

  return (
    <nav className={navbarStyles.nav}>
      <div
        className={navbarStyles.decorativePattern}
        style={{
          backgroundImage: navbarStyles.decorativePatternBackground,
        }}
      ></div>

      <div className={navbarStyles.bubble1}></div>
      <div className={navbarStyles.bubble2}></div>
      <div className={navbarStyles.bubble3}></div>

      <div className={navbarStyles.container}>
        {}
        <div className={navbarStyles.logoContainer}>
          <Link to="/" className={navbarStyles.logoButton}>
            <div className={navbarStyles.logoInner}>
              <img
                src={
                  logoSrc ||
                  "https://yt3.googleusercontent.com/eD5QJD-9uS--ekQcA-kDTCu1ZO4d7d7BTKLIVH-EySZtDVw3JZcc-bHHDOMvxys92F7rD8Kgfg=s900-c-k-c0x00ffffff-no-rj"
                }
                alt="QuizMaster logo"
                className={navbarStyles.logoImage}
              />
            </div>
          </Link>
        </div>

        {}
        <div className={navbarStyles.titleContainer}>
          <div className={navbarStyles.titleBackground}>
            <h1 className={navbarStyles.titleText}>
              Tech Quiz Application
            </h1>
          </div>
        </div>

        {}
        <div className={navbarStyles.desktopButtonsContainer}>
          <div className={navbarStyles.spacer}></div>

          {}
          {loggedIn && isAdmin && (
            <NavLink
              to="/admin"
              className={navbarStyles.resultsButton}
            >
              <Shield className={navbarStyles.buttonIcon} />
              Admin
            </NavLink>
          )}

          {}
          <NavLink to="/result" className={navbarStyles.resultsButton}>
            <Award className={navbarStyles.buttonIcon} />
            My result
          </NavLink>

          {loggedIn ? (
            <button
              onClick={handleLogout}
              className={navbarStyles.logoutButton}
            >
              <LogOut className={navbarStyles.buttonIcon} />
              Logout
            </button>
          ) : (
            <NavLink to="/login" className={navbarStyles.loginButton}>
              <LogIn className={navbarStyles.buttonIcon} />
              Login
            </NavLink>
          )}
        </div>

        {}
        <div className={navbarStyles.mobileMenuContainer}>
          <button
            onClick={() => setMenuOpen((s) => !s)}
            className={navbarStyles.menuToggleButton}
          >
            {menuOpen ? (
              <X className={navbarStyles.menuIcon} />
            ) : (
              <Menu className={navbarStyles.menuIcon} />
            )}
          </button>

          {menuOpen && (
            <div className={navbarStyles.mobileMenuPanel}>
              <ul className={navbarStyles.mobileMenuList}>
                {loggedIn && isAdmin && (
                  <li>
                    <NavLink
                      to="/admin"
                      className={navbarStyles.mobileMenuItem}
                      onClick={() => setMenuOpen(false)}
                    >
                      <Shield className={navbarStyles.mobileMenuIcon} />
                      Admin
                    </NavLink>
                  </li>
                )}

                <li>
                  <NavLink
                    to="/result"
                    className={navbarStyles.mobileMenuItem}
                    onClick={() => setMenuOpen(false)}
                  >
                    <Award className={navbarStyles.mobileMenuIcon} />
                    My result
                  </NavLink>
                </li>

                {loggedIn ? (
                  <li>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className={navbarStyles.mobileMenuItem}
                    >
                      <LogOut className={navbarStyles.mobileMenuIcon} />
                      Logout
                    </button>
                  </li>
                ) : (
                  <li>
                    <NavLink
                      to="/login"
                      className={navbarStyles.mobileMenuItem}
                      onClick={() => setMenuOpen(false)}
                    >
                      <LogIn className={navbarStyles.mobileMenuIcon} />
                      Login
                    </NavLink>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>

      <style>{navbarStyles.animations}</style>
    </nav>
  );
}
