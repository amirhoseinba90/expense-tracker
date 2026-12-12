// Categories and sample data for the first visit
const CATEGORIES = {
  expense: [
    { id: "food", label: "خوراک", icon: "🍔", color: "#f97316" },
    { id: "transport", label: "حمل‌ونقل", icon: "🚕", color: "#0ea5e9" },
    { id: "bills", label: "قبوض", icon: "💡", color: "#eab308" },
    { id: "shopping", label: "خرید", icon: "🛍️", color: "#ec4899" },
    { id: "health", label: "سلامت", icon: "💊", color: "#14b8a6" },
    { id: "fun", label: "تفریح", icon: "🎬", color: "#8b5cf6" },
    { id: "other", label: "سایر", icon: "📦", color: "#64748b" }
  ],
  income: [
    { id: "salary", label: "حقوق", icon: "💼", color: "#16a34a" },
    { id: "freelance", label: "پروژه", icon: "💻", color: "#22c55e" },
    { id: "gift", label: "هدیه", icon: "🎁", color: "#84cc16" }
  ]
};

function isoDaysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

const SAMPLE_TRANSACTIONS = [
  { title: "حقوق ماهانه", amount: 25000000, type: "income", category: "salary", date: isoDaysAgo(9) },
  { title: "طراحی لندینگ پیج", amount: 6000000, type: "income", category: "freelance", date: isoDaysAgo(4) },
  { title: "خرید سوپرمارکت", amount: 1850000, type: "expense", category: "food", date: isoDaysAgo(1) },
  { title: "اسنپ تا محل کار", amount: 320000, type: "expense", category: "transport", date: isoDaysAgo(2) },
  { title: "قبض اینترنت", amount: 450000, type: "expense", category: "bills", date: isoDaysAgo(3) },
  { title: "سینما با دوستان", amount: 600000, type: "expense", category: "fun", date: isoDaysAgo(5) },
  { title: "کفش ورزشی", amount: 3200000, type: "expense", category: "shopping", date: isoDaysAgo(6) },
  { title: "داروخانه", amount: 280000, type: "expense", category: "health", date: isoDaysAgo(7) }
].map((tx, i) => ({ id: `sample-${i}`, ...tx }));
