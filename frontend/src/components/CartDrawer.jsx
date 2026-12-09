import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { useShopping } from "../context/useShopping";
import { getDeliveryFee } from "../utils/deliveryFee";
import { formatCurrency } from "../utils/formatCurrency";

function getUnitPrice(item) {
  return item.meal.price + item.extras.reduce((total, extra) => total + extra.price, 0);
}

export default function CartDrawer() {
  const { changeQuantity, closeCart, isCartOpen, items, removeItem } = useShopping();
  const subtotal = items.reduce((total, item) => total + getUnitPrice(item) * item.quantity, 0);
  const deliveryFee = getDeliveryFee(subtotal);

  useEffect(() => {
    if (!isCartOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  return (
    <div className="cart-drawer-layer" onClick={closeCart} role="presentation">
      <aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="cart-drawer-header">
          <div>
            <p className="eyebrow">YOUR BAG</p>
            <h2 id="cart-drawer-title">Ready when you are</h2>
          </div>
          <button className="icon-button" type="button" onClick={closeCart} aria-label="Close bag">
            <X size={20} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <span className="cart-empty-icon"><ShoppingCart size={26} /></span>
            <h3>Your bag is taking a break</h3>
            <p>Add a favourite meal and we’ll bring it right to you.</p>
            <Link className="button button-primary" to="/menu" onClick={closeCart}>Browse the menu</Link>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {items.map((item) => (
                <article className="cart-line" key={item.key}>
                  <img src={item.meal.image} alt="" />
                  <div className="cart-line-main">
                    <div className="cart-line-heading">
                      <div>
                        <h3>{item.meal.name}</h3>
                        <p>{item.meal.restaurant}</p>
                      </div>
                      <button
                        className="cart-remove"
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.meal.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    {item.extras.length > 0 && (
                      <p className="cart-line-extras">
                        Extras: {item.extras.map((extra) => extra.name).join(", ")}
                      </p>
                    )}
                    {item.notes && <p className="cart-line-extras">Note: {item.notes}</p>}
                    <div className="cart-line-footer">
                      <div className="quantity-control" aria-label={`Quantity ${item.quantity}`}>
                        <button
                          type="button"
                          aria-label={`Decrease ${item.meal.name} quantity`}
                          onClick={() => changeQuantity(item.key, -1)}
                        >
                          <Minus size={13} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase ${item.meal.name} quantity`}
                          onClick={() => changeQuantity(item.key, 1)}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <strong>{formatCurrency(getUnitPrice(item) * item.quantity)}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="cart-summary">
              <p><span>Subtotal</span><strong>{formatCurrency(subtotal)}</strong></p>
              <p><span>Delivery</span><strong>{deliveryFee ? formatCurrency(deliveryFee) : "Free"}</strong></p>
              <p className="cart-total"><span>Total</span><strong>{formatCurrency(subtotal + deliveryFee)}</strong></p>
              <Link className="button button-primary cart-checkout" to="/checkout" onClick={closeCart}>
                Proceed to checkout
              </Link>
              <button className="cart-continue" type="button" onClick={closeCart}>Keep browsing</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
