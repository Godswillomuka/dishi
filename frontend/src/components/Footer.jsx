
import {
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";

import "./Footer.css";

const quickLinks = [
  { name: "Restaurants", to: "/restaurants" },
  { name: "Menu", to: "/menu" },
  { name: "Deals", to: "/deals" },
  { name: "About Us", href: "#about" },
  { name: "Contact", href: "#contact" },
];

const supportLinks = [
  { name: "Help Center", href: "#help" },
  { name: "Track Order", to: "/orders" },
  { name: "FAQs", href: "#faqs" },
  { name: "Partner Restaurant", href: "mailto:hello@dishi.com?subject=Restaurant%20partnership" },
  { name: "Become a Rider", href: "mailto:hello@dishi.com?subject=Rider%20partnership" },
];

function Footer() {
  return (
    <footer className="dishi-footer" id="contact">
      <div className="footer-container">

        <div className="footer-grid">

          {/* Brand Section */}
          <div className="footer-brand">
            <a href="#home" className="footer-logo">
              Dishi<span>.</span>
            </a>

            <p className="footer-description">
              Discover great restaurants, explore delicious meals
              and enjoy convenient food delivery right to your door.
            </p>

            <div className="footer-socials">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                  <defs>
                    <linearGradient id="footer-instagram-gradient" x1="3" y1="21" x2="21" y2="3" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#ffdc80" />
                      <stop offset=".5" stopColor="#f77737" />
                      <stop offset="1" stopColor="#c13584" />
                    </linearGradient>
                  </defs>
                  <rect x="3" y="3" width="18" height="18" rx="5" stroke="url(#footer-instagram-gradient)" strokeWidth="2.3" />
                  <circle cx="12" cy="12" r="4" stroke="url(#footer-instagram-gradient)" strokeWidth="2.3" />
                  <circle cx="17.5" cy="6.7" r="1.2" fill="#c13584" />
                </svg>
              </a>

              <a
                href="https://www.tiktok.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M14.2 3h3.1c.3 2 1.6 3.4 3.7 3.9v3.3a9.3 9.3 0 0 1-3.7-1.1v6.3a6.2 6.2 0 1 1-6.2-6.2c.4 0 .8 0 1.2.1v3.4a2.9 2.9 0 1 0 1.9 2.7V3Z" fill="#25f4ee" transform="translate(-1 0)" />
                  <path d="M14.2 3h3.1c.3 2 1.6 3.4 3.7 3.9v3.3a9.3 9.3 0 0 1-3.7-1.1v6.3a6.2 6.2 0 1 1-6.2-6.2c.4 0 .8 0 1.2.1v3.4a2.9 2.9 0 1 0 1.9 2.7V3Z" fill="#fe2c55" transform="translate(1 0)" />
                  <path d="M14.2 3h3.1c.3 2 1.6 3.4 3.7 3.9v3.3a9.3 9.3 0 0 1-3.7-1.1v6.3a6.2 6.2 0 1 1-6.2-6.2c.4 0 .8 0 1.2.1v3.4a2.9 2.9 0 1 0 1.9 2.7V3Z" fill="#fff" />
                </svg>
              </a>

              <a
                href="https://www.reddit.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Reddit"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8">
                  <path d="M4.8 11.3c-.8-1-2.4-.5-2.4.8 0 1.1 1.1 1.8 2.3 1.6M19.2 11.3c.8-1 2.4-.5 2.4.8 0 1.1-1.1 1.8-2.3 1.6" />
                  <ellipse cx="12" cy="13.6" rx="7.5" ry="6.1" />
                  <circle cx="9.3" cy="12.8" r=".8" fill="currentColor" stroke="none" />
                  <circle cx="14.7" cy="12.8" r=".8" fill="currentColor" stroke="none" />
                  <path d="M9.3 16c1.5 1.2 3.9 1.2 5.4 0M14.5 7.5l1-4 3 1" />
                  <circle cx="19" cy="5.5" r="1.6" />
                </svg>
              </a>

              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z" fill="currentColor" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-column">
            <h3>Quick Links</h3>

            {quickLinks.map((link) => link.to ? (
              <Link to={link.to} key={link.name}>{link.name}</Link>
            ) : (
              <a href={link.href} key={link.name}>{link.name}</a>
            ))}
          </div>

          {/* Support */}
          <div className="footer-column">
            <h3>Customer Support</h3>

            {supportLinks.map((link) => link.to ? (
              <Link to={link.to} key={link.name}>{link.name}</Link>
            ) : (
              <a href={link.href} key={link.name}>{link.name}</a>
            ))}
          </div>

          {/* Contact Information */}
          <div className="footer-column footer-contact">
            <h3>Get In Touch</h3>

            <a href="mailto:hello@dishi.com" className="footer-contact-item">
              <Mail />
              <span>hello@dishi.com</span>
            </a>

            <a href="tel:+254700000000" className="footer-contact-item">
              <Phone />
              <span>+254 700 000 000</span>
            </a>

            <div className="footer-contact-item">
              <MapPin />
              <span>254 Kenya</span>
            </div>
          </div>

        </div>

        {/* Copyright */}
        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} Dishi. All rights reserved.
          </p>

          <div className="footer-legal">
            <a href="#privacy">Privacy Policy</a>
            <a href="#terms">Terms & Conditions</a>
          </div>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
