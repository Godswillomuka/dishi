import { useState } from "react";
import {
  ArrowRight,
  Bike,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  MapPin,
  Plus,
  Search,
  ShoppingBag,
  Star,
} from "lucide-react";
import "./Home.css";

const NAV_LINKS = ["Home", "Restaurants", "Menu", "About", "Contact"];

const CATEGORIES = [
  { name: "Burgers", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=240&q=80" },
  { name: "Pizza", image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=240&q=80" },
  { name: "Chicken", image: "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=240&q=80" },
  { name: "African", image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=240&q=80" },
  { name: "Seafood", image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=240&q=80" },
  { name: "Salads", image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=240&q=80" },
  { name: "Drinks", image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=240&q=80" },
  { name: "Desserts", image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=240&q=80" },
];

const MEALS = [
  {
    name: "Classic Beef Burger",
    restaurant: "Burger House",
    price: "KSh 850",
    time: "20–30 min",
    rating: "4.8",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Margherita Pizza",
    restaurant: "Pizza Corner",
    price: "KSh 1,200",
    time: "25–35 min",
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Crispy Fried Chicken",
    restaurant: "Chicken Spot",
    price: "KSh 750",
    time: "15–25 min",
    rating: "4.7",
    image: "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Healthy Bowl",
    restaurant: "Green Kitchen",
    price: "KSh 950",
    time: "15–25 min",
    rating: "4.8",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80",
  },
];

const RESTAURANTS = [
  {
    name: "The Burger House",
    cuisine: "Burgers • Fast Food",
    rating: "4.8",
    reviews: "5k+ reviews",
    time: "20–30 min",
    logo: "🍔",
    logoBg: "#161616",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Pizza Corner",
    cuisine: "Pizza • Italian",
    rating: "4.7",
    reviews: "4k+ reviews",
    time: "25–35 min",
    logo: "🍕",
    logoBg: "#7f1d1d",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Green Kitchen",
    cuisine: "Healthy • Salads",
    rating: "4.8",
    reviews: "3k+ reviews",
    time: "15–25 min",
    logo: "🥗",
    logoBg: "#65a30d",
    image: "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=800&q=80",
  },
];

const STEPS = [
  {
    num: 1,
    color: "#84cc16",
    icon: <Search size={22} strokeWidth={2} />,
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=85",
    title: "Find your food",
    text: "Explore restaurants and browse delicious meals.",
  },
  {
    num: 2,
    color: "#ec4899",
    icon: <ShoppingBag size={22} strokeWidth={2} />,
    image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9?auto=format&fit=crop&w=700&q=85",
    title: "Place your order",
    text: "Add to cart and checkout securely.",
  },
  {
    num: 3,
    color: "#f97316",
    icon: <Bike size={22} strokeWidth={2} />,
    image: "https://images.unsplash.com/photo-1526367790999-0150786686a2?auto=format&fit=crop&w=700&q=85",
    title: "Enjoy delivery",
    text: "Sit back and enjoy your food.",
  },
];

const TESTIMONIALS = [
  {
    name: "Sarah Wanjiku",
    quote: "Dishi makes food ordering so easy! Fast delivery and great food.",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
  },
  {
    name: "Kevin Otieno",
    quote: "Amazing service. The food is always fresh and delicious.",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
  },
  {
    name: "Mary Kamau",
    quote: "My go-to app for great food. Highly recommended!",
    avatar: "https://randomuser.me/api/portraits/women/65.jpg",
  },
];

const AVATARS = [
  "https://randomuser.me/api/portraits/men/12.jpg",
  "https://randomuser.me/api/portraits/women/22.jpg",
  "https://randomuser.me/api/portraits/men/45.jpg",
  "https://randomuser.me/api/portraits/women/8.jpg",
];

export default function Home() {
  const [email, setEmail] = useState("");

  return (
    <main className="home-page">
      <header className="navbar">
        <a className="brand" href="#home">
          Dishi<span>.</span>
        </a>

        <nav className="nav-links" aria-label="Main navigation">
          {NAV_LINKS.map((link, i) => (
            <a key={link} href={`#${link.toLowerCase()}`} className={i === 0 ? "active" : ""}>
              {link}
            </a>
          ))}
        </nav>

        <div className="nav-tools">
          <label className="search-pill">
            <Search size={16} />
            <input type="text" placeholder="Search meals or restaurants..." aria-label="Search" />
          </label>

          <button className="cart-btn" aria-label="Shopping bag">
            <ShoppingBag size={20} />
            <span className="cart-badge">2</span>
          </button>

          <button className="btn-login" type="button">Login</button>
          <button className="btn-signup" type="button">Sign Up</button>
        </div>
      </header>

     
      <section className="hero" id="home">
        <div className="hero-copy">
          {/* <span className="hero-badge">🛵 Fast Delivery Across Kenya &amp; Beyond</span> */}

          <h1 className="hero-title">
            Delicious Food.
            <br />
            <span className="accent">Delivered to You.</span>
          </h1>

          <p className="hero-text">
            Discover amazing meals from top restaurants in your city. Fast. Fresh. Reliable.
          </p>

          <div className="location-box">
            <MapPin size={16} color="#65a30d" />
            <input type="text" placeholder="Enter your delivery location..." aria-label="Delivery location" />
            <button className="location-search" aria-label="Search location">
              <Search size={16} />
            </button>
          </div>

          <div className="social-proof">
            <div className="avatar-stack">
              {AVATARS.map((src) => (
                <img key={src} src={src} alt="Customer" />
              ))}
            </div>
            <span>+50k happy customers</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-blob" />
          <div className="hero-swoosh" />
          <div className="sparks" aria-hidden="true">
            <span /><span /><span />
          </div>

          <img
            className="hero-bowl"
            src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=90"
            alt="Grilled chicken salad bowl"
          />

          <div className="rating-card">
            <div className="rating-top">
              <Star size={15} className="star-filled" />
              <strong>4.8</strong>
              <span>(2k+ reviews)</span>
            </div>
            <div className="rating-bottom">
              <div className="avatar-stack small">
                {AVATARS.slice(0, 3).map((src) => (
                  <img key={src} src={src} alt="Reviewer" />
                ))}
              </div>
              <div>
                <strong>Excellent</strong>
                <p>service!</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories ─────────────────────────── */}
      <section className="section" id="menu">
        <div className="section-head">
          <div>
            <h2 className="section-title">Browse by Category</h2>
            <p className="section-sub">Find your favourite cuisine</p>
          </div>
          <a className="view-all" href="#menu">View all categories <ArrowRight size={15} /></a>
        </div>

        <div className="category-grid">
          {CATEGORIES.map((cat) => (
            <button className="category-card" key={cat.name} type="button">
              <span className="category-icon">
                <img src={cat.image} alt="" />
              </span>
              <span className="category-name">{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ── Popular Meals ──────────────────────── */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2 className="section-title">Popular Meals</h2>
            <p className="section-sub">Customer favourites, made fresh.</p>
          </div>
          <a className="view-all" href="#menu">View all meals <ArrowRight size={15} /></a>
        </div>

        <div className="meal-grid">
          {MEALS.map((meal) => (
            <article className="meal-card" key={meal.name}>
              <div className="meal-media">
                <img src={meal.image} alt={meal.name} />
                <span className="rating-pill">
                  <Star size={12} className="star-filled" /> {meal.rating}
                </span>
                <button className="fav-btn" aria-label="Add to favourites">
                  <Heart size={15} />
                </button>
              </div>

              <div className="meal-body">
                <h3 className="meal-name">{meal.name}</h3>
                <p className="meal-restaurant">{meal.restaurant}</p>
                <p className="meal-price">{meal.price}</p>

                <div className="meal-foot">
                  <span className="meal-time">
                    <Clock size={13} /> {meal.time}
                  </span>
                  <button className="add-btn" aria-label={`Add ${meal.name} to cart`}>
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── Featured Restaurants ───────────────── */}
      <section className="section" id="restaurants">
        <div className="section-head">
          <div>
            <h2 className="section-title"><span className="dash" />Featured Restaurants</h2>
            <p className="section-sub">Top rated restaurants near you.</p>
          </div>
          <a className="view-all" href="#restaurants">View all restaurants <ArrowRight size={15} /></a>
        </div>

        <div className="restaurant-grid">
          {RESTAURANTS.map((r) => (
            <article className="restaurant-card" key={r.name}>
              <div className="restaurant-banner">
                <img src={r.image} alt={r.name} />
              </div>
              <div className="restaurant-body">
                <span className="restaurant-logo" style={{ background: r.logoBg }}>{r.logo}</span>
                <div className="restaurant-info">
                  <h3>{r.name}</h3>
                  <p className="restaurant-rating">
                    <Star size={13} className="star-filled" /> {r.rating}
                    <span>({r.reviews})</span>
                  </p>
                  <p className="restaurant-time">
                    <Clock size={13} /> {r.time}
                  </p>
                </div>
                <button className="chevron-btn" aria-label={`Open ${r.name}`}>
                  <ChevronRight size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── How Dishi Works ────────────────────── */}
      <section className="section how-section">
        <div className="how-grid">
          <div className="how-intro">
            <h2 className="section-title">How Dishi Works</h2>
            <p>Getting your favourite food is easy!</p>
            <button className="how-btn" type="button">
              Start Ordering <ArrowRight size={15} />
            </button>
          </div>

          <div className="steps">
            {STEPS.map((step, i) => (
              <div className="step" key={step.num}>
                <div className="step-image">
                  <img src={step.image} alt="" />
                  <span className="step-num" style={{ background: step.color }}>{step.num}</span>
                </div>
                <div className="step-content">
                  <span className="step-icon">{step.icon}</span>
                  <div>
                    <h4>{step.title}</h4>
                    <p>{step.text}</p>
                  </div>
                </div>
                {i < STEPS.length - 1 && (
                  <span className="step-arrow" aria-hidden="true">
                    <ChevronRight size={18} />
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ───────────────────────── */}
      <section className="section testimonial-section">
        <div className="section-head">
          <div>
            <h2 className="section-title">What Our Customers Say</h2>
            <p className="section-sub">Trusted by food lovers everywhere.</p>
          </div>
          <div className="carousel-arrows">
            <button aria-label="Previous"><ChevronLeft size={16} /></button>
            <button aria-label="Next"><ChevronRight size={16} /></button>
          </div>
        </div>

        <div className="testimonial-grid">
          {TESTIMONIALS.map((t) => (
            <article className="t-card" key={t.name}>
              <img src={t.avatar} alt={t.name} />
              <div>
                <p className="t-quote">“{t.quote}”</p>
                <p className="t-name">{t.name}</p>
                <div className="t-stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={12} className="star-filled" />
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── Newsletter ─────────────────────────── */}
      <section className="newsletter">
        <div className="newsletter-copy">
          <span className="newsletter-eyebrow">A little something delicious</span>
          <h3>Stay in the loop!</h3>
          <p>Get exclusive deals, new restaurant alerts and more.</p>
          <span className="newsletter-note">Fresh updates, no spam. Unsubscribe anytime.</span>
        </div>

        <form
          className="newsletter-form"
          onSubmit={(e) => {
            e.preventDefault();
            setEmail("");
          }}
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            aria-label="Email address"
          />
          <button className="subscribe-btn" type="submit">Subscribe</button>
        </form>

        <img
          className="newsletter-img"
          src="https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=600&q=80"
          alt="Burger and fries"
        />
      </section>

    </main>
  );
}