# 💰 Kharjnameh | Personal Expense Tracker

A responsive, Persian RTL personal finance tracker built with pure **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)**. No frameworks, no build tools, no backend.

🔗 **Live Demo:** [View Live Site](https://amirhoseinba90.github.io/expense-tracker/)

---

## ✨ Features

- **Income & Expense Tracking:** Add transactions with title, amount, category, and date.
- **Live Summary:** Balance, total income, and total expense update instantly.
- **Monthly Budget:** Set a budget and track spending with a color-coded progress bar.
- **Canvas Doughnut Chart:** Expense breakdown by category, drawn with the Canvas API (no chart library).
- **Search & Filters:** Filter by type and category, and search by title.
- **CSV Export:** Download all transactions as a UTF-8 CSV file that opens correctly in Excel.
- **Light & Dark Mode:** Respects system preference and remembers your choice.
- **Persistent Data:** Transactions, budget, and theme are saved in `localStorage`.
- **Accessible & Responsive:** Semantic markup, ARIA labels, keyboard focus states, and reduced-motion support.

---

## 🛠️ Tech Stack

- **HTML5:** Semantic structure with RTL support
- **CSS3:** Custom properties, Grid, Flexbox, transitions
- **JavaScript (ES6+):** DOM rendering, event delegation, Canvas API, `localStorage`, Blob API
- **Font:** [Vazirmatn](https://github.com/rastikerdar/vazirmatn)

---

## 📂 Project Structure

```text
expense-tracker/
├── index.html      # Page markup and sections
├── css/
│   └── style.css   # Theme tokens, layout, responsive rules
└── js/
    ├── data.js     # Categories and sample transactions
    └── app.js      # State, rendering, chart, filters, budget, export
```

---

## 🚀 Getting Started

```bash
git clone https://github.com/amirhoseinba90/expense-tracker.git
cd expense-tracker
```

Open `index.html` in your browser. No installation is needed.

---

## ⚠️ Notes

This is a front-end practice project. Data is stored only in your browser and is not synced anywhere.

## 👨‍💻 Author

**Amirhosein Baghjari**
