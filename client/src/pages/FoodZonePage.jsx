import { useEffect, useState } from 'react';
import {
  UtensilsCrossed,
  MapPin,
  Clock,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Sparkles,
  CheckCircle2,
  Flame,
  Info,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import PaymentModal from '../components/PaymentModal';

const FOOD_CATEGORIES = [
  'All',
  'South Indian Foods',
  'Fast Foods',
  'Snacks',
  'Beverages',
  'Special Foods',
];

export default function FoodZonePage() {
  const { user, showToast } = useAuth();
  const navigate = useNavigate();

  const [stalls, setStalls] = useState([]);
  const [items, setItems] = useState([]);
  const [arrangements, setArrangements] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [category, setCategory] = useState('All');
  const [dietFilter, setDietFilter] = useState('All');
  const [cart, setCart] = useState([]);
  const [pickupTime, setPickupTime] = useState('01:00 PM');
  const [customerPhone, setCustomerPhone] = useState(user?.mobile || '');
  const [pendingFoodOrder, setPendingFoodOrder] = useState(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  const loadFoodData = () => {
    apiFetch('/api/food/stalls').then((r) => setStalls(r.stalls || [])).catch(() => {});
    apiFetch('/api/food/items').then((r) => setItems(r.items || [])).catch(() => {});
    apiFetch('/api/food/arrangements').then((r) => setArrangements(r.arrangements || [])).catch(() => {});
    if (user) {
      apiFetch('/api/food/orders/my').then((r) => setMyOrders(r.orders || [])).catch(() => {});
    }
  };

  useEffect(() => {
    loadFoodData();
  }, [user]);

  useEffect(() => {
    if (user?.mobile && !customerPhone) setCustomerPhone(user.mobile);
  }, [user]);

  const addToCart = (item) => {
    if (item.availability_status === 'Sold Out') {
      showToast(`${item.name} is currently Sold Out.`, 'error');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) => (c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    showToast(`Added ${item.name} to pre-order tray!`);
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const cartTotal = cart.reduce((acc, c) => acc + c.price * c.quantity, 0);

  const handleCheckoutFood = async () => {
    if (!user) {
      showToast('Please log in to place a food pre-order.', 'info');
      navigate('/auth');
      return;
    }
    if (cart.length === 0) return;

    setSubmittingOrder(true);
    try {
      const res = await apiFetch('/api/food/orders', {
        method: 'POST',
        body: {
          items: cart.map((c) => ({ item_id: c.id, quantity: c.quantity })),
          pickup_time: pickupTime,
          customer_name: user.full_name,
          customer_phone: customerPhone || user.mobile || '9876543210',
        },
      });
      setPendingFoodOrder(res.order);
      setCart([]);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const filteredItems = items.filter((item) => {
    if (category !== 'All' && item.category !== category) return false;
    if (dietFilter !== 'All' && item.diet_type !== dietFilter) return false;
    return true;
  });

  const todaysSpecials = items.filter((i) => i.is_todays_special);
  const bestSellers = items.filter((i) => i.is_best_seller);
  const comboOffers = items.filter((i) => i.is_combo);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* HERO BANNER */}
      <div className="relative rounded-3xl overflow-hidden border border-white/20 shadow-2xl">
        <img
          src="/images/banners/banner-food.jpg"
          alt="FESTOBER Food Court"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A082E]/95 via-[#3B0A45]/85 to-[#9A3412]/80" />
        <div className="relative z-10 p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black uppercase">
              <UtensilsCrossed className="w-3.5 h-3.5" /> Kingston Food Carnival · Zones A–E
            </span>
            <h1 className="font-display font-black text-3xl sm:text-5xl text-white">
              FESTOBER Food Zone &amp; Pre-Order Court
            </h1>
            <p className="text-sm sm:text-base text-slate-200">
              Enjoy freshly cooked South Indian classics, sizzling Fast Foods, crisp Snacks, chilled
              Beverages, and Royal BBQ specials across 5 vibrant campus food zones.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-4 bg-black/40 border-amber-300/30 text-xs space-y-1.5 shrink-0">
            <div className="font-extrabold text-amber-300 uppercase tracking-wider">Food Court Timings</div>
            <div className="text-white font-bold">08:00 AM – 10:30 PM (All 3 Festival Days)</div>
            <div className="text-emerald-300 font-semibold">✓ Live Availability: All 5 Zones Open &amp; Serving</div>
          </div>
        </div>
      </div>

      {/* FOOD STALL MAP / ZONES */}
      <section className="space-y-4">
        <h2 className="font-display font-black text-2xl text-white flex items-center gap-2">
          <MapPin className="w-5 h-5 text-pink-400" /> Campus Food Stall Map &amp; Zones
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {stalls.map((st) => (
            <div key={st.id} className="glass-card rounded-2xl overflow-hidden border border-white/15 flex flex-col">
              <div className="h-28 relative">
                <img src={st.image_url} alt={st.name} className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/75 text-[10px] font-bold text-amber-300">
                  {st.category_focus}
                </span>
              </div>
              <div className="p-3.5 space-y-1.5 flex-1">
                <h3 className="font-display font-bold text-sm text-white">{st.name}</h3>
                <div className="text-[11px] text-pink-300 font-semibold flex items-center gap-1">
                  <MapPin className="w-3 h-3 shrink-0" /> {st.location_zone}
                </div>
                <div className="text-[11px] text-slate-300 flex items-center gap-1">
                  <Clock className="w-3 h-3 shrink-0" /> {st.timings}
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2 pt-1">{st.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* IMPORTANT ROLE-BASED MEAL ARRANGEMENTS (PAID VS COMPLIMENTARY) */}
      <section className="glass-card rounded-3xl p-6 sm:p-7 border border-amber-400/30 bg-gradient-to-br from-purple-950/60 to-amber-950/25 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
              <Info className="w-4 h-4" /> Transparent Meal Policy
            </span>
            <h2 className="font-display font-black text-2xl text-white mt-1">
              Meal Arrangements by Festival Role (Paid vs Complimentary)
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {arrangements.map((arr) => (
            <div key={arr.id} className="p-4 rounded-2xl bg-black/35 border border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-white">{arr.role_group}</h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                    arr.is_complimentary
                      ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                      : 'bg-orange-500/25 text-amber-300 border border-amber-400/40'
                  }`}
                >
                  {arr.is_complimentary ? 'COMPLIMENTARY' : 'PAID'}
                </span>
              </div>
              <div className="text-xs font-bold text-pink-300">{arr.pricing_note}</div>
              <div className="text-xs text-slate-300">
                <strong>Venue:</strong> {arr.serving_venue} · <strong>Hours:</strong> {arr.timings}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{arr.details}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HIGHLIGHTS STRIP: TODAY'S SPECIAL, BEST SELLERS, COMBOS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-card rounded-2xl p-4 border-pink-500/30">
          <div className="text-xs font-black uppercase text-pink-400 flex items-center gap-1.5 mb-2">
            <Sparkles className="w-4 h-4" /> Today’s Special Menu ({todaysSpecials.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {todaysSpecials.map((i) => (
              <button
                key={i.id}
                onClick={() => addToCart(i)}
                className="px-2.5 py-1 rounded-lg bg-pink-500/15 hover:bg-pink-500/30 border border-pink-400/30 text-xs font-semibold text-white"
              >
                {i.name} · ₹{i.price}
              </button>
            ))}
          </div>
        </div>
        <div className="glass-card rounded-2xl p-4 border-amber-500/30">
          <div className="text-xs font-black uppercase text-amber-300 flex items-center gap-1.5 mb-2">
            <Flame className="w-4 h-4" /> Best-Selling Foods ({bestSellers.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {bestSellers.slice(0, 6).map((i) => (
              <button
                key={i.id}
                onClick={() => addToCart(i)}
                className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/30 text-xs font-semibold text-white"
              >
                {i.name} · ₹{i.price}
              </button>
            ))}
          </div>
        </div>
        <div className="glass-card rounded-2xl p-4 border-purple-500/30">
          <div className="text-xs font-black uppercase text-purple-300 flex items-center gap-1.5 mb-2">
            <CheckCircle2 className="w-4 h-4" /> Festival Combo Picks ({comboOffers.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {comboOffers.map((i) => (
              <button
                key={i.id}
                onClick={() => addToCart(i)}
                className="px-2.5 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/30 text-xs font-semibold text-white"
              >
                {i.name} · ₹{i.price}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* MENU + PRE-ORDER CART GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {FOOD_CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                    category === c
                      ? 'bg-gradient-to-r from-orange-500 to-pink-600 text-white shadow-lg'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              {['All', 'Veg', 'Non-Veg'].map((d) => (
                <button
                  key={d}
                  onClick={() => setDietFilter(d)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    dietFilter === d
                      ? 'bg-emerald-500/30 border-emerald-400 text-white'
                      : 'bg-white/5 border-white/15 text-slate-300'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="glass-card rounded-3xl overflow-hidden border border-white/15 flex flex-col"
              >
                <div className="relative h-44">
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B071A] via-transparent to-transparent" />
                  <span
                    className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      item.diet_type === 'Veg'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    {item.diet_type}
                  </span>
                  <span
                    className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                      item.availability_status === 'Available'
                        ? 'bg-black/70 text-emerald-300'
                        : 'bg-rose-900 text-rose-200'
                    }`}
                  >
                    {item.availability_status}
                  </span>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-300 bg-black/65 px-2.5 py-1 rounded-lg">
                      {item.category}
                    </span>
                    <span className="font-display font-black text-lg text-yellow-300 bg-black/75 px-3 py-0.5 rounded-lg">
                      ₹{item.price}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-display font-bold text-lg text-white">{item.name}</h3>
                    <p className="text-xs text-slate-300 mt-1">{item.description}</p>
                    <div className="text-[11px] text-pink-300 font-semibold mt-2">
                      Stall: {item.stall_name} ({item.stall_location})
                    </div>
                  </div>
                  <button
                    disabled={item.availability_status === 'Sold Out'}
                    onClick={() => addToCart(item)}
                    className="w-full py-2.5 rounded-xl fest-btn-primary text-xs font-extrabold text-white flex items-center justify-center gap-1.5 disabled:opacity-45"
                  >
                    <Plus className="w-4 h-4" /> Add to Pre-Order
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* PRE-ORDER TRAY & ORDER HISTORY */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="glass-card rounded-3xl p-5 border border-pink-400/30 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-black text-xl text-white flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-yellow-300" /> Food Pre-Order
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-pink-600 text-xs font-bold">
                {cart.reduce((s, c) => s + c.quantity, 0)} items
              </span>
            </div>

            {cart.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                Add dishes from the Food Zone menu to pre-order for quick campus pickup.
              </p>
            ) : (
              <div className="space-y-3">
                <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                  {cart.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-white truncate">{c.name}</div>
                        <div className="text-amber-300">₹{c.price * c.quantity}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => updateQty(c.id, -1)}
                          className="p-1 rounded-lg bg-white/10 hover:bg-white/20"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-bold w-5 text-center">{c.quantity}</span>
                        <button
                          onClick={() => updateQty(c.id, 1)}
                          className="p-1 rounded-lg bg-white/10 hover:bg-white/20"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => updateQty(c.id, -c.quantity)}
                          className="p-1 rounded-lg bg-rose-500/20 text-rose-300 ml-1"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Pickup Slot
                    </label>
                    <select
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl bg-[#160F30] border border-white/15 text-xs text-white"
                    >
                      <option>10:30 AM</option>
                      <option>01:00 PM</option>
                      <option>04:30 PM</option>
                      <option>07:30 PM</option>
                      <option>09:00 PM</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Mobile No.
                    </label>
                    <input
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full px-2.5 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 text-sm font-black">
                  <span>Total Amount</span>
                  <span className="text-xl text-yellow-300">₹{cartTotal}</span>
                </div>

                <button
                  disabled={submittingOrder}
                  onClick={handleCheckoutFood}
                  className="w-full py-3 rounded-xl fest-btn-primary text-xs font-extrabold text-white"
                >
                  {submittingOrder ? 'Creating Order...' : 'Place Pre-Order & Pay'}
                </button>
              </div>
            )}
          </div>

          {user && myOrders.length > 0 && (
            <div className="glass-card rounded-3xl p-5 space-y-3">
              <h4 className="font-display font-bold text-sm text-amber-300">Your Recent Food Pre-Orders</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {myOrders.map((o) => (
                  <div key={o.id} className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs space-y-1">
                    <div className="flex items-center justify-between font-bold">
                      <span className="font-mono text-pink-300">{o.order_code}</span>
                      <span
                        className={
                          o.payment_status === 'Paid' ? 'text-emerald-300' : 'text-amber-300'
                        }
                      >
                        {o.payment_status} · ₹{o.total_amount}
                      </span>
                    </div>
                    <div className="text-slate-300">Pickup: {o.pickup_time}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {pendingFoodOrder && (
        <PaymentModal
          isOpen={true}
          onClose={() => {
            setPendingFoodOrder(null);
            loadFoodData();
          }}
          foodOrderId={pendingFoodOrder.id}
          title={`Food Pre-Order (Pickup ${pendingFoodOrder.pickup_time})`}
          referenceCode={pendingFoodOrder.order_code}
          amount={pendingFoodOrder.total_amount}
          onSuccess={loadFoodData}
        />
      )}
    </div>
  );
}
