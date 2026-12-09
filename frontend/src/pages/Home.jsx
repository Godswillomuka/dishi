import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bike,
  ChevronLeft,
  ChevronRight,
  Search,
  ShoppingBag,
  Star,
} from "lucide-react";
import { CATEGORIES, MEALS, RESTAURANTS } from "../data/catalog";
import { MealCard, RestaurantCard } from "../components/cards/Cards";
import { useShopping } from "../context/useShopping";
import "./Home.css";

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
  {
    name: "Brian Mwangi",
    quote: "Fresh food, friendly riders, and quick delivery every time.",
    avatar: "https://randomuser.me/api/portraits/men/75.jpg",
  },
  {
    name: "Amina Hassan",
    quote: "I love discovering new local restaurants through Dishi.",
    avatar: "https://randomuser.me/api/portraits/women/68.jpg",
  },
  {
    name: "Peter Njoroge",
    quote: "The ordering process is simple and the meals arrive hot.",
    avatar: "https://randomuser.me/api/portraits/men/61.jpg",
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
  const [testimonialPage, setTestimonialPage] = useState(0);
  const { account, reviews } = useShopping();
  const accountReviews = reviews.map((review) =>
    account && (
      review.identity === account.identity
      || (!review.identity && review.name === account.username)
    )
      ? {
        ...review,
        name: account.username,
        avatar: account.avatar || "/profile-avatar.svg",
      }
      : review,
  );
  const homeReviews = [...accountReviews, ...TESTIMONIALS].slice(0, 6);
  const visibleReviews = homeReviews.slice(testimonialPage * 3, testimonialPage * 3 + 3);

  return (
    <main className="home-page">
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
          <Link className="view-all" to="/menu">View all categories <ArrowRight size={15} /></Link>
        </div>

        <div className="category-grid">
          {CATEGORIES.slice(0, 8).map((cat) => (
            <Link className="category-card" key={cat.name} to={`/menu?category=${encodeURIComponent(cat.name)}`}>
              <span className="category-icon">
                <img src={cat.image} alt="" />
              </span>
              <span className="category-name">{cat.name}</span>
            </Link>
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
          <Link className="view-all" to="/menu">View all meals <ArrowRight size={15} /></Link>
        </div>

        <div className="meal-grid">
          {MEALS.slice(0, 4).map((meal) => <MealCard key={meal.id} meal={meal} />)}
        </div>
      </section>

      {/* ── Featured Restaurants ───────────────── */}
      <section className="section" id="restaurants">
        <div className="section-head">
          <div>
            <h2 className="section-title"><span className="dash" />Featured Restaurants</h2>
            <p className="section-sub">Top rated restaurants near you.</p>
          </div>
          <Link className="view-all" to="/restaurants">View all restaurants <ArrowRight size={15} /></Link>
        </div>

        <div className="restaurant-grid">
          {RESTAURANTS.slice(0, 3).map((restaurant) => (
            <RestaurantCard key={restaurant.slug} restaurant={restaurant} />
          ))}
        </div>
      </section>

      {/* ── How Dishi Works ────────────────────── */}
      <section className="section how-section">
        <div className="how-grid">
          <div className="how-intro">
            <h2 className="section-title">How Dishi Works</h2>
            <p>Getting your favourite food is easy!</p>
            <Link className="how-btn" to="/menu">
              Start Ordering <ArrowRight size={15} />
            </Link>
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
            <button
              aria-label="Previous customer reviews"
              onClick={() => setTestimonialPage((page) => (page === 0 ? 1 : 0))}
              type="button"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              aria-label="Next customer reviews"
              onClick={() => setTestimonialPage((page) => (page === 0 ? 1 : 0))}
              type="button"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="testimonial-grid">
          {visibleReviews.map((review) => (
            <article className="t-card" key={review.id ?? review.name}>
              <img src={review.avatar} alt={review.name} />
              <div>
                <p className="t-quote">“{review.quote || "Rated their Dishi order."}”</p>
                <p className="t-name">{review.name}</p>
                <div className="t-stars">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      className={index < (review.rating ?? 5) ? "star-filled" : ""}
                      key={index}
                      size={12}
                    />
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

      <section aria-labelledby="app-download-title" className="app-download-section">
        <div aria-hidden="true" className="app-preview-art">
          <div className="app-preview-phone">
            <div className="app-preview-island" />
            <div className="app-preview-screen">
              <div className="app-preview-status">
                <span>9:41</span>
                <span>●●●</span>
              </div>
              <div className="app-preview-brand">
                <strong>Dishi<span>.</span></strong>
                <small>Nairobi, Kenya</small>
              </div>
              <div className="app-preview-search">
                <Search size={11} />
                <span>What are you craving?</span>
              </div>
              <div className="app-preview-meal">
                <img
                  src="https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=400&q=80"
                  alt=""
                />
                <div>
                  <small>POPULAR NEAR YOU</small>
                  <strong>Classic Burger</strong>
                  <span>KSh 850 · 20–30 min</span>
                </div>
              </div>
              <div className="app-preview-categories">
                <span>Burgers</span>
                <span>Pizza</span>
                <span>Chicken</span>
              </div>
            </div>
          </div>
        </div>

        <div className="app-download-copy">
          <span className="app-download-eyebrow">Dishi, wherever you are</span>
          <h2 id="app-download-title">Your next great meal is one tap away.</h2>
          <p>We’re getting the Dishi app ready for Android and iPhone. App store links will be available when it launches.</p>

          <div className="app-store-badges">
            <div aria-label="Google Play app coming soon" className="app-store-badge">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M6 8.5a6 6 0 0 1 12 0H6Z" fill="#a4c639" />
                <path d="M8 3.1 6.8 1.5M16 3.1l1.2-1.6" stroke="#a4c639" strokeLinecap="round" strokeWidth="1.5" />
                <circle cx="9.5" cy="5.6" r=".6" fill="#141414" />
                <circle cx="14.5" cy="5.6" r=".6" fill="#141414" />
                <rect x="6" y="9" width="12" height="8" rx="1.5" fill="#a4c639" />
                <rect x="3.5" y="10" width="2" height="6" rx="1" fill="#a4c639" />
                <rect x="18.5" y="10" width="2" height="6" rx="1" fill="#a4c639" />
                <rect x="8" y="16" width="2" height="5" rx="1" fill="#a4c639" />
                <rect x="14" y="16" width="2" height="5" rx="1" fill="#a4c639" />
              </svg>
              <span>
                <small>COMING SOON</small>
                <strong>Google Play</strong>
              </span>
            </div>
            <div aria-label="Apple App Store app coming soon" className="app-store-badge">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M18.7 12.5c0-2.2 1.8-3.3 1.9-3.4-1-1.6-2.7-1.8-3.3-1.8-1.4-.2-2.7.8-3.4.8-.7 0-1.8-.8-3-.8-1.5 0-2.9.9-3.7 2.2-1.6 2.7-.4 6.6 1.1 8.8.8 1.1 1.6 2.3 2.7 2.3 1.1 0 1.5-.7 2.9-.7 1.3 0 1.7.7 2.8.7 1.2 0 1.9-1.1 2.6-2.2.9-1.3 1.2-2.6 1.2-2.6-.1 0-2.3-.9-2.3-3.3Zm-2.2-8c.6-.8 1-1.8.9-2.9-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.8-.9 2.8 1 .1 2-.5 2.7-1.3Z" fill="#141414" />
              </svg>
              <span>
                <small>COMING SOON</small>
                <strong>App Store</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}