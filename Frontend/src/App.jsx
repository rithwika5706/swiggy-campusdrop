import { useMemo, useState, useEffect } from "react";
import {
  searchRestaurants,
  searchMenu,
  getCart,
  updateCartItem
} from "./api";
import {
  Search, MapPin, ChevronDown, ShoppingCart, UserRound, Menu, X,
  Star, Clock3, Plus, Minus, ArrowLeft, Utensils, Bike, ShieldCheck
} from "lucide-react";

const categories = [
  ["Biryani", "🍛"], ["Pizza", "🍕"], ["Burger", "🍔"], ["North Indian", "🥘"],
  ["Chinese", "🥡"], ["Cakes", "🎂"], ["Dosa", "🥞"], ["Rolls", "🌯"],
  ["Ice Cream", "🍨"], ["Healthy", "🥗"]
];

const restaurants = [
  { id: 1, name: "The Biryani Life", cuisine: "Biryani, Mughlai, North Indian", rating: "4.3", time: "25–30 min", price: "₹250 for two", offer: "50% OFF up to ₹100", image: "photo-1563379091339-03246963d96c", tag: "Bestseller" },
  { id: 2, name: "Pizza Paradise", cuisine: "Pizzas, Italian, Fast Food", rating: "4.1", time: "20–25 min", price: "₹300 for two", offer: "ITEMS AT ₹129", image: "photo-1513104890138-7c749659a591", tag: "Popular" },
  { id: 3, name: "Burger Barn", cuisine: "Burgers, American, Snacks", rating: "4.4", time: "20–25 min", price: "₹200 for two", offer: "FREE DELIVERY", image: "photo-1568901346375-23c9450c58cd", tag: "Top rated" },
  { id: 4, name: "Spice Route", cuisine: "South Indian, Indian, Thalis", rating: "4.2", time: "30–35 min", price: "₹180 for two", offer: "FLAT ₹75 OFF", image: "photo-1546833999-b9f581a1996d", tag: "Pure veg" },
  { id: 5, name: "Wok & Roll", cuisine: "Chinese, Asian, Momos", rating: "4.0", time: "25–30 min", price: "₹220 for two", offer: "20% OFF", image: "photo-1512058564366-18510be2db19", tag: "Trending" },
  { id: 6, name: "Sweet Truth", cuisine: "Desserts, Cakes, Bakery", rating: "4.5", time: "15–20 min", price: "₹250 for two", offer: "BUY 1 GET 1", image: "photo-1578985545062-69928b1d9587", tag: "Must try" }
];

const menuItems = [
  { id: 101, name: "Classic Veg Biryani", desc: "Fragrant basmati rice, garden vegetables and house spices.", price: 189, veg: true, image: "photo-1589302168068-964664d93dc0" },
  { id: 102, name: "Paneer Tikka Biryani", desc: "Smoky paneer tikka layered with aromatic biryani rice.", price: 229, veg: true, image: "photo-1633945274405-b6c8069047b0" },
  { id: 103, name: "Chicken Dum Biryani", desc: "Slow-cooked dum biryani with tender chicken and mint.", price: 279, veg: false, image: "photo-1563379091339-03246963d96c" },
  { id: 104, name: "Double Ka Meetha", desc: "A rich, traditional Hyderabadi bread pudding.", price: 99, veg: true, image: "photo-1606313564200-e75d5e30476c" }
];

const photo = (id, width = 700) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
let restaurantRequest = null;
function App() {
  const [menuItems, setMenuItems] = useState([]);
const [loadingMenu, setLoadingMenu] = useState(false);
const [menuError, setMenuError] = useState("");
  const [restaurants, setRestaurants] = useState([]);
const [loadingRestaurants, setLoadingRestaurants] = useState(true);
const [restaurantError, setRestaurantError] = useState("");
  const [location, setLocation] = useState("Hyderabad, Telangana");
  const [locationOpen, setLocationOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const cartItems = Object.values(cart);
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = subtotal > 0 ? 25 : 0;

  const filteredRestaurants = useMemo(() => restaurants.filter((r) => {
  const cuisine = r.cuisines?.join(", ") || "";

  const matchesSearch =
    `${r.name} ${cuisine}`.toLowerCase().includes(search.toLowerCase());

  const matchesCategory =
    activeCategory === "All" ||
    `${r.name} ${cuisine}`.toLowerCase().includes(activeCategory.toLowerCase());

  return matchesSearch && matchesCategory;
}), [restaurants, search, activeCategory]);

  const updateCart = async (item, delta) => {
  try {
    const updatedCart = await updateCartItem(item, delta);
    setCart(updatedCart);
  } catch (error) {
    console.error("Cart update error:", error);
    alert("Unable to update cart. Please try again.");
  }
};

  const openRestaurant = (restaurant) => {
    setSelectedRestaurant(restaurant);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goHome = () => {
    setSelectedRestaurant(null);
    setSearch("");
    setActiveCategory("All");
  };
  
  useEffect(() => {
  const fetchRestaurants = async () => {
    try {
      setLoadingRestaurants(true);
      setRestaurantError("");

      if (!restaurantRequest) {
        restaurantRequest = searchRestaurants(
          "food",
          30.3165,
          78.0322
        );
      }

      const data = await restaurantRequest;

      setRestaurants(
        data.filter((r) => r.availabilityStatus === "OPEN")
      );

    } catch (error) {
      setRestaurantError(error.message);
      restaurantRequest = null;
    } finally {
      setLoadingRestaurants(false);
    }
  };

  fetchRestaurants();
}, []);
useEffect(() => {
    if (!selectedRestaurant) return;

    const fetchMenu = async () => {
        try {
            setLoadingMenu(true);
            setMenuError("");
            setMenuItems([]);

            const data = await searchMenu(
                "food",
                30.3165,
                78.0322,
                selectedRestaurant.id
            );

            setMenuItems(data.items || []);
        } catch (error) {
            console.error("Menu API error:", error);
            setMenuError(error.message);
        } finally {
            setLoadingMenu(false);
        }
    };

    fetchMenu();
}, [selectedRestaurant]);

useEffect(() => {
  const loadCart = async () => {
    try {
      const data = await getCart();
      setCart(data);
    } catch (error) {
      console.error("Cart loading error:", error);
    }
  };

  loadCart();
}, []);
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 bg-white shadow-[0_2px_12px_rgba(40,44,63,.08)]">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-7">
            <button onClick={goHome} className="flex items-center gap-2" aria-label="Swiggy home">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-swiggy text-2xl font-black italic text-white">S</span>
              <span className="text-[25px] font-extrabold tracking-tight text-swiggy">swiggy</span>
            </button>
            <div className="relative hidden md:block">
              <button onClick={() => setLocationOpen(!locationOpen)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-orange-50">
                <MapPin size={19} className="text-swiggy" />
                <span className="max-w-[190px] truncate text-sm font-semibold">{location}</span>
                <ChevronDown size={16} className="text-muted" />
              </button>
              {locationOpen && <div className="absolute left-0 top-12 z-50 w-72 rounded-xl border border-line bg-white p-3 shadow-soft">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Choose your location</p>
                {["Hyderabad, Telangana", "Bengaluru, Karnataka", "Mumbai, Maharashtra", "Chennai, Tamil Nadu"].map((place) =>
                  <button key={place} onClick={() => { setLocation(place); setLocationOpen(false); }} className="block w-full rounded-lg px-3 py-2.5 text-left text-sm hover:bg-orange-50">{place}</button>
                )}
              </div>}
            </div>
          </div>

          <nav className="hidden items-center gap-8 md:flex">
            <a href="#offers" className="text-sm font-semibold text-ink hover:text-swiggy">Offers <span className="text-[10px] text-swiggy">NEW</span></a>
            <a href="#help" className="text-sm font-semibold text-ink hover:text-swiggy">Help</a>
            <button className="flex items-center gap-2 text-sm font-semibold text-ink hover:text-swiggy"><UserRound size={19}/> Sign In</button>
            <button onClick={() => setCartOpen(true)} className="relative flex items-center gap-2 text-sm font-semibold text-ink hover:text-swiggy">
              <ShoppingCart size={21}/><span>Cart</span>
              {cartCount > 0 && <span className="absolute -right-3 -top-3 grid h-5 min-w-5 place-items-center rounded-full bg-swiggy px-1 text-[10px] font-bold text-white">{cartCount}</span>}
            </button>
          </nav>
          <div className="flex items-center gap-4 md:hidden">
            <button onClick={() => setCartOpen(true)} className="relative text-ink"><ShoppingCart size={22}/>{cartCount > 0 && <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-swiggy px-1 text-[9px] text-white">{cartCount}</span>}</button>
            <button onClick={() => setMobileMenu(!mobileMenu)} className="text-ink"><Menu size={23}/></button>
          </div>
        </div>
        {mobileMenu && <div className="border-t border-line bg-white px-5 py-4 md:hidden">
          <button onClick={() => setLocationOpen(!locationOpen)} className="mb-3 flex items-center gap-2 text-sm font-semibold"><MapPin size={17} className="text-swiggy"/>{location}<ChevronDown size={15}/></button>
          {locationOpen && ["Hyderabad, Telangana", "Bengaluru, Karnataka", "Mumbai, Maharashtra"].map((p) => <button key={p} onClick={() => {setLocation(p);setLocationOpen(false);}} className="block py-2 pl-6 text-sm">{p}</button>)}
          <div className="flex gap-6 pt-2 text-sm font-semibold"><a href="#offers">Offers</a><a href="#help">Help</a><button>Sign In</button></div>
        </div>}
      </header>

      {selectedRestaurant ? (
        <RestaurantPage
    restaurant={selectedRestaurant}
    menuItems={menuItems}
    loadingMenu={loadingMenu}
    menuError={menuError}
    onBack={goHome}
    cart={cart}
    updateCart={updateCart}
    onCart={() => setCartOpen(true)}
    cartCount={cartCount}
/>
      ) : (
        <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <section className="relative mt-7 overflow-hidden rounded-[26px] bg-[#171a29] px-6 py-10 text-white sm:px-10 lg:px-14 lg:py-14">
            <div className="relative z-10 max-w-xl">
              <p className="mb-3 text-xs font-bold uppercase tracking-[.22em] text-orange-300">Good food. Good mood.</p>
              <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">Hungry? We've got<br className="hidden sm:block"/> you covered.</h1>
              <p className="mt-4 max-w-md text-sm leading-6 text-white/70 sm:text-base">Discover the best food from your favourite restaurants, delivered fresh to your doorstep.</p>
              <div className="mt-7 flex max-w-lg items-center rounded-xl bg-white p-1.5 shadow-lg">
                <Search size={20} className="ml-3 shrink-0 text-muted"/>
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search for dishes or restaurants..." className="min-w-0 flex-1 px-3 py-3 text-sm text-ink outline-none placeholder:text-gray-400"/>
                <button className="rounded-lg bg-swiggy px-4 py-3 text-sm font-bold text-white hover:bg-orange-600">Search</button>
              </div>
            </div>
            <div className="pointer-events-none absolute -right-12 -top-14 hidden h-[390px] w-[390px] rounded-full border-[44px] border-white/5 lg:block"/>
            <div className="pointer-events-none absolute -right-5 bottom-[-85px] hidden h-[360px] w-[360px] rounded-full bg-swiggy/20 lg:block"/>
            <div className="absolute right-20 top-1/2 hidden -translate-y-1/2 text-[180px] drop-shadow-2xl lg:block">🍔</div>
            <div className="absolute right-[310px] top-12 hidden text-5xl lg:block">🍟</div>
            <div className="absolute bottom-9 right-[340px] hidden text-5xl lg:block">🥤</div>
          </section>

          <section className="mt-10">
            <div className="mb-5 flex items-end justify-between">
              <div><p className="text-xs font-bold uppercase tracking-[.18em] text-swiggy">Explore</p><h2 className="mt-1 text-xl font-extrabold sm:text-2xl">What's on your mind?</h2></div>
              <span className="hidden text-xs text-muted sm:block">Pick your craving</span>
            </div>
            <div className="hide-scrollbar flex gap-5 overflow-x-auto pb-3">
              {categories.map(([name, emoji]) => <button key={name} onClick={() => setActiveCategory(activeCategory === name ? "All" : name)} className={`group flex min-w-[88px] flex-col items-center gap-2 rounded-xl p-2 transition ${activeCategory === name ? "bg-orange-50 ring-1 ring-orange-200" : "hover:bg-gray-50"}`}>
                <span className="grid h-[76px] w-[76px] place-items-center rounded-full bg-[#fff4e9] text-[38px] transition group-hover:-translate-y-1">{emoji}</span>
                <span className={`text-xs font-semibold ${activeCategory === name ? "text-swiggy" : "text-ink"}`}>{name}</span>
              </button>)}
            </div>
          </section>

          <section id="offers" className="mt-9">
            <div className="mb-5 flex items-end justify-between">
              <div><p className="text-xs font-bold uppercase tracking-[.18em] text-swiggy">Handpicked for you</p><h2 className="mt-1 text-xl font-extrabold sm:text-2xl">Top restaurants near you</h2></div>
              <span className="text-xs font-medium text-muted">{filteredRestaurants.length} places</span>
            </div>
            <div className="mb-5 flex flex-wrap gap-2">
              {["All", "Biryani", "Pizza", "Burger", "Chinese"].map((filter) => <button key={filter} onClick={() => setActiveCategory(filter)} className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${activeCategory === filter ? "border-swiggy bg-swiggy text-white" : "border-line text-muted hover:border-swiggy hover:text-swiggy"}`}>{filter}</button>)}
            </div>
            {filteredRestaurants.length ? <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRestaurants.map((r) => <button key={r.id} onClick={() => openRestaurant(r)} className="restaurant-card group min-w-0 rounded-2xl text-left">
                <div className="relative h-[190px] overflow-hidden rounded-2xl bg-gray-100">
                  <img src={r.imageUrl} alt={r.name} className="card-image h-full w-full object-cover"/>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"/>
                  <span className="absolute bottom-3 left-4 text-xs font-extrabold uppercase tracking-wide text-white">{r.distanceKm} km away</span>
                  <span className="absolute right-3 top-3 rounded-md bg-white/95 px-2 py-1 text-[10px] font-bold text-ink">{r.availabilityStatus}</span>
                </div>
                <div className="px-1 pt-3">
                  <h3 className="text-[17px] font-bold text-ink group-hover:text-swiggy">{r.name}</h3>
                  <div className="mt-1.5 flex items-center gap-2 text-xs font-semibold text-ink"><span className="flex items-center gap-1 rounded bg-green-700 px-1.5 py-1 text-white"><Star size={11} fill="white"/>{r.avgRating}</span><span>•</span><span className="flex items-center gap-1"><Clock3 size={13}/>{r.deliveryTimeRange}</span></div>
                  <p className="mt-2 truncate text-xs text-muted">{r.cuisines?.join(", ")}</p>
                  <p className="mt-1 text-xs text-muted">{r.costForTwo}</p>
                </div>
              </button>)}
            </div> : <div className="rounded-2xl bg-gray-50 py-14 text-center"><div className="text-4xl">🍽️</div><p className="mt-3 font-bold">No restaurants found</p><p className="mt-1 text-sm text-muted">Try another search or category.</p><button onClick={() => {setSearch("");setActiveCategory("All");}} className="mt-4 text-sm font-bold text-swiggy">Clear filters</button></div>}
          </section>
          <section className="mt-14 grid gap-4 rounded-2xl bg-[#fff7f0] p-6 sm:grid-cols-3 sm:p-8">
            <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-white text-swiggy"><Bike/></span><div><p className="text-sm font-bold">Fast delivery</p><p className="text-xs text-muted">At your doorstep, quick.</p></div></div>
            <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-white text-swiggy"><ShieldCheck/></span><div><p className="text-sm font-bold">Safe & secure</p><p className="text-xs text-muted">Quality you can count on.</p></div></div>
            <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-white text-swiggy"><Utensils/></span><div><p className="text-sm font-bold">Made for cravings</p><p className="text-xs text-muted">Something for every mood.</p></div></div>
          </section>
        </main>
      )}

      <footer id="help" className="bg-[#f1f1f6]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-extrabold text-swiggy"><span className="grid h-7 w-7 place-items-center rounded-lg bg-swiggy text-sm italic text-white">S</span><span className="text-base">swiggy</span></div>
          <p>© 2026 Swiggy UI concept. Made with a little extra spice.</p>
          <div className="flex gap-5"><a href="#offers" className="hover:text-swiggy">About</a><a href="#help" className="hover:text-swiggy">Contact</a><a href="#help" className="hover:text-swiggy">Privacy</a></div>
        </div>
      </footer>

      {cartOpen && <div className="fixed inset-0 z-50">
        <button aria-label="Close cart overlay" onClick={() => setCartOpen(false)} className="absolute inset-0 bg-black/40"/>
        <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-line px-6 py-5"><div><h2 className="text-xl font-extrabold">Your Cart</h2><p className="mt-1 text-xs text-muted">{cartCount} item{cartCount === 1 ? "" : "s"}</p></div><button onClick={() => setCartOpen(false)} className="rounded-full p-2 hover:bg-gray-100"><X/></button></div>
          {cartCount === 0 ? <div className="flex flex-1 flex-col items-center justify-center px-8 text-center"><div className="text-6xl">🛍️</div><h3 className="mt-5 text-lg font-bold">Your cart is empty</h3><p className="mt-2 text-sm text-muted">Good food is always a few clicks away.</p><button onClick={() => setCartOpen(false)} className="mt-6 rounded-lg bg-swiggy px-6 py-3 text-sm font-bold text-white">Explore restaurants</button></div> : <>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="mb-5 rounded-xl bg-green-50 p-3 text-xs font-semibold text-green-800">Yay! Your delicious picks are on their way to your basket.</div>
              {cartItems.map((item) => <div key={item.id} className="flex gap-3 border-b border-dashed border-line py-4">
                <div className="min-w-0 flex-1"><div className="mb-1 flex items-center gap-1"><span className={`h-2.5 w-2.5 border ${item.veg ? "border-green-700" : "border-red-600"} grid place-items-center`}><span className={`h-1 w-1 rounded-full ${item.veg ? "bg-green-700" : "bg-red-600"}`}/></span><p className="truncate text-sm font-bold">{item.name}</p></div><p className="text-sm text-muted">₹{item.price}</p></div>
                <div className="flex h-9 items-center rounded-lg border border-line"><button onClick={() => updateCart(item, -1)} className="px-2 text-swiggy"><Minus size={13}/></button><span className="w-5 text-center text-xs font-bold">{item.qty}</span><button onClick={() => updateCart(item, 1)} className="px-2 text-swiggy"><Plus size={13}/></button></div>
                <p className="w-14 text-right text-sm font-bold">₹{item.price * item.qty}</p>
              </div>)}
            </div>
            <div className="border-t border-line px-6 py-5">
              <div className="space-y-2 text-sm"><div className="flex justify-between text-muted"><span>Item total</span><span>₹{subtotal}</span></div><div className="flex justify-between text-muted"><span>Delivery fee</span><span>₹{deliveryFee}</span></div><div className="flex justify-between border-t border-dashed border-line pt-3 text-base font-extrabold"><span>To pay</span><span>₹{subtotal + deliveryFee}</span></div></div>
              <button onClick={() => alert("Checkout is a demo. Connect a payment provider to accept orders.")} className="mt-5 w-full rounded-xl bg-swiggy py-4 text-sm font-extrabold text-white shadow-lg shadow-orange-200 hover:bg-orange-600">Proceed to checkout · ₹{subtotal + deliveryFee}</button>
              <p className="mt-3 text-center text-[10px] text-muted">Taxes and charges are calculated at checkout.</p>
            </div>
          </>}
        </aside>
      </div>}
    </div>
  );
}

function RestaurantPage({
    restaurant,
    menuItems,
    loadingMenu,
    menuError,
    onBack,
    cart,
    updateCart,
    onCart,
    cartCount
}) {
  const [menuSearch, setMenuSearch] = useState("");
  const visibleItems = menuItems
    .map((item, index) => ({
        ...item,
        id: item.id ?? item.dishId ?? `${restaurant.id}-${index}`,
        name: item.name ?? item.dishName ?? item.title ?? "Menu item",
        desc: item.description ?? item.desc ?? "",
        price: Number(item.price ?? item.defaultPrice ?? item.finalPrice ?? 0),
        veg: item.veg ?? item.isVeg ?? item.is_veg ?? false,
        imageUrl: item.imageUrl ?? item.image ?? ""
    }))
    .filter((item) =>
        item.name.toLowerCase().includes(menuSearch.toLowerCase())
    );
  return <main className="mx-auto max-w-5xl px-4 pb-16 pt-7 sm:px-6">
    <button onClick={onBack} className="mb-6 flex items-center gap-2 text-sm font-semibold text-muted hover:text-swiggy"><ArrowLeft size={17}/> Back to restaurants</button>
    <div className="overflow-hidden rounded-2xl border border-line shadow-soft">
      <div className="grid sm:grid-cols-[1.2fr_.8fr]">
        <div className="p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-swiggy">Restaurant</p>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">{restaurant.name}</h1>
          <p className="mt-2 text-sm text-muted">{restaurant.cuisines}</p>
          <div className="mt-5 flex flex-wrap gap-4 text-xs font-semibold"><span className="flex items-center gap-1"><Star size={14} className="fill-green-700 text-green-700"/>{restaurant.avgRating} rating</span><span className="flex items-center gap-1"><Clock3 size={14}/>{restaurant.deliveryTimeRange}</span><span>{restaurant.costForTwo}</span></div>
          <div className="mt-6 border-t border-dashed border-line pt-4"><p className="text-xs font-bold text-swiggy">{restaurant.areaName}</p><p className="mt-1 text-xs text-muted">Use available offers at checkout</p></div>
        </div>
        <div className="relative min-h-[190px] bg-gray-100"><img src={photo(restaurant.imageUrl)} alt={restaurant.name} className="absolute h-full w-full object-cover"/><div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"/></div>
      </div>
    </div>
    <div className="mt-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-swiggy">Menu</p><h2 className="mt-1 text-2xl font-extrabold">What's cooking?</h2></div><div className="flex items-center gap-2 rounded-lg border border-line px-3 py-2.5"><Search size={17} className="text-muted"/><input value={menuSearch} onChange={(e) => setMenuSearch(e.target.value)} placeholder="Search in menu" className="w-full text-sm outline-none sm:w-48"/></div></div>
    <div className="mt-5 divide-y divide-line">
      {visibleItems.map((item) => <div key={item.id} className="flex gap-4 py-6 sm:gap-6">
        <div className="min-w-0 flex-1">
          <span className={`mb-2 grid h-4 w-4 place-items-center border ${item.veg ? "border-green-700" : "border-red-600"}`}><span className={`h-1.5 w-1.5 rounded-full ${item.veg ? "bg-green-700" : "bg-red-600"}`}/></span>
          <h3 className="text-base font-bold">{item.name}</h3><p className="mt-1 text-sm font-semibold">₹{item.price}</p><p className="mt-2 max-w-md text-xs leading-5 text-muted">{item.desc}</p>
        </div>
        <div className="relative h-[116px] w-[120px] shrink-0 overflow-visible rounded-xl bg-gray-100 sm:h-[130px] sm:w-[150px]">{item.imageUrl && (
    <img
        src={item.imageUrl}
        alt={item.name}
        className="h-full w-full rounded-xl object-cover"
    />
)}{cart[item.id]?.qty ? <div className="absolute -bottom-3 left-1/2 flex h-9 -translate-x-1/2 items-center rounded-lg border border-line bg-white shadow-soft"><button onClick={() => updateCart(item, -1)} className="px-2 text-swiggy"><Minus size={13}/></button><span className="w-6 text-center text-xs font-bold">{cart[item.id].qty}</span><button onClick={() => updateCart(item, 1)} className="px-2 text-swiggy"><Plus size={13}/></button></div> : <button onClick={() => updateCart(item, 1)} className="absolute -bottom-3 left-1/2 flex h-9 -translate-x-1/2 items-center gap-1 rounded-lg border border-line bg-white px-6 text-xs font-extrabold text-green-700 shadow-soft hover:bg-green-50">ADD <Plus size={12}/></button>}</div>
      </div>)}
      {!visibleItems.length && <p className="py-10 text-center text-sm text-muted">No menu items match that search.</p>}
    </div>
    {cartCount > 0 && <button onClick={onCart} className="fixed bottom-5 left-1/2 z-30 flex w-[calc(100%-32px)] max-w-xl -translate-x-1/2 items-center justify-between rounded-xl bg-green-700 px-5 py-4 text-sm font-extrabold text-white shadow-xl"><span>{cartCount} ITEM{cartCount === 1 ? "" : "S"} ADDED</span><span className="flex items-center gap-2">VIEW CART <ShoppingCart size={17}/></span></button>}
  </main>;
}

export default App;
