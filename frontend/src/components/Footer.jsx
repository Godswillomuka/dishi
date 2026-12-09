
import {
  Users,
  Camera,
  Send,
  Play,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";

import "./Footer.css";

const quickLinks = [
  { name: "Home", to: "/" },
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
  { name: "Privacy Policy", href: "#privacy" },
  { name: "Terms & Conditions", href: "#terms" },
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
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                <Users />
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <Camera />
              </a>

              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
              >
                <Send />
              </a>

              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
              >
                <Play />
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
              <span>Kenya & Beyond</span>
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
