"use strict";

(() => {
  
  const PRODUCTS = [
    { id: 1, name: "Cafe Latte", category: "Coffee", price: 110 },
    { id: 2, name: "Spanish Latte", category: "Coffee", price: 120 },
    { id: 3, name: "Matcha Latte", category: "Coffee", price: 135 },
    { id: 4, name: "Macchiato", category: "Coffee", price: 130 },
    { id: 5, name: "Americano", category: "Coffee", price: 95},
    { id: 6, name: "Hot Chocolate", category: "Coffee", price: 75 },
    { id: 7, name: "Brownies", category: "Pastries", price: 60 },
    { id: 8, name: "Crinkles", category: "Pastries", price: 80 },
    { id: 9, name: "Cookies", category: "Pastries", price: 100 },
    { id: 10, name: "Croissants", category: "Pastries", price: 130 },
    { id: 11, name: "Strawberry Cake", category: "Cake", price: 130 },
    { id: 12, name: "Ube Cake", category: "Cake", price: 100 },
    { id: 13, name: "Chocolate Cake", category: "Cake", price: 100 },

  ];

  const list = byId("product-list");
  const search = byId("search");
  const category = byId("category");
  let cart = store.get("sc_cart", []);

  function renderProducts() {
    if (!list) return;
    const query = (search?.value || "").trim().toLowerCase();
    const chosen = (category?.value || "").toLowerCase();
    const showAll = ["", "all", "all categories"].includes(chosen);

    const shown = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(query) &&
      (showAll || p.category.toLowerCase() === chosen));

    list.replaceChildren();
    if (!shown.length) {
      list.append(make(list.matches("ul, ol") ? "li" : "p", "No products found."));
      return;
    }
    shown.forEach(p => {
      const card = make(list.matches("ul, ol") ? "li" : "article", "", "card");
      const button = make("button", "Add to cart");
      button.type = "button";
      button.addEventListener("click", () => addToCart(p));
      card.append(make("h3", p.name), make("p", p.category + " · " + peso(p.price)), button);
      list.append(card);
    });
  }

  function addToCart(product) {
    const item = cart.find(i => i.id === product.id);
    if (item) item.qty++;
    else cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
    saveCart();
  }

  function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
  }

  function saveCart() {
    store.set("sc_cart", cart);
    updateCartCount();
    renderCart();
  }

  function renderCart() {
    const box = byId("cart-items");
    if (byId("cart-total")) byId("cart-total").textContent = peso(cartTotal(cart));
    if (!box) return;
    const isTable = box.matches("table, tbody");
    const rowTag = isTable ? "tr" : box.matches("ul, ol") ? "li" : "div";

    const rows = cart.map(item => {
      const row = make(rowTag);
      const text = `${item.name} × ${item.qty}: ${peso(item.price * item.qty)} `;
      const button = make("button", "Remove");
      button.type = "button";
      button.addEventListener("click", () => removeFromCart(item.id));
      if (isTable) {
        const cell = make("td");
        cell.append(button);
        row.append(make("td", text), cell);
      } else {
        row.append(text, button);
      }
      return row;
    });

    if (!rows.length) {
      const empty = make(rowTag);
      if (isTable) empty.append(make("td", "Your cart is empty."));
      else empty.textContent = "Your cart is empty.";
      rows.push(empty);
    }
    box.replaceChildren(...rows);
  }

  search?.addEventListener("input", renderProducts);
  category?.addEventListener("change", renderProducts);
  window.addEventListener("pageshow", () => { cart = store.get("sc_cart", []); renderCart(); });
  renderProducts();
  renderCart();
})();

"use strict";
// products.js: product list, search, category filter, cart
(() => {
  // CHANGE THESE to your real menu. category must match your dropdown choices.
  const PRODUCTS = [
    { id: 1, name: "Cafe Latte", img: "Img/Cafe_Latte.jpg", category: "Coffee", price: 110 },
    { id: 2, name: "Spanish Latte", img: "Img/Spanish_Latte.jpg", category: "Coffee", price: 130 },
    { id: 3, name: "Matcha Latte", img: "Img/Matcha Latte.jpg", category: "Coffee", price: 135 },
    { id: 4, name: "Macchiato", img: "Img/Macchiato.jpg", category: "Coffee", price: 130 },
    { id: 5, name: "Americano", img: "Img/Black Coffee.jpg", category: "Coffee", price: 95},
    { id: 6, name: "Hot Chocolate", img: "Img/Hot Chocolate Drink.jpg", category: "Coffee", price: 75 },
    { id: 7, name: "Brownies", img: "Img/Brownies.jpg", category: "Pastries", price: 60 },
    { id: 8, name: "Crinkles", img: "Img/Crinkles.jpg", category: "Pastries", price: 80 },
    { id: 9, name: "Cookies", img: "Img/Cookies.jpg", category: "Pastries", price: 100 },
    { id: 10, name: "Croissants", img: "Img/Croissant.jpg", category: "Pastries", price: 130 },
    { id: 11, name: "Strawberry Cake", img: "Img/Strawberry Cake.jpg", category: "Cake", price: 100 },
    { id: 12, name: "Ube Cake", img: "Img/Cupcake ube.jpg", category: "Cake", price: 120 },
    { id: 13, name: "Chocolate Cake", img: "Img/cupcake chocolate.jpg", category: "Cake", price: 110 },

  ];

  const list = byId("product-list");
  const search = byId("search");
  const category = byId("category");
  let cart = store.get("sc_cart", []);

  function renderProducts() {
    if (!list) return;
    const query = (search?.value || "").trim().toLowerCase();
    const chosen = (category?.value || "").toLowerCase();
    const showAll = ["", "all", "all categories"].includes(chosen);

    const shown = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(query) &&
      (showAll || p.category.toLowerCase() === chosen));

    list.replaceChildren();
    if (!shown.length) {
      list.append(make(list.matches("ul, ol") ? "li" : "p", "No products found."));
      return;
    }
    shown.forEach(p => {
      const card = make(list.matches("ul, ol") ? "li" : "article", "", "card");
      const button = make("button", "Add to cart");
      button.type = "button";
      button.addEventListener("click", () => addToCart(p));
      const pic = document.createElement("img");
      pic.src = p.img;
      pic.alt = p.name;
      pic.loading = "lazy";
      pic.width = 220;
      pic.height = 220;
      pic.style.cssText = "width:100%;max-width:220px;height:auto;aspect-ratio:1/1;object-fit:cover;border-radius:12px;display:block;margin:0 auto 0.5rem;";
      pic.addEventListener("error", () => pic.remove());
      card.append(pic, make("h3", p.name), make("p", p.category + " · " + peso(p.price)), button);
      list.append(card);
    });
  }

  function addToCart(product) {
    const item = cart.find(i => i.id === product.id);
    if (item) item.qty++;
    else cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
    saveCart();
  }

  function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
  }

  function saveCart() {
    store.set("sc_cart", cart);
    updateCartCount();
    renderCart();
  }

  function renderCart() {
    const box = byId("cart-items");
    if (byId("cart-total")) byId("cart-total").textContent = peso(cartTotal(cart));
    if (!box) return;
    const isTable = box.matches("table, tbody");
    const rowTag = isTable ? "tr" : box.matches("ul, ol") ? "li" : "div";

    const rows = cart.map(item => {
      const row = make(rowTag);
      const text = `${item.name} × ${item.qty}: ${peso(item.price * item.qty)} `;
      const button = make("button", "Remove");
      button.type = "button";
      button.addEventListener("click", () => removeFromCart(item.id));
      if (isTable) {
        const cell = make("td");
        cell.append(button);
        row.append(make("td", text), cell);
      } else {
        row.append(text, button);
      }
      return row;
    });

    if (!rows.length) {
      const empty = make(rowTag);
      if (isTable) empty.append(make("td", "Your cart is empty."));
      else empty.textContent = "Your cart is empty.";
      rows.push(empty);
    }
    box.replaceChildren(...rows);
  }

  search?.addEventListener("input", renderProducts);
  category?.addEventListener("change", renderProducts);
  window.addEventListener("pageshow", () => { cart = store.get("sc_cart", []); renderCart(); });
  renderProducts();
  renderCart();
})();

