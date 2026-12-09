import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Bike, Check, Clock, CookingPot, House, MapPin } from "lucide-react";
import { useShopping } from "../context/ShoppingContext";
import { formatCurrency } from "../utils/formatCurrency";

const ORDER_STEPS = [
  { title: "Confirmed", detail: "The kitchen has received your order.", icon: Check },
  { title: "Preparing", detail: "Your meal is being made fresh.", icon: CookingPot },
  { title: "Rider picked up", detail: "Your rider is on the way to you.", icon: Bike },
  { title: "Delivered", detail: "Enjoy your meal!", icon: House },
];

export default function OrderTrackingPage() {
  const { id } = useParams();
  const { state: order } = useLocation();
  const { account, lastOrder } = useShopping();
  const currentOrder = order
    ?? (lastOrder?.id === id ? lastOrder : null)
    ?? account.orders.find((savedOrder) => savedOrder.id === id);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    setActiveStep(0);
    const timer = window.setInterval(() => {
      setActiveStep((currentStep) => Math.min(currentStep + 1, ORDER_STEPS.length - 1));
    }, 14000);
    return () => window.clearInterval(timer);
  }, [id]);

  const ActiveIcon = ORDER_STEPS[activeStep].icon;

  return (
    <main className="app-page tracking-page">
      <section className="tracking-header">
        <span className="tracking-success-icon"><Check size={24} /></span>
        <p className="eyebrow">ORDER {id}</p>
        <h1>Your order is on its way</h1>
        <p>We’ll keep you posted as your meal makes its way to you.</p>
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
            <span className="tracking-eta"><Clock size={15} /> 25 min</span>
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

        <aside className="tracking-panel tracking-order-summary">
          <p className="eyebrow">ORDER SUMMARY</p>
          <h2>{currentOrder?.items?.length ? "What’s cooking" : "Order placed"}</h2>
          {currentOrder?.items?.length ? (
            <div className="tracking-order-lines">
              {currentOrder.items.map((item) => (
                <div className="tracking-order-line" key={item.key}>
                  <span>{item.quantity} × {item.meal.name}</span>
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
                  : `Paid with ${currentOrder.payment === "wallet" ? "Dishi Wallet (demo)" : "Card (demo)"}`}
              </span>
              <strong>{formatCurrency(currentOrder.subtotal + currentOrder.deliveryFee)}</strong>
            </div>
          )}
          <Link className="button button-outline tracking-home-link" to="/restaurants">Explore more restaurants</Link>
        </aside>
      </div>
    </main>
  );
}
