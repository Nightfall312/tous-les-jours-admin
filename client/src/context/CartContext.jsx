
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const CartContext = createContext(null);

const STORAGE_KEY = "tlj_cart_v1";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

const SERVER_URL = API_URL.replace(/\/api\/?$/, "");

const loadCart = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(saved)) return [];

    const validItems = saved.filter(
      (item) =>
        item &&
        typeof item._id === "string" &&
        ["main", "addon"].includes(item.productType) &&
        Number.isFinite(item.price) &&
        item.price >= 0 &&
        Number.isInteger(item.quantity) &&
        Number.isInteger(item.stock) &&
        item.quantity > 0 &&
        item.quantity <= item.stock
    );

    return validItems.some(
      (item) => item.productType === "main"
    )
      ? validItems
      : [];
  } catch {
    return [];
  }
};

const getProductImage = (product) => {
  const image = product.images?.[0];

  if (!image) {
    return "https://placehold.co/400x400?text=Tous+Les+Jours";
  }

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  return `${SERVER_URL}/${image.replace(/^\/+/, "")}`;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(cart)
      );
    } catch (error) {
      console.error("Cart storage error:", error);
    }
  }, [cart]);

  // Total quantity of products
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Product subtotal
  const subtotal = cart.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  // Check whether the cart has a main product
  const hasMainProduct = cart.some(
    (item) => item.productType === "main"
  );

  // Get quantity of a specific product
  const getItemQuantity = (productId) => {
    return (
      cart.find((item) => item._id === productId)
        ?.quantity || 0
    );
  };

  // Add product to cart
  const addToCart = (product, quantity = 1) => {
    const amount = Number(quantity);
    const stock = Math.floor(Number(product?.stock));
    const price = Number(product?.price);

    if (
      !product?._id ||
      !product.isAvailable ||
      !Number.isFinite(stock) ||
      stock <= 0
    ) {
      return {
        success: false,
        message: "Бүтээгдэхүүн худалдаанд байхгүй байна.",
      };
    }

    if (
      !["main", "addon"].includes(product.productType) ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return {
        success: false,
        message: "Бүтээгдэхүүний мэдээлэл буруу байна.",
      };
    }

    if (!Number.isInteger(amount) || amount < 1) {
      return {
        success: false,
        message: "Бүтээгдэхүүний тоо ширхэг буруу байна.",
      };
    }

    if (
      product.productType === "addon" &&
      !hasMainProduct
    ) {
      return {
        success: false,
        message:
          "Эхлээд үндсэн бүтээгдэхүүн сагсанд нэмнэ үү.",
      };
    }

    const currentQuantity = getItemQuantity(product._id);

    if (currentQuantity + amount > stock) {
      return {
        success: false,
        message: "Бүтээгдэхүүний үлдэгдэл хүрэлцэхгүй байна.",
      };
    }

    const cartItem = {
      _id: product._id,
      name: product.name,
      price,
      image: getProductImage(product),
      productType: product.productType,
      stock,
      quantity: amount,
    };

    setCart((previousCart) => {
      if (
        product.productType === "addon" &&
        !previousCart.some(
          (item) => item.productType === "main"
        )
      ) {
        return previousCart;
      }

      const existingItem = previousCart.find(
        (item) => item._id === product._id
      );

      if (existingItem) {
        const nextQuantity =
          existingItem.quantity + amount;

        if (nextQuantity > stock) {
          return previousCart;
        }

        return previousCart.map((item) =>
          item._id === product._id
            ? {
                ...cartItem,
                quantity: nextQuantity,
              }
            : item
        );
      }

      return [...previousCart, cartItem];
    });

    return {
      success: true,
      message: "Сагсанд амжилттай нэмэгдлээ.",
    };
  };

  // Remove product from cart
  const removeFromCart = (productId) => {
    setCart((previousCart) => {
      const updatedCart = previousCart.filter(
        (item) => item._id !== productId
      );

      const hasMain = updatedCart.some(
        (item) => item.productType === "main"
      );

      if (!hasMain) {
        return updatedCart.filter(
          (item) => item.productType !== "addon"
        );
      }

      return updatedCart;
    });
  };

  // Update product quantity
  const updateQuantity = (productId, quantity) => {
    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount < 0) {
      return {
        success: false,
        message: "Тоо ширхэг буруу байна.",
      };
    }

    const item = cart.find(
      (item) => item._id === productId
    );

    if (!item) {
      return {
        success: false,
        message: "Бүтээгдэхүүн олдсонгүй.",
      };
    }

    if (amount === 0) {
      removeFromCart(productId);

      return {
        success: true,
      };
    }

    if (amount > item.stock) {
      return {
        success: false,
        message: "Бүтээгдэхүүний үлдэгдэл хүрэлцэхгүй байна.",
      };
    }

    setCart((previousCart) =>
      previousCart.map((item) =>
        item._id === productId &&
        amount <= item.stock
          ? { ...item, quantity: amount }
          : item
      )
    );

    return {
      success: true,
    };
  };

  // Empty the entire cart
  const clearCart = () => {
    setCart([]);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        subtotal,
        hasMainProduct,
        getItemQuantity,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
};

export default CartContext;
