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

    </main>
  );
}