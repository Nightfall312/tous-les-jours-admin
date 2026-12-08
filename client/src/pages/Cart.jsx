
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

const formatPrice = (price) =>
  Number(price).toLocaleString("en-US") + "₮";

const Cart = () => {
  const {
    cart,
    cartCount,
    subtotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [error, setError] = useState("");

  const handleQuantity = (id, quantity) => {
    setError("");

    const result = updateQuantity(id, quantity);

    if (!result.success) {
      setError(result.message);
    }
  };

  const handleRemove = (item) => {
    const isLastMain =
      item.productType === "main" &&
      cart.filter(
        (product) => product.productType === "main"
      ).length === 1;

    const hasAddons = cart.some(
      (product) => product.productType === "addon"
    );

    if (isLastMain && hasAddons) {
      const confirmed = window.confirm(
        "Үндсэн бүтээгдэхүүнийг хасвал нэмэлт бүтээгдэхүүнүүд мөн хасагдана. Үргэлжлүүлэх үү?"
      );

      if (!confirmed) return;
    }

    setError("");
    removeFromCart(item._id);
  };

  const handleClear = () => {
    if (
      window.confirm(
        "Сагсан дахь бүх бүтээгдэхүүнийг устгах уу?"
      )
    ) {
      clearCart();
      setError("");
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">

        {/* Page heading */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#0B5A35] md:text-4xl">
            Миний сагс
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Таны сонгосон бүтээгдэхүүнүүд
          </p>
        </div>

        {cart.length === 0 ? (

          /* Empty cart */
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-20 text-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              className="mx-auto h-16 w-16 text-[#0B5A35]"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 3h2l3 12h11l3-9H6"
              />
              <circle cx="9" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>

            <h2 className="mt-6 text-xl font-semibold text-gray-800">
              Таны сагс хоосон байна
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Та меню хэсгээс бүтээгдэхүүн сонгон
              сагсандаа нэмээрэй.
            </p>

            <Link
              to="/"
              className="mt-8 inline-block rounded-xl bg-[#0B5A35] px-8 py-3 font-medium text-white transition hover:bg-[#08482a]"
            >
              Меню үзэх
            </Link>
          </div>

        ) : (

          <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">

            {/* Cart products */}
            <div>
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">

                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5 md:px-6">
                  <h2 className="font-semibold text-gray-800">
                    Бүтээгдэхүүн ({cartCount})
                  </h2>

                  <button
                    type="button"
                    onClick={handleClear}
                    className="cursor-pointer text-sm text-gray-500 transition hover:text-red-600"
                  >
                    Сагс хоослох
                  </button>
                </div>

                {cart.map((item) => (
                  <div
                    key={item._id}
                    className="flex flex-col gap-4 border-b border-gray-100 p-5 last:border-b-0 sm:flex-row sm:items-center md:p-6"
                  >

                    {/* Product image */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-28 w-28 shrink-0 rounded-xl bg-gray-50 object-cover"
                    />

                    {/* Product information */}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-800">
                        {item.name}
                      </h3>

                      <p className="mt-1 font-medium text-[#0B5A35]">
                        {formatPrice(item.price)}
                      </p>

                      {item.productType === "addon" && (
                        <p className="mt-1 text-xs text-gray-500">
                          Нэмэлт бүтээгдэхүүн
                        </p>
                      )}

                      {/* Quantity */}
                      <div className="mt-4 flex items-center">
                        <div className="inline-flex items-center overflow-hidden rounded-lg border border-gray-200">

                          <button
                            type="button"
                            disabled={item.quantity <= 1}
                            onClick={() =>
                              handleQuantity(
                                item._id,
                                item.quantity - 1
                              )
                            }
                            className="h-9 w-9 cursor-pointer text-lg hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            −
                          </button>

                          <span className="w-10 text-center text-sm font-medium">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            disabled={
                              item.quantity >= item.stock
                            }
                            onClick={() =>
                              handleQuantity(
                                item._id,
                                item.quantity + 1
                              )
                            }
                            className="h-9 w-9 cursor-pointer text-lg hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            +
                          </button>

                        </div>
                      </div>
                    </div>

                    {/* Product total and remove */}
                    <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end">

                      <p className="whitespace-nowrap font-bold text-[#0B5A35]">
                        {formatPrice(
                          item.price * item.quantity
                        )}
                      </p>

                      <button
                        type="button"
                        onClick={() => handleRemove(item)}
                        aria-label={`${item.name} устгах`}
                        className="cursor-pointer text-gray-400 transition hover:text-red-600"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          className="h-5 w-5"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3 6h18M8 6V3h8v3m3 0-1 15H6L5 6m5 4v7m4-7v7"
                          />
                        </svg>
                      </button>

                    </div>
                  </div>
                ))}
              </div>

              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              <Link
                to="/"
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#0B5A35] hover:underline"
              >
                ← Үргэлжлүүлэн худалдан авах
              </Link>
            </div>

            {/* Order summary */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 lg:sticky lg:top-28">

              <h2 className="text-lg font-bold text-[#0B5A35]">
                Захиалгын хураангуй
              </h2>

              <div className="mt-6 space-y-4">

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-gray-500">
                    Бүтээгдэхүүний дүн
                  </span>

                  <span className="font-medium">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-gray-500">
                    Хүргэлтийн төлбөр
                  </span>

                  <span className="text-gray-500">
                    Тооцоолно
                  </span>
                </div>

              </div>

              <div className="my-6 border-t border-gray-200" />

              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">
                  Барааны нийт дүн
                </span>

                <span className="text-2xl font-bold text-[#0B5A35]">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <Link
                to="/checkout"
                className="mt-6 block rounded-xl bg-[#0B5A35] px-4 py-4 text-center text-sm font-semibold text-white transition hover:bg-[#08482a]"
              >
                Захиалга үргэлжлүүлэх
              </Link>

              <div className="mt-5 rounded-xl bg-[#0B5A35]/5 p-4">
                <p className="text-sm font-medium text-[#0B5A35]">
                  Хүргэлтийн мэдээлэл
                </p>

                <p className="mt-1 text-xs leading-relaxed text-gray-500">
                  Зөвхөн хүргэлтээр үйлчилнэ.
                  Хүргэлтийн төлбөрийг дараагийн
                  алхамд тооцоолно.
                </p>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
