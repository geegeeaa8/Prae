import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

export default function ProductListPage() {
  const [filters, setFilters] = useState({
    type: "",
    age: [],
    health: [],
    breed: [],
  });

  const [sortBy, setSortBy] = useState("");
  const [allProducts, setAllProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [toast, setToast] = useState(null);

  const [openAge, setOpenAge] = useState(true);
  const [openHealth, setOpenHealth] = useState(true);
  const [openBreed, setOpenBreed] = useState(true);

  /* LOAD PRODUCTS */
  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get("/api/products");
        const items = res.data.map((p) => ({
          ...p,
          health: p.health || [],
        }));
        setAllProducts(items);
        setFiltered(items);
      } catch (e) {
        console.error("Load failed", e);
      }
    };
    load();
  }, []);

  /* ADD TO CART */
  const addToCart = (product) => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const idx = cart.findIndex((i) => i.id === product.id);
    if (idx >= 0) cart[idx].quantity += 1;
    else cart.push({ ...product, quantity: 1 });

    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));

    setToast(`${product.name} ถูกเพิ่มลงตะกร้าแล้ว 🛒`);
    setTimeout(() => setToast(null), 2000);
  };

  /* TOGGLE CHECKBOX */
  const toggleCheckbox = (group, value) => {
    setFilters((prev) => {
      const s = new Set(prev[group]);
      s.has(value) ? s.delete(value) : s.add(value);
      return { ...prev, [group]: [...s] };
    });
  };

  /* FILTER LOGIC */
  useEffect(() => {
    let result = allProducts;

    if (filters.type) result = result.filter((p) => p.category === filters.type);
    if (filters.age.length)
      result = result.filter((p) => filters.age.includes(p.age_group));
    if (filters.health.length)
      result = result.filter((p) =>
        p.health.some((h) => filters.health.includes(h.toLowerCase()))
      );
    if (filters.breed.length)
      result = result.filter((p) =>
        p.breed_type.some((b) => filters.breed.includes(b))
      );

    if (sortBy === "price_asc")
      result = [...result].sort((a, b) => a.price - b.price);

    if (sortBy === "price_desc")
      result = [...result].sort((a, b) => b.price - a.price);

    if (sortBy === "newest")
      result = [...result].sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      );

    setFiltered(result);
  }, [filters, allProducts, sortBy]);

  const resetFilters = () =>
    setFilters({ type: "", age: [], health: [], breed: [] });

  /* ========================================================= */
  /* UI */
  /* ========================================================= */

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">

      {/* ========================================================= */}
      {/* CATEGORY — วงรีแนวนอน ไม่มีกรอบ */}
      {/* ========================================================= */}
      <div className="mb-8">
        <h2 className="text-xl font-bold mb-3">หมวดหมู่สินค้า</h2>

        <div className="flex flex-wrap gap-3">

          {[
            { label: "ทั้งหมด", value: "" },
            { label: "อาหารเม็ด", value: "dry" },
            { label: "อาหารเปียก", value: "wet" },
            { label: "ขนมแมว", value: "snack" },
          ].map((c) => {
            const active = filters.type === c.value;
            return (
              <button
                key={c.value}
                onClick={() =>
                  setFilters((prev) => ({ ...prev, type: c.value }))
                }
                className={`
                  px-5 py-2 rounded-full border text-sm transition shadow-sm
                  ${
                    active
                      ? "bg-red-500 text-white border-red-500"
                      : "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200"
                  }
                `}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* GRID: LEFT FILTERS + RIGHT PRODUCTS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

        {/* ========================================================= */}
        {/* LEFT FILTERS (มีกล่องกรอบ) */}
        {/* ========================================================= */}
        <aside className="md:col-span-1 space-y-8">

          <div className="bg-white border rounded-xl shadow-sm p-6">

            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">ตัวกรองสินค้า</h2>
              <button
                onClick={resetFilters}
                className="text-sm text-red-600 hover:underline"
              >
                ล้างทั้งหมด
              </button>
            </div>

            {/* AGE */}
            <Collapse title="ช่วงวัยแมว" open={openAge} setOpen={setOpenAge}>
              <FilterGroup
                items={[
                  { label: "ลูกแมว", value: "kitten" },
                  { label: "แมวโต", value: "adult" },
                  { label: "สูตรดูแลพิเศษ", value: "special_care" },
                ]}
                selected={filters.age}
                toggle={(v) => toggleCheckbox("age", v)}
              />
            </Collapse>

            <div className="border-b my-4"></div>

            {/* HEALTH */}
            <Collapse
              title="สุขภาพเฉพาะทาง"
              open={openHealth}
              setOpen={setOpenHealth}
            >
              <FilterGroup
                items={[
                  { label: "Urinary", value: "urinary" },
                  { label: "Hairball", value: "hairball" },
                  { label: "ควบคุมน้ำหนัก", value: "weight" },
                ]}
                selected={filters.health}
                toggle={(v) => toggleCheckbox("health", v)}
              />
            </Collapse>

            <div className="border-b my-4"></div>

            {/* BREED */}
            <Collapse title="สายพันธุ์แมว" open={openBreed} setOpen={setOpenBreed}>
              <FilterGroup
                items={[
                  { label: "เปอร์เซีย", value: "เปอร์เซีย" },
                  { label: "บริติชช็อตแฮร์", value: "บริติชช็อตแฮร์" },
                ]}
                selected={filters.breed}
                toggle={(v) => toggleCheckbox("breed", v)}
              />
            </Collapse>
          </div>
        </aside>

        {/* ========================================================= */}
        {/* RIGHT PRODUCTS */}
        {/* ========================================================= */}
        <main className="md:col-span-3">

          <div className="flex justify-between items-center mb-6 border-b pb-3">
            <h3 className="text-2xl font-bold text-gray-900">
              {filters.type === "" && "สินค้าทั้งหมด"}
              {filters.type === "dry" && "อาหารเม็ดสำหรับแมว"}
              {filters.type === "wet" && "อาหารเปียกสำหรับแมว"}
              {filters.type === "snack" && "ขนมสำหรับแมว"}
            </h3>

            <div className="flex gap-4 items-center">
              <span className="text-gray-500">พบ {filtered.length} รายการ</span>
              <SortDropdown sortBy={sortBy} setSortBy={setSortBy} />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((item) => (
              <ProductCard key={item.id} product={item} addToCart={addToCart} />
            ))}
          </div>
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-black/80 
            text-white px-5 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

/* ========================================================= */
/* COLLAPSE COMPONENT */
/* ========================================================= */
function Collapse({ title, open, setOpen, children }) {
  return (
    <div className="mb-2">
      <button
        onClick={() => setOpen(!open)}
        className="flex justify-between items-center w-full pb-2"
      >
        <h3 className="font-semibold text-lg text-gray-900">{title}</h3>
        <span className="text-gray-500 text-xl">{open ? "﹀" : "〉"}</span>
      </button>

      {open && <div className="pl-1 pt-2">{children}</div>}
    </div>
  );
}

/* ========================================================= */
/* SORT DROPDOWN */
/* ========================================================= */
function SortDropdown({ sortBy, setSortBy }) {
  return (
    <div className="relative">
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
        className="px-4 py-2 pr-8 border rounded-lg shadow-sm bg-white"
      >
        <option value="">จัดเรียงสินค้า</option>
        <option value="price_asc">ราคาน้อย → มาก</option>
        <option value="price_desc">ราคามาก → น้อย</option>
        <option value="newest">ใหม่ล่าสุด</option>
      </select>
      <span className="absolute right-2 top-2 text-gray-400">﹀</span>
    </div>
  );
}

/* ========================================================= */
/* FILTER GROUP */
/* ========================================================= */
function FilterGroup({ items, selected, toggle }) {
  return (
    <div className="space-y-2">
      {items.map((o) => (
        <label key={o.value} className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={selected.includes(o.value)}
            onChange={() => toggle(o.value)}
            className="w-5 h-5 text-red-600"
          />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}

/* ========================================================= */
/* PRODUCT CARD */
/* ========================================================= */
function ProductCard({ product, addToCart }) {
  return (
    <div className="bg-white border rounded-2xl shadow hover:shadow-xl transition p-4 flex flex-col">
      <Link to={`/product/${product.id}`}>
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-56 object-cover rounded-xl"
        />
      </Link>

      <h3 className="font-semibold text-lg mt-3 min-h-[50px]">
        {product.name}
      </h3>

      <p className="text-red-600 font-bold mb-4">{product.price} ฿</p>

      <button
        onClick={() => addToCart(product)}
        className="mt-auto w-full py-3 bg-red-600 text-white rounded-xl font-semibold shadow hover:shadow-xl active:scale-[0.97]"
      >
        🛒 เพิ่มลงตะกร้า
      </button>
    </div>
  );
}
