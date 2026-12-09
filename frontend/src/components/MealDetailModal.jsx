import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { useShopping } from "../context/ShoppingContext";
import { formatCurrency } from "../utils/formatCurrency";

const EXTRAS = [
  { name: "Extra cheese", price: 100 },
  { name: "Fries", price: 150 },
  { name: "House sauce", price: 50 },
];

export default function MealDetailModal() {
  const { activeMeal, addItem, closeMeal } = useShopping();
  const [spiceLevel, setSpiceLevel] = useState("Regular");
  const [extras, setExtras] = useState([]);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!activeMeal) return;
    setSpiceLevel("Regular");
    setExtras([]);
    setNotes("");
  }, [activeMeal]);

  useEffect(() => {
    if (!activeMeal) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [activeMeal]);

  if (!activeMeal) return null;

  const total = activeMeal.price + extras.reduce((sum, extra) => sum + extra.price, 0);

  function toggleExtra(extra) {
    setExtras((currentExtras) =>
      currentExtras.some((item) => item.name === extra.name)
        ? currentExtras.filter((item) => item.name !== extra.name)
        : [...currentExtras, extra],
    );
  }

  function submitCustomization(event) {
    event.preventDefault();
    addItem(activeMeal, { spiceLevel, extras, notes });
    closeMeal();
  }

  return (
    <div className="meal-modal-layer" onClick={closeMeal} role="presentation">
      <section
        className="meal-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="meal-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="icon-button meal-modal-close" type="button" onClick={closeMeal} aria-label="Close meal details">
          <X size={20} />
        </button>
        <img className="meal-modal-image" src={activeMeal.image} alt={activeMeal.name} />
        <form className="meal-modal-content" onSubmit={submitCustomization}>
          <p className="eyebrow">{activeMeal.restaurant}</p>
          <h2 id="meal-modal-title">{activeMeal.name}</h2>
          <p className="meal-modal-description">{activeMeal.description}</p>

          <fieldset className="option-fieldset">
            <legend>Choose your spice level</legend>
            <div className="spice-options">
              {["Mild", "Regular", "Hot"].map((level) => (
                <label className={`choice-chip${spiceLevel === level ? " selected" : ""}`} key={level}>
                  <input
                    type="radio"
                    name="spice"
                    value={level}
                    checked={spiceLevel === level}
                    onChange={() => setSpiceLevel(level)}
                  />
                  {level}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="option-fieldset">
            <legend>Add something extra</legend>
            <div className="extra-options">
              {EXTRAS.map((extra) => {
                const checked = extras.some((item) => item.name === extra.name);
                return (
                  <label className="extra-option" key={extra.name}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleExtra(extra)}
                    />
                    <span>{extra.name}</span>
                    <strong>+{formatCurrency(extra.price)}</strong>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <label className="notes-label">
            Special instructions
            <textarea
              maxLength={180}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Anything we should know?"
              value={notes}
            />
          </label>

          <button className="button button-primary modal-add-button" type="submit">
            <span>Add to bag</span>
            <strong>{formatCurrency(total)}</strong>
            <Plus size={17} />
          </button>
        </form>
      </section>
    </div>
  );
}
