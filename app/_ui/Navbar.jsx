"use client";
import {
  faBars,
  faBed,
  faClose,
  faEnvelope,
  faHouse,
  faStar,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import fa_styles from "@fortawesome/fontawesome-svg-core/styles.css";
import { useState } from "react";
import { usePathname } from "next/navigation";
import GuestDropdown from "./GuestDropdown/GuestDropdown";
import LanguageSwitcher from "./LanguageSwitcher";

function Navbar({ user, signOutAction, dict, locale, errors }) {
  const [hideMenu, setHideMenu] = useState(true);
  const pathname = usePathname();
  const items = [
    {
      key: "contact",
      label: dict.contact,
      href: "/contact",
      icon: faEnvelope,
      active: pathname === "/contact",
    },
    {
      key: "home",
      label: dict.home,
      href: "/",
      icon: faHouse,
      active: pathname === "/",
    },
    {
      key: "reviews",
      label: dict.reviews,
      href: "/reviews",
      icon: faStar,
      active: pathname.startsWith("/reviews"),
    },
    {
      key: "rooms",
      label: dict.rooms,
      href: "/rooms",
      icon: faBed,
      active: pathname.includes("rooms"),
    },
    {
      key: "guestArea",
      label: dict.guestArea,
      href: "/signin",
      icon: faUser,
      active: pathname.includes("account") || pathname === "/signin",
    },
  ].sort((a, b) => a.label.localeCompare(b.label, locale));
  return (
    <header>
      <div className="container header-items">
        <h2>LOGO</h2>
        <nav className={`navbar ${hideMenu ? "hide-menu" : "show-menu"}`}>
          <ul>
            {items.map((item) => (
              <li key={item.key}>
                {item.key === "guestArea" && user ? (
                  <GuestDropdown user={user} signOutAction={signOutAction} dict={dict} />
                ) : (
                  <Link
                    className={item.active ? "active" : ""}
                    href={item.href}
                    onClick={() => setHideMenu(true)}
                  >
                    <FontAwesomeIcon icon={item.icon} aria-hidden="true" />
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <LanguageSwitcher locale={locale} label={dict.language} errorText={errors.languageChangeFailed} />
        <button
          onClick={() => setHideMenu(!hideMenu)}
          className="toggle-menu-button"
          aria-label={dict.toggleMenu}
        >
          <FontAwesomeIcon icon={hideMenu ? faBars : faClose} />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
