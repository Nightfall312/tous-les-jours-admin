const Product = require("../models/Product");
const Category = require("../models/Category");
const Order = require("../models/Order");
const Job = require("../models/Job");
const CareerApplication = require("../models/CareerApplication");

const startOfDay = (date = new Date()) => {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
};

const startOfWeek = (date = new Date()) => {
  const result = startOfDay(date);
  const day = result.getDay();
  const difference = day === 0 ? 6 : day - 1;

  result.setDate(result.getDate() - difference);
  return result;
};

const startOfMonth = (date = new Date()) => {
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

const getRevenue = async (createdAtFilter = null) => {
  const match = {
    status: "completed",
  };

  if (createdAtFilter) {
    match.createdAt = createdAtFilter;
  }

  const result = await Order.aggregate([
    {
      $match: match,
    },
    {
      $group: {
        _id: null,
        total: {
          $sum: "$totalPrice",
        },
      },
    },
  ]);

  return result[0]?.total || 0;
};

const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const todayStart = startOfDay(now);
    const weekStart = startOfWeek(now);
    const monthStart = startOfMonth(now);

    const [
      totalProducts,
      totalCategories,
      lowStockProducts,
      outOfStockProducts,
      lowStockItems,

      totalOrders,
      todayOrders,
      newOrders,
      preparingOrders,
      readyOrders,
      outForDeliveryOrders,
      completedOrders,
      cancelledOrders,

      todayRevenue,
      weekRevenue,
      monthRevenue,
      totalRevenue,

      totalJobs,
      activeJobs,
      totalApplications,
      newApplications,

      recentOrders,
      completedOrderItems,
    ] = await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),

      Product.countDocuments({
        stock: {
          $gt: 0,
          $lte: 5,
        },
      }),

      Product.countDocuments({
        stock: {
          $lte: 0,
        },
      }),

      Product.find({
        stock: {
          $lte: 5,
        },
      })
        .select("name stock images isAvailable")
        .sort({
          stock: 1,
        })
        .limit(6),

      Order.countDocuments(),

      Order.countDocuments({
        createdAt: {
          $gte: todayStart,
        },
      }),

      Order.countDocuments({
        status: "new",
      }),

      Order.countDocuments({
        status: "preparing",
      }),

      Order.countDocuments({
        status: "readyForPickup",
      }),

      Order.countDocuments({
        status: "outForDelivery",
      }),

      Order.countDocuments({
        status: "completed",
      }),

      Order.countDocuments({
        status: "cancelled",
      }),

      getRevenue({
        $gte: todayStart,
      }),

      getRevenue({
        $gte: weekStart,
      }),

      getRevenue({
        $gte: monthStart,
      }),

      getRevenue(),

      Job.countDocuments(),

      Job.countDocuments({
        isActive: true,
      }),

      CareerApplication.countDocuments(),

      CareerApplication.countDocuments({
        status: "new",
      }),

      Order.find()
        .select(
          "orderNumber customerName phone orderType status totalPrice createdAt"
        )
        .sort({
          createdAt: -1,
        })
        .limit(5),

      Order.find({
        status: "completed",
      }).select("items"),
    ]);

    const productMap = {};

    completedOrderItems.forEach((order) => {
      order.items?.forEach((item) => {
        const name = item.name || "Нэргүй бүтээгдэхүүн";
        const quantity = Number(item.qty || 0);
        const price = Number(item.price || 0);

        if (!productMap[name]) {
          productMap[name] = {
            name,
            quantity: 0,
            revenue: 0,
          };
        }

        productMap[name].quantity += quantity;
        productMap[name].revenue += quantity * price;
      });
    });

    const topProducts = Object.values(productMap)
      .sort((a, b) => {
        if (b.quantity !== a.quantity) {
          return b.quantity - a.quantity;
        }

        return b.revenue - a.revenue;
      })
      .slice(0, 5);

    const customerPhoneCounts = await Order.aggregate([
      {
        $match: {
          phone: {
            $nin: [null, ""],
          },
        },
      },
      {
        $group: {
          _id: "$phone",
          orderCount: {
            $sum: 1,
          },
        },
      },
    ]);

    const uniqueCustomers = customerPhoneCounts.length;

    const repeatCustomers = customerPhoneCounts.filter(
      (customer) => customer.orderCount > 1
    ).length;

    res.json({
      revenue: {
        today: todayRevenue,
        week: weekRevenue,
        month: monthRevenue,
        total: totalRevenue,
      },

      orders: {
        today: todayOrders,
        new: newOrders,
        preparing: preparingOrders,
        ready: readyOrders,
        outForDelivery: outForDeliveryOrders,
        completed: completedOrders,
        cancelled: cancelledOrders,
        total: totalOrders,
      },

      products: {
        total: totalProducts,
        lowStock: lowStockProducts,
        outOfStock: outOfStockProducts,
      },

      categories: {
        total: totalCategories,
      },

      careers: {
        jobs: totalJobs,
        activeJobs,
        applications: totalApplications,
        newApplications,
      },

      customers: {
        unique: uniqueCustomers,
        repeat: repeatCustomers,
      },

      recentOrders,
      topProducts,
      lowStockItems,
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    res.status(500).json({
      message: "Хянах самбарын мэдээлэл авахад алдаа гарлаа",
      error: error.message,
    });
  }
};

module.exports = {
  getDashboardStats,
};