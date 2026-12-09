import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Bike, Check, Clock, CookingPot, House, MapPin, Star } from "lucide-react";
import { useShopping } from "../context/useShopping";
import { formatCurrency } from "../utils/formatCurrency";

const ORDER_STEPS = [
  { status: "confirmed", title: "Confirmed", detail: "The kitchen has received your order.", icon: Check },
  { status: "preparing", title: "Preparing", detail: "Your meal is being made fresh.", icon: CookingPot },
  { status: "picked-up", title: "Rider picked up", detail: "Your rider is on the way to you.", icon: Bike },
  { status: "delivered", title: "Delivered", detail: "Enjoy your meal!", icon: House },
];

export default function OrderTrackingPage() {
  const { id } = useParams();
  const location = useLocation();
  const { account, addReview, dismissOrderReview, lastOrder, notify } = useShopping();
  const navigationOrder = location.state?.order ?? location.state;
  const currentOrder = account.orders.find((savedOrder) => savedOrder.id === id)
    ?? (lastOrder?.id === id ? lastOrder : null)
    ?? (navigationOrder?.id === id ? navigationOrder : null);
  const activeStep = Math.max(
    0,
    ORDER_STEPS.findIndex((step) => step.status === (currentOrder?.status ?? "confirmed")),
  );
  const reviewPending = currentOrder?.status === "delivered"
    && !currentOrder.reviewPromptDismissed
    && !(account.reviewedOrderIds ?? []).includes(id);
  const isReviewPromptOpen = Boolean(reviewPending);
  const [reviewDraft, setReviewDraft] = useState(() => ({ orderId: id, rating: 0, comment: "" }));
  const activeReviewDraft = reviewDraft.orderId === id
    ? reviewDraft
    : { orderId: id, rating: 0, comment: "" };
  const reviewRating = activeReviewDraft.rating;
  const reviewComment = activeReviewDraft.comment;

  const ActiveIcon = ORDER_STEPS[activeStep].icon;

  function updateReviewDraft(changes) {
    setReviewDraft((currentDraft) => ({
      orderId: id,
      rating: currentDraft.orderId === id ? currentDraft.rating : 0,
      comment: currentDraft.orderId === id ? currentDraft.comment : "",
      ...changes,
    }));
  }

  function closeReviewPrompt() {
    dismissOrderReview(id);
  }

  function submitReview(event) {
    event.preventDefault();
    const result = addReview({ orderId: id, rating: reviewRating, comment: reviewComment });
    if (!result.success) {
      notify(result.reason === "review-already-submitted"
        ? "You have already reviewed this order."
        : "We could not save your rating. Please try again.");
      return;
    }

    notify("Thanks for sharing your feedback.");
    closeReviewPrompt();
  }

  return (
    <main className="app-page tracking-page">
      <section className="tracking-header">
        <span className="tracking-success-icon"><Check size={24} /></span>
        <p className="eyebrow">ORDER {id}</p>
        <h1>{activeStep === ORDER_STEPS.length - 1 ? "Your order has arrived" : "Your order is on its way"}</h1>
        <p>{activeStep === ORDER_STEPS.length - 1
          ? "Enjoy your meal. We hope to serve you again soon."
          : "We’ll keep you posted as your meal makes its way to you."}</p>
      </section>

      <div className="tracking-layout">
        <section className="tracking-panel">
          <div className="tracking-current-status">
            <span className="tracking-status-icon"><ActiveIcon size={22} /></span>
            <div>
              <p className="eyebrow">CURRENT STATUS</p>
              <h2>{ORDER_STEPS[activeStep].title}</h2>
              <p>{ORDER_STEPS[activeStep].detail}</p>
            </div>
            <span className="tracking-eta">
              <Clock size={15} /> {activeStep === ORDER_STEPS.length - 1 ? "Delivered" : "25 min"}
            </span>
          </div>

          <ol className="order-timeline">
            {ORDER_STEPS.map((step, index) => {
              const StepIcon = step.icon;
              const complete = index < activeStep;
              const current = index === activeStep;
              return (
                <li className={`${complete ? "complete " : ""}${current ? "current" : ""}`} key={step.title}>
                  <span className="timeline-icon"><StepIcon size={17} /></span>
                  <div><strong>{step.title}</strong><p>{step.detail}</p></div>
                  {complete && <Check size={16} className="timeline-check" />}
                </li>
              );
            })}
          </ol>
          <p className="tracking-demo-note">Live updates are simulated for this frontend preview.</p>
        </section>

        <div className="tracking-sidebar">
          <aside className="tracking-panel tracking-order-summary">
            <p className="eyebrow">ORDER SUMMARY</p>
            <h2>{currentOrder?.items?.length ? "What’s cooking" : "Order placed"}</h2>
            {currentOrder?.items?.length ? (
              <div className="tracking-order-lines">
                {currentOrder.items.map((item) => (
                  <div className="tracking-order-line" key={item.key}>
                    <div className="tracking-item-description">
                      <span>{item.quantity} × {item.meal.name}</span>
                      {item.meal.restaurant && <small>From {item.meal.restaurant}</small>}
                    </div>
                    <strong>{formatCurrency(
                      (item.meal.price + item.extras.reduce((sum, extra) => sum + extra.price, 0)) * item.quantity,
                    )}</strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="tracking-summary-copy">Your order reference is ready. Keep it handy if you contact support.</p>
            )}
            {currentOrder?.address && (
              <div className="tracking-address">
                <MapPin size={16} />
                <div><small>Delivering to</small><strong>{currentOrder.address}</strong></div>
              </div>
            )}
            {currentOrder && (
              <div className="tracking-total">
                <span>
                  {currentOrder.payment === "cash"
                    ? "Pay on delivery"
                    : currentOrder.payment === "wallet"
                      ? "Paid with Dishi Wallet (demo)"
                      : "Card selected (demo; not charged)"}
                </span>
                <strong>{formatCurrency(currentOrder.subtotal + currentOrder.deliveryFee)}</strong>
              </div>
            )}
            <Link className="button button-outline tracking-home-link" to="/restaurants">Explore more restaurants</Link>
          </aside>
          {isReviewPromptOpen && currentOrder && (
            <section
              aria-labelledby="review-prompt-title"
              className="tracking-panel tracking-review-panel"
            >
              <p className="eyebrow">ORDER DELIVERED</p>
              <h2 id="review-prompt-title">How was your Dishi order?</h2>
              <p className="tracking-review-copy">
                Your rating is helpful to other customers. Leaving a comment is optional.
              </p>
              <form onSubmit={submitReview}>
                <div aria-label="Rate your order" className="review-rating">
                  {Array.from({ length: 5 }, (_, index) => {
                    const rating = index + 1;
                    return (
                      <button
                        aria-label={`${rating} star${rating === 1 ? "" : "s"}`}
                        aria-pressed={reviewRating === rating}
                        className={rating <= reviewRating ? "selected" : ""}
                        key={rating}
                        onClick={() => updateReviewDraft({ rating })}
                        type="button"
                      >
                        <Star size={30} />
                      </button>
                    );
                  })}
                </div>
                <label className="review-comment">
                  Feedback <span>(optional)</span>
                  <textarea
                    maxLength={500}
                    onChange={(event) => updateReviewDraft({ comment: event.target.value })}
                    placeholder="What did you enjoy?"
                    value={reviewComment}
                  />
                </label>
                <div className="review-prompt-actions">
                  <button className="button button-outline" onClick={closeReviewPrompt} type="button">
                    Cancel
                  </button>
                  <button className="button button-primary" disabled={reviewRating === 0} type="submit">
                    Submit rating
                  </button>
                </div>
              </form>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
