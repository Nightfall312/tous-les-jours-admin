import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiAlertTriangle,
  FiArrowRight,
  FiBox,
  FiBriefcase,
  FiClock,
  FiDollarSign,
  FiGrid,
  FiPackage,
  FiShoppingBag,
  FiTruck,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import api from "../../api/axios";

const statusLabels = {
  new: "Шинэ",
  preparing: "Бэлтгэж байна",
  readyForPickup: "Бэлэн",
  outForDelivery: "Хүргэлтэнд гарсан",
  completed: "Дууссан",
  cancelled: "Цуцлагдсан",
};

const typeLabels = {
  delivery: "Хүргэлт",
  pickup: "Очиж авах",
};

const statusStyles = {
  new: "bg-blue-50 text-blue-700",
  preparing: "bg-amber-50 text-amber-700",
  readyForPickup: "bg-purple-50 text-purple-700",
  outForDelivery: "bg-cyan-50 text-cyan-700",
  completed: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

const formatCurrency = (value) => {
  return `₮${Number(value || 0).toLocaleString()}`;
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const res = await api.get("/dashboard");
      setStats(res.data);
    } catch (error) {
      console.error("Failed to load dashboard:", error);
      alert("Хянах самбар ачааллахад алдаа гарлаа");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="rounded-3xl bg-white p-10 text-center text-slate-500 shadow-sm">
        Ачааллаж байна...
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
        <p className="text-slate-500">Мэдээлэл олдсонгүй.</p>

        <button
          type="button"
          onClick={fetchDashboard}
          className="mt-4 rounded-2xl bg-[#0b5a35] px-5 py-3 font-semibold text-white hover:bg-[#09492b]"
        >
          Дахин ачаалах
        </button>
      </div>
    );
  }

  const revenueCards = [
    {
      title: "Өнөөдрийн орлого",
      value: formatCurrency(stats.revenue?.today),
      icon: FiDollarSign,
    },
    {
      title: "Энэ долоо хоног",
      value: formatCurrency(stats.revenue?.week),
      icon: FiDollarSign,
    },
    {
      title: "Энэ сар",
      value: formatCurrency(stats.revenue?.month),
      icon: FiDollarSign,
    },
    {
      title: "Нийт орлого",
      value: formatCurrency(stats.revenue?.total),
      icon: FiDollarSign,
    },
  ];

  const orderCards = [
    {
      title: "Өнөөдрийн захиалга",
      value: stats.orders?.today || 0,
      icon: FiShoppingBag,
    },
    {
      title: "Шинэ",
      value: stats.orders?.new || 0,
      icon: FiClock,
    },
    {
      title: "Бэлтгэж байна",
      value: stats.orders?.preparing || 0,
      icon: FiPackage,
    },
    {
      title: "Бэлэн",
      value: stats.orders?.ready || 0,
      icon: FiBox,
    },
    {
      title: "Хүргэлтэнд гарсан",
      value: stats.orders?.outForDelivery || 0,
      icon: FiTruck,
    },
    {
      title: "Дууссан",
      value: stats.orders?.completed || 0,
      icon: FiShoppingBag,
    },
    {
      title: "Цуцлагдсан",
      value: stats.orders?.cancelled || 0,
      icon: FiAlertTriangle,
    },
  ];

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Хянах самбар</h1>
          <p className="mt-2 text-slate-500">
            Захиалга, орлого, бүтээгдэхүүн болон ажлын хүсэлтийн мэдээлэл
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboard}
          className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
        >
          Мэдээлэл шинэчлэх
        </button>
      </div>

      <section className="mb-8">
        <h2 className="mb-4 text-lg font-bold text-slate-900">Орлого</h2>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {revenueCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-3xl bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">{card.title}</p>

                  <div className="rounded-2xl bg-green-50 p-3 text-[#0b5a35]">
                    <Icon />
                  </div>
                </div>

                <h3 className="mt-4 text-2xl font-bold text-[#0b5a35]">
                  {card.value}
                </h3>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Захиалга</h2>

          <Link
            to="/admin/orders"
            className="flex items-center gap-2 text-sm font-semibold text-[#0b5a35]"
          >
            Бүгдийг харах
            <FiArrowRight />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7">
          {orderCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-3xl bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <Icon className="text-[#0b5a35]" />

                  <span className="text-2xl font-bold text-slate-900">
                    {card.value}
                  </span>
                </div>

                <p className="mt-4 text-sm text-slate-500">{card.title}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mb-8">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <Link
            to="/admin/products"
            className="rounded-3xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <FiBox className="text-xl text-[#0b5a35]" />
              <span className="text-2xl font-bold text-slate-900">
                {stats.products?.total || 0}
              </span>
            </div>

            <p className="mt-4 font-semibold text-slate-900">Бүтээгдэхүүн</p>
            <p className="mt-1 text-sm text-slate-500">
              Цөөн үлдсэн {stats.products?.lowStock || 0} · Дууссан{" "}
              {stats.products?.outOfStock || 0}
            </p>
          </Link>

          <Link
            to="/admin/categories"
            className="rounded-3xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <FiGrid className="text-xl text-[#0b5a35]" />
              <span className="text-2xl font-bold text-slate-900">
                {stats.categories?.total || 0}
              </span>
            </div>

            <p className="mt-4 font-semibold text-slate-900">Ангилал</p>
            <p className="mt-1 text-sm text-slate-500">
              Бүтээгдэхүүний ангиллууд
            </p>
          </Link>

          <Link
            to="/admin/jobs"
            className="rounded-3xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <FiBriefcase className="text-xl text-[#0b5a35]" />
              <span className="text-2xl font-bold text-slate-900">
                {stats.careers?.jobs || 0}
              </span>
            </div>

            <p className="mt-4 font-semibold text-slate-900">Ажлын байр</p>
            <p className="mt-1 text-sm text-slate-500">
              Идэвхтэй {stats.careers?.activeJobs || 0}
            </p>
          </Link>

          <Link
            to="/admin/applications"
            className="rounded-3xl bg-white p-6 shadow-sm transition hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <FiUsers className="text-xl text-[#0b5a35]" />
              <span className="text-2xl font-bold text-slate-900">
                {stats.careers?.applications || 0}
              </span>
            </div>

            <p className="mt-4 font-semibold text-slate-900">Хүсэлтүүд</p>
            <p className="mt-1 text-sm text-slate-500">
              Шинэ {stats.careers?.newApplications || 0}
            </p>
          </Link>
        </div>
      </section>

      <section className="mb-8 grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Сүүлийн захиалгууд
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Хамгийн сүүлд орсон 5 захиалга
              </p>
            </div>

            <Link
              to="/admin/orders"
              className="text-sm font-semibold text-[#0b5a35]"
            >
              Бүгдийг харах
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">№</th>
                  <th className="px-4 py-3">Хэрэглэгч</th>
                  <th className="px-4 py-3">Төрөл</th>
                  <th className="px-4 py-3">Төлөв</th>
                  <th className="px-4 py-3 text-right">Нийт</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {stats.recentOrders?.length > 0 ? (
                  stats.recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {order.orderNumber || order._id}
                      </td>

                      <td className="px-4 py-3">
                        {order.customerName || "-"}
                      </td>

                      <td className="px-4 py-3">
                        {typeLabels[order.orderType] || "-"}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            statusStyles[order.status] ||
                            "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {statusLabels[order.status] || order.status}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-right font-semibold">
                        {formatCurrency(order.totalPrice)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-4 py-10 text-center text-slate-500"
                    >
                      Захиалга олдсонгүй
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Шилдэг бүтээгдэхүүн
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Дууссан захиалгын борлуулалтаар
          </p>

          <div className="mt-5 space-y-3">
            {stats.topProducts?.length > 0 ? (
              stats.topProducts.map((product, index) => (
                <div
                  key={product.name}
                  className="flex items-center justify-between rounded-2xl bg-slate-50 p-4"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      #{index + 1} {product.name}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {product.quantity} ширхэг
                    </p>
                  </div>

                  <p className="font-bold text-[#0b5a35]">
                    {formatCurrency(product.revenue)}
                  </p>
                </div>
              ))
            ) : (
              <p className="rounded-2xl bg-slate-50 p-5 text-sm text-slate-500">
                Борлуулалтын мэдээлэл алга.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="mb-8 grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Нөөцийн анхааруулга
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                5 болон түүнээс цөөн үлдсэн бүтээгдэхүүн
              </p>
            </div>

            <Link
              to="/admin/products"
              className="text-sm font-semibold text-[#0b5a35]"
            >
              Бүтээгдэхүүн
            </Link>
          </div>

          <div className="space-y-3">
            {stats.lowStockItems?.length > 0 ? (
              stats.lowStockItems.map((product) => (
                <div
                  key={product._id}
                  className="flex items-center justify-between rounded-2xl bg-slate-50 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
                      <FiAlertTriangle />
                    </div>

                    <div>
                      <p className="font-semibold text-slate-900">
                        {product.name}
                      </p>
                      <p className="text-sm text-slate-500">
                        {product.stock > 0
                          ? `${product.stock} ширхэг үлдсэн`
                          : "Нөөц дууссан"}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      product.stock > 0
                        ? "bg-amber-50 text-amber-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {product.stock > 0 ? "Цөөн үлдсэн" : "Дууссан"}
                  </span>
                </div>
              ))
            ) : (
              <p className="rounded-2xl bg-green-50 p-5 text-sm text-green-700">
                Нөөц хэвийн байна.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Хэрэглэгчийн мэдээлэл
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Захиалгын утасны дугаараар тооцоолсон
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-5">
              <FiUser className="text-xl text-[#0b5a35]" />
              <p className="mt-4 text-sm text-slate-500">
                Давтагдаагүй хэрэглэгч
              </p>
              <h3 className="mt-1 text-2xl font-bold text-slate-900">
                {stats.customers?.unique || 0}
              </h3>
            </div>

            <div className="rounded-2xl bg-slate-50 p-5">
              <FiUsers className="text-xl text-[#0b5a35]" />
              <p className="mt-4 text-sm text-slate-500">
                Давтан захиалсан
              </p>
              <h3 className="mt-1 text-2xl font-bold text-slate-900">
                {stats.customers?.repeat || 0}
              </h3>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link
              to="/admin/products"
              className="rounded-2xl bg-[#0b5a35] px-5 py-4 text-center font-semibold text-white hover:bg-[#09492b]"
            >
              Бүтээгдэхүүн удирдах
            </Link>

            <Link
              to="/admin/reports"
              className="rounded-2xl bg-slate-100 px-5 py-4 text-center font-semibold text-slate-700 hover:bg-slate-200"
            >
              Тайлан харах
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;