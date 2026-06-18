import {
  BsShopWindow,
  BsCart2,
  BsSearch,
  BsFillTrash3Fill,
} from "react-icons/bs";
import { productData, shoppingCartData } from "./data/data";
import { useState } from "react";

const BASE_SHIPPING = 20;

export default function App() {
  const [products, setProducts] = useState(productData);
  const [shoppingCart, setShoppingCart] = useState(shoppingCartData);
  const [showCart, setShowCart] = useState(false);
  const [search, setSearch] = useState("");

  function handleCartUpdate(product) {
    setShoppingCart((currentCart) => {
      const existingItem = currentCart.items.find(
        (item) => item.productId === product.id,
      );

      let updatedItems;

      if (existingItem) {
        updatedItems = currentCart.items.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      } else {
        updatedItems = [
          ...currentCart.items,
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1,
          },
        ];
      }

      const subtotal = updatedItems.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0,
      );
      const shipping = updatedItems.length > 0 ? BASE_SHIPPING : 0;
      const tax = (subtotal * currentCart.taxPercent) / 100;
      const total = subtotal + shipping + tax;

      return {
        ...currentCart,
        items: updatedItems,
        shipping,
        subtotal,
        tax,
        total,
      };
    });
  }

  function handleRemoveFromCart(product) {
    setShoppingCart((currentCart) => {
      let updatedItems = currentCart.items
        .map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0);

      const subtotal = updatedItems.reduce(
        (acc, curr) => acc + curr.price * curr.quantity,
        0,
      );

      const shipping = updatedItems.length > 0 ? BASE_SHIPPING : 0;
      const tax = (subtotal * currentCart.taxPercent) / 100;
      const total = subtotal + shipping + tax;

      return {
        ...currentCart,
        items: updatedItems,
        shipping,
        subtotal,
        tax,
        total,
      };
    });
  }

  function handleDeleteCartItem(product) {
    setShoppingCart((currentCart) => {
      let updatedItems = currentCart.items.filter(
        (item) => item.productId !== product.id,
      );

      let subtotal = updatedItems.reduce(
        (acc, curr) => acc + curr.price * curr.quantity,
        0,
      );

      const shipping = updatedItems.length > 0 ? BASE_SHIPPING : 0;
      const tax = (subtotal * currentCart.taxPercent) / 100;
      const total = subtotal + shipping + tax;

      return {
        ...currentCart,
        items: updatedItems,
        shipping,
        subtotal,
        tax,
        total,
      };
    });
  }

  const shoppingCartCount = shoppingCart?.items?.reduce(
    (acc, curr) => acc + curr.quantity,
    0,
  );

  function handleSearch(e) {
    // console.log("e", e);
    setSearch(e.target.value);
  }

  function handleShowCart() {
    setShowCart((current) => !current);
  }

  return (
    <div className="app">
      <Header
        onShowCart={handleShowCart}
        search={search}
        onSearch={handleSearch}
        shoppingCart={shoppingCartCount}
      />
      <ProductListing
        products={products}
        search={search}
        onAddToCart={handleCartUpdate}
      />
      {showCart && (
        <div className="cart-backdrop" onClick={handleShowCart}></div>
      )}
      <ShoppingCart
        shoppingCart={shoppingCart}
        onShowCart={handleShowCart}
        onAddToCart={handleCartUpdate}
        onRemoveFromCart={handleRemoveFromCart}
        onDeleteCartItem={handleDeleteCartItem}
        isOpen={showCart}
      />
    </div>
  );
}

function Header({ onShowCart, search, onSearch, shoppingCart }) {
  return (
    <header className="header">
      <div className="header-left">
        <span className="brand-icon">
          <BsShopWindow />
        </span>
        <span className="brand-name">Tech Shop</span>
      </div>
      <div className="header-center">
        <span className="search-icon">
          <BsSearch />
        </span>
        <input
          className="search-input"
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => onSearch(e)}
        />
      </div>
      <div className="header-right">
        <Button onClick={onShowCart}>
          <span className="cart-logo">
            <BsCart2 />
          </span>
          Cart
        </Button>
        {shoppingCart !== 0 && (
          <span className="cart-badge">{shoppingCart}</span>
        )}
      </div>
    </header>
  );
}

function Button({ onClick, children, ...rest }) {
  return (
    <button className="btn" onClick={onClick} {...rest}>
      {children}
    </button>
  );
}

function ProductListing({ products, search, onAddToCart }) {
  const [categoryFilter, setCategoryFilter] = useState("All");

  let shoppingProducts = products.slice(0);
  shoppingProducts = shoppingProducts.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()),
  );

  function handleCategoryFilter(category) {
    setCategoryFilter(category);
  }

  if (categoryFilter && categoryFilter !== "All") {
    shoppingProducts = shoppingProducts.filter(
      (p) => p.category.toLowerCase() === categoryFilter.toLowerCase(),
    );
  }

  return (
    <main className="product-listing">
      <div className="filters">
        {[
          "All",
          "Audio",
          "Wearables",
          "Computers",
          "Photography",
          "Accessories",
        ].map((cat) => (
          <Button
            key={cat}
            onClick={() => handleCategoryFilter(cat)}
            aria-pressed={categoryFilter === cat}
          >
            {cat}
          </Button>
        ))}
      </div>
      <section className="products-grid">
        {shoppingProducts.map((product) => {
          return (
            <Product
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          );
        })}
      </section>
    </main>
  );
}

function Product({ product, onAddToCart }) {
  return (
    <article className="product-card">
      <div className="product-image">
        <img src={product?.image} alt={product?.name} />
      </div>
      <div className="product-info">
        <p className="product-name">{product?.name}</p>
        <span className="product-category">{product?.category}</span>
      </div>
      <div className="product-rating">
        {Array.from({ length: 5 }, (_, index) => (
          <span
            key={index}
            className={index < product.rating ? "star filled" : "star"}
          >
            ★
          </span>
        ))}
        <span className="rating-count">({product.reviews})</span>
      </div>
      <div className="product-footer">
        <div className="product-price">${product?.price}</div>
        <div className="product-actions">
          <Button onClick={() => onAddToCart(product)}>
            <BsCart2 /> Add to Cart
          </Button>
        </div>
      </div>
    </article>
  );
}

function ShoppingCart({
  shoppingCart,
  onShowCart,
  onAddToCart,
  onRemoveFromCart,
  onDeleteCartItem,
  isOpen,
}) {
  let cartData = shoppingCart?.items?.slice(0);
  let shoppingCartCount = cartData.reduce(
    (acc, curr) => acc + curr.quantity,
    0,
  );
  return (
    <aside className={`shopping-cart-panel ${isOpen ? "open" : ""}`}>
      <div className="cart-header">
        <h3>Shopping Cart ({shoppingCartCount})</h3>
        <Button onClick={onShowCart}>X</Button>
      </div>
      {shoppingCartCount === 0 && (
        <div className="cart-empty">
          <p>
            <span>Your cart is empty</span>
            <br />
            <span>Add some products to get started!</span>
          </p>
        </div>
      )}
      <div className="cart-items">
        {cartData.map((item) => {
          return (
            <ShoppingCartItem
              key={item?.productId}
              item={item}
              onAddToCart={onAddToCart}
              onRemoveFromCart={onRemoveFromCart}
              onDeleteCartItem={onDeleteCartItem}
            />
          );
        })}
      </div>
      <div className="cart-footer">
        <div className="subtotal">
          <span>Subtotal</span>
          <span>${shoppingCart.subtotal.toFixed(2)}</span>
        </div>

        <div className="subtotal">
          <span>Shipping</span>
          <span>${shoppingCart.shipping.toFixed(2)}</span>
        </div>

        <div className="subtotal">
          <span>Tax ({shoppingCart.taxPercent}%)</span>
          <span>${shoppingCart.tax.toFixed(2)}</span>
        </div>

        <div className="subtotal total">
          <span>Total</span>
          <span>${shoppingCart.total.toFixed(2)}</span>
        </div>
        <div className="checkout-actions">
          <Button>Proceed to Checkout</Button>
        </div>
      </div>
    </aside>
  );
}

function ShoppingCartItem({
  item,
  onAddToCart,
  onRemoveFromCart,
  onDeleteCartItem,
}) {
  return (
    <div className="cart-item">
      <img className="cart-item-image" src={item?.image} alt={item?.name} />
      <div className="cart-item-meta">
        <span className="cart-item-name">{item?.name}</span>
        <span className="cart-item-price">{item?.price}</span>
      </div>
      <div className="qty-controls">
        <Button
          onClick={() => onRemoveFromCart({ id: item.productId, ...item })}
        >
          -
        </Button>
        <span className="qty-value">{item?.quantity}</span>
        <Button onClick={() => onAddToCart({ id: item.productId, ...item })}>
          +
        </Button>
      </div>
      <div className="cart-item-remove">
        <Button
          onClick={() => onDeleteCartItem({ id: item.productId, ...item })}
        >
          <BsFillTrash3Fill />
        </Button>
      </div>
    </div>
  );
}
