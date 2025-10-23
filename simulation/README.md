# Conversion Event Simulation

This script generates realistic conversion events for Statsig analysis. It's designed to be simple and customizable for beginners.

## Quick Start

1. **Add your Statsig keys** to `shared/statsigAuth.ts`:
   ```typescript
   export const STATSIG_CONFIG = {
     serverKey: "secret-your-server-key-here",
     clientKey: "client-your-client-key-here",
   };
   ```

2. **Run the simulation**:
   ```bash
   npm run conversion-sim:dev
   ```

3. **Check your Statsig console** for the generated events!

## Available Configurations

The script comes with three pre-built configurations:

### Default Configuration
```bash
npm run conversion-sim:dev default
```
- **Events**: `initial_page_visit` → `add_to_cart` → `purchase`
- **Users**: 1,500
- **Conversion rates**: 15% cart, 8% purchase

### E-commerce Configuration
```bash
npm run conversion-sim:dev ecommerce
```
- **Events**: `page_view` → `product_view` → `add_to_cart` → `checkout_start` → `purchase`
- **Users**: 2,000
- **More detailed product journey**

### SaaS Configuration
```bash
npm run conversion-sim:dev saas
```
- **Events**: `landing_page_view` → `signup_form_view` → `signup_complete` → `trial_start` → `subscription_purchase`
- **Users**: 1,000
- **B2B conversion funnel**

## Customizing Events

To create your own events, edit `simulation/config.ts`:

```typescript
export const MY_CUSTOM_CONFIG = {
  totalUsers: 1000,
  concurrencyLimit: 50,
  events: [
    {
      name: "my_event_name",
      probability: 0.25,  // 25% of users trigger this event
      properties: {
        custom_property: "value",
        another_property: 123
      }
    }
  ]
};
```

Then use it in the simulation:
```typescript
const config = getConfig("my_custom");
```

## Event Properties

Each event can have custom properties that will be sent to Statsig:

```typescript
{
  name: "purchase",
  probability: 0.08,
  properties: {
    order_value: 149.99,
    payment_method: "credit_card",
    shipping_method: "standard",
    order_id: "order_123"
  }
}
```

## User Behavior Simulation

The script automatically applies realistic user behavior modifiers:

- **Age-based**: Younger users more likely to add to cart, middle-aged users more likely to purchase
- **Gender-based**: Slight variations in conversion rates
- **Country-based**: Different economic conditions affect purchase rates
- **Preference-based**: Users with relevant preferences have higher conversion rates

## Understanding the Results

The simulation will show:

1. **Event counts**: How many times each event was triggered
2. **Conversion rates**: Percentage of users who completed each step
3. **User journeys**: Different paths users took through your funnel
4. **Demographic breakdown**: How user properties affected conversion

## Tips for Statsig Analysis

1. **Create metrics** for each event in Statsig console
2. **Set up conversion drivers** to analyze which user properties lead to higher conversion
3. **Create cohorts** based on user properties (age, country, preferences)
4. **Run experiments** to test different conversion strategies

## Troubleshooting

- **No events in Statsig?** Check that your server key is correct in `shared/statsigAuth.ts`
- **Wrong conversion rates?** Adjust probabilities in `simulation/config.ts`
- **Need different user properties?** Modify the `applyUserModifiers` function in `conversionSimulation.ts`

## Example Output

```
CONVERSION SIMULATION RESULTS
============================================================
Total Users: 1500
Event Breakdown:
  initial_page_visit: 1500 events (100.00% of users)
  add_to_cart: 225 events (15.00% of users)
  purchase: 120 events (8.00% of users)

Conversion Rates:
  Visit to Cart: 15.00%
  Visit to Purchase: 8.00%
  Cart to Purchase: 53.33%

User Journey Analysis:
  initial_page_visit: 1275 users (85.0%)
  initial_page_visit -> add_to_cart: 105 users (7.0%)
  initial_page_visit -> add_to_cart -> purchase: 120 users (8.0%)
```
