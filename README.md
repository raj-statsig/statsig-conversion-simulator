# 🎯 Statsig Conversion Event Simulator

**Generate realistic conversion events for Statsig analysis - No coding required!**

## 🚀 Quick Start (3 Steps)

### Step 1: Install
```bash
npm install
```

### Step 2: Setup (Guided)
```bash
npm run setup
```
This will ask you for your Statsig keys and guide you through everything!

### Step 3: Check Results
Go to your [Statsig console](https://console.statsig.com) to see the generated events!

---

## 🎮 What This Does

This tool generates realistic conversion events like:
- **Page visits** → **Add to cart** → **Purchase**
- **Landing page** → **Signup** → **Trial** → **Subscription**

Perfect for:
- ✅ Testing Statsig's conversion drivers feature
- ✅ Demo data for presentations
- ✅ Understanding conversion funnels
- ✅ A/B testing preparation

---

## 🛠️ Manual Commands (Optional)

If you want to run simulations manually:

```bash
# Default e-commerce funnel
npm run conversion-sim:dev

# Detailed e-commerce funnel  
npm run conversion-sim:dev ecommerce

# SaaS conversion funnel
npm run conversion-sim:dev saas
```

---

## 🔧 Customization (Advanced)

Want to change the events? Edit `simulation/config.ts`:

```typescript
{
  name: "my_event",
  probability: 0.25,  // 25% of users
  properties: {
    custom_property: "value"
  }
}
```

---

## 📊 Sample Output

```
CONVERSION SIMULATION RESULTS
============================================================
Total Users: 1000
Event Breakdown:
  initial_page_visit: 980 events (98.0% of users)
  add_to_cart: 150 events (15.0% of users)
  purchase: 12 events (1.2% of users)

Conversion Rates:
  Visit to Cart: 15.31%
  Visit to Purchase: 1.22%
  Cart to Purchase: 8.00%
```

---

## ❓ Need Help?

1. **No events in Statsig?** → Check your keys in `shared/statsigAuth.ts`
2. **Wrong conversion rates?** → Edit probabilities in `simulation/config.ts`
3. **Want different events?** → Modify `simulation/config.ts`

---

## 🎯 Perfect For

- **Product Managers** - Generate demo data
- **Data Analysts** - Test conversion analysis
- **Sales Teams** - Show Statsig capabilities
- **Anyone** - Learn about conversion funnels

**No coding experience needed!** 🎉