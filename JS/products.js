"use strict";
// products.js: product list, search, category filter, cart
(() => {
  // CHANGE THESE to your real menu. category must match your dropdown choices.
  const PRODUCTS = [
    { id: 1, name: "Cafe Latte", img: "Img/Cafe_Latte.jpg", category: "Coffee", price: 110, description: "Espresso and steamed milk come together in a smooth, mellow cafe classic." },
    { id: 2, name: "Spanish Latte", img: "Img/Spanish_Latte.jpg", category: "Coffee", price: 130, description: "A rich, creamy latte with a touch of sweetness for an indulgent coffee break." },
    { id: 3, name: "Matcha Latte", img: "Img/Matcha Latte.jpg", category: "Coffee", price: 135, description: "Earthy matcha blended with milk for a creamy drink with a gentle tea finish." },
    { id: 4, name: "Macchiato", img: "Img/Macchiato.jpg", category: "Coffee", price: 130, description: "A bold espresso-forward coffee softened with a small touch of milk." },
    { id: 5, name: "Americano", img: "Img/Black Coffee.jpg", category: "Coffee", price: 95, description: "A straightforward, full-bodied black coffee with a clean espresso finish." },
    { id: 6, name: "Hot Chocolate", img: "Img/Hot Chocolate Drink.jpg", category: "Coffee", price: 75, description: "A cozy chocolate drink made for a comforting, chocolatey pause." },
    { id: 7, name: "Brownies", img: "Img/Brownies.jpg", category: "Pastries", price: 60, description: "A rich chocolate treat with a soft, fudgy bite." },
    { id: 8, name: "Crinkles", img: "Img/Crinkles.jpg", category: "Pastries", price: 80, description: "Soft chocolate cookies with the classic crinkled finish." },
    { id: 9, name: "Cookies", img: "Img/Cookies.jpg", category: "Pastries", price: 100, description: "A freshly baked cookie for an easy pairing with coffee or tea." },
    { id: 10, name: "Croissants", img: "Img/Croissant.jpg", category: "Pastries", price: 130, description: "A flaky, golden pastry with delicate layers and a buttery finish." },
    { id: 11, name: "Strawberry Cake", img: "Img/Strawberry Cake.jpg", category: "Cake", price: 100, description: "A soft slice of cake with a bright strawberry flavor." },
    { id: 12, name: "Ube Cake", img: "Img/Cupcake ube.jpg", category: "Cake", price: 120, description: "A soft cake with the distinct sweet, nutty flavor of ube." },
    { id: 13, name: "Chocolate Cake", img: "Img/cupcake chocolate.jpg", category: "Cake", price: 110, description: "A tender chocolate cake for a satisfyingly cocoa-rich treat." },
    { id: 14, name: "Banana Matcha Latte", img: "Img/Banana Matcha Latte.jpg", category: "Coffee", price: 135, description: "Sweet banana puree, velvety milk, and ceremonial Uji matcha finished with caramelized cinnamon." }
  ];

  const list = byId("product-list");
  const search = byId("search");
  const category = byId("category");
  const productDialog = byId("product-dialog");
  const dialogImage = byId("product-dialog-image");
  const dialogCategory = byId("product-dialog-category");
  const dialogTitle = byId("product-dialog-title");
  const dialogDescription = byId("product-dialog-description");
  const dialogPrice = byId("product-dialog-price");
  const dialogStatus = byId("product-dialog-status");
  const addProductButton = byId("add-product-to-cart");
  let cart = store.get("sc_cart", []);
  let selectedProduct = null;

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
      const detailsButton = make("button", "", "product-details-trigger");
      detailsButton.type = "button";
      detailsButton.setAttribute("aria-haspopup", "dialog");
      detailsButton.addEventListener("click", () => openProductDetails(p));
      const pic = document.createElement("img");
      pic.src = p.img;
      pic.alt = p.name;
      pic.loading = "lazy";
      pic.width = 220;
      pic.height = 220;
      pic.className = "product-image";
      pic.addEventListener("error", () => pic.remove());
      detailsButton.append(
        pic,
        make("h3", p.name),
        make("p", p.category + " · " + peso(p.price)),
        make("span", "View details", "product-details-label")
      );
      card.append(detailsButton);
      list.append(card);
    });
  }

  function openProductDetails(product) {
    if (!productDialog || !dialogImage || !dialogTitle || !dialogDescription || !dialogPrice) {
      throw new Error("Product details dialog is missing required elements.");
    }

    selectedProduct = product;
    dialogImage.src = product.img;
    dialogImage.alt = product.name;
    dialogCategory.textContent = product.category;
    dialogTitle.textContent = product.name;
    dialogDescription.textContent = product.description;
    dialogPrice.textContent = peso(product.price);
    dialogStatus.textContent = "";
    addProductButton.textContent = "Add to cart";
    productDialog.showModal();
  }

  function removeFromCart(id) {
    saveCart(cart.filter(item => item.id !== id));
  }

  function saveCart(nextCart) {
    if (!store.set("sc_cart", nextCart)) {
      const message = "Your cart could not be saved in this browser. Check storage access and try again.";
      if (productDialog?.open && dialogStatus) dialogStatus.textContent = message;
      else alert(message);
      return false;
    }
    cart = nextCart;
    updateCartCount();
    renderCart();
    return true;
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
      const button = make("button", "Remove", "remove-from-cart-btn");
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

  addProductButton?.addEventListener("click", () => {
    if (!selectedProduct) return;
    if (saveCartWithFeedback(selectedProduct)) productDialog.close();
  });

  function saveCartWithFeedback(product) {
    const nextCart = cart.map(item => ({ ...item }));
    const item = nextCart.find(entry => entry.id === product.id);
    if (item) item.qty++;
    else nextCart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
    return saveCart(nextCart);
  }

  byId("close-product-dialog")?.addEventListener("click", () => productDialog?.close());
  productDialog?.addEventListener("click", event => {
    if (event.target === productDialog) productDialog.close();
  });
  productDialog?.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      productDialog.close();
    }
  });

  search?.addEventListener("input", renderProducts);
  category?.addEventListener("change", renderProducts);
  window.addEventListener("pageshow", () => { cart = store.get("sc_cart", []); renderCart(); });
  renderProducts();
  renderCart();
})();
