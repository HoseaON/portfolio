import { useState } from "react";
import { createRoot } from "react-dom/client";
import photos from "./photos";

type Dish = { id: keyof typeof photos; name: string; text: string; price: number };
type Cart = Partial<Record<Dish["id"], number>>;
type Step = "menu" | "cart" | "paid";

const dishes: Dish[] = [
  { id: "choma", name: "Nyama Choma (1kg)", text: "Grilled goat with kachumbari and ugali", price: 1800 },
  { id: "chicken", name: "Half Chicken Roast", text: "Flame-grilled with pilipili sauce", price: 1200 },
  { id: "steak", name: "Beef Steak Platter", text: "Kenyan beef with roasted vegetables", price: 2200 },
];
const FEE = 30;
const ksh = (n: number) => `KSh ${n.toLocaleString("en-KE")}`;

function App() {
  const [cart, setCart] = useState<Cart>({});
  const [step, setStep] = useState<Step>("menu");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  const chosen = dishes.filter((d) => cart[d.id]);
  const count = chosen.reduce((n, d) => n + cart[d.id]!, 0);
  const subtotal = chosen.reduce((n, d) => n + d.price * cart[d.id]!, 0);
  const total = subtotal + FEE;

  const change = (id: Dish["id"], by: number) =>
    setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + by) }));

  const pay = () => {
    if (!/^(?:\+?254|0)[17]\d{8}$/.test(phone.replace(/\s/g, ""))) {
      setError("Enter a Kenyan mobile number, such as 0712 345 678.");
      return;
    }
    setError("");
    setStep("paid");
  };

  const reset = () => { setCart({}); setPhone(""); setStep("menu"); };

  return (
    <main>
      <header>
        {step === "cart" && <button className="back" onClick={() => setStep("menu")}>← Menu</button>}
        <h1>{step === "menu" ? "Kula" : step === "cart" ? "My cart" : "Demo complete"}</h1>
        <p>Concept demo. No real orders or payments.</p>
      </header>

      {step === "menu" && (
        <>
          {dishes.map((d) => (
            <article key={d.id}>
              <img src={photos[d.id]} alt={d.name} />
              <div>
                <h2>{d.name}</h2>
                <p>{d.text}</p>
                <strong>{ksh(d.price)}</strong>
              </div>
              <Stepper qty={cart[d.id] ?? 0} name={d.name} onChange={(by) => change(d.id, by)} />
            </article>
          ))}
          <button className="primary" disabled={!count} onClick={() => setStep("cart")}>
            {count ? `View cart (${count}) · ${ksh(subtotal)}` : "Add a dish to start"}
          </button>
        </>
      )}

      {step === "cart" && (
        <>
          {chosen.map((d) => (
            <article key={d.id}>
              <img src={photos[d.id]} alt="" />
              <div>
                <h2>{d.name}</h2>
                <strong>{ksh(d.price * cart[d.id]!)}</strong>
              </div>
              <Stepper qty={cart[d.id]!} name={d.name} onChange={(by) => change(d.id, by)} />
            </article>
          ))}
          {count === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            <>
              <dl>
                <dt>Subtotal</dt><dd>{ksh(subtotal)}</dd>
                <dt>Delivery</dt><dd>Free</dd>
                <dt>Platform fee</dt><dd>{ksh(FEE)}</dd>
                <dt><b>Total</b></dt><dd><b>{ksh(total)}</b></dd>
              </dl>
              <label htmlFor="phone">M-Pesa number (demo, nothing is sent)</label>
              <input id="phone" type="tel" inputMode="tel" placeholder="0712 345 678" value={phone}
                onChange={(e) => setPhone(e.target.value)} />
              {error && <p role="alert" className="error">{error}</p>}
              <button className="primary dark" onClick={pay}>Pay with M-Pesa · {ksh(total)}</button>
            </>
          )}
        </>
      )}

      {step === "paid" && (
        <section>
          <p>This is where an M-Pesa prompt for {ksh(total)} would appear on your phone. No money has moved.</p>
          <button className="primary" onClick={reset}>Start again</button>
        </section>
      )}
    </main>
  );
}

function Stepper({ qty, name, onChange }: { qty: number; name: string; onChange: (by: number) => void }) {
  return (
    <span className="stepper">
      {qty > 0 && <><button aria-label={`Remove one ${name}`} onClick={() => onChange(-1)}>−</button><b>{qty}</b></>}
      <button aria-label={`Add one ${name}`} onClick={() => onChange(1)}>+</button>
    </span>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
