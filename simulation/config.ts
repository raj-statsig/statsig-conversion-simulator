// Simple Configuration File for Conversion Simulation
// Modify these values to customize your event simulation
// Default funnel for conversion simulation (edit as needed!)
export const SIMULATION_CONFIG = {
  // Basic settings
  totalUsers: 1200,           // Number of users to simulate
  concurrencyLimit: 50,       // How many users to process at once
  
  // Event definitions - modify probabilities and properties as needed
  events: [
    {
      name: "initial_page_visit",
      probability: 1.0,       // 100% of users visit the page
      properties: {
        page_type: "homepage",
        referrer: "direct",
        device: "desktop",
        session_id: "session_123"
      }
    },
    {
      name: "add_to_cart",
      probability: 0.20,      // 20% of visitors add to cart
      properties: {
        product_category: "electronics",
        product_price: 99.99,
        cart_value: 99.99,
        product_id: "prod_123"
      }
    },
    {
      name: "purchase",
      probability: 0.12,      // 12% of visitors make a purchase (higher base rate)
      properties: {
        order_value: 149.99,
        payment_method: "credit_card",
        shipping_method: "standard",
        order_id: "order_123"
      }
    }
  ]
};

// Alternative configurations for different scenarios
export const ECOMMERCE_CONFIG = {
  totalUsers: 2000,
  concurrencyLimit: 75,
  events: [
    {
      name: "page_view",
      probability: 1.0,
      properties: {
        page_type: "product_listing",
        referrer: "google",
        device: "mobile"
      }
    },
    {
      name: "product_view",
      probability: 0.4,
      properties: {
        product_category: "clothing",
        product_price: 49.99,
        product_id: "shirt_001"
      }
    },
    {
      name: "add_to_cart",
      probability: 0.12,
      properties: {
        product_category: "clothing",
        product_price: 49.99,
        cart_value: 49.99,
        quantity: 1
      }
    },
    {
      name: "checkout_start",
      probability: 0.08,
      properties: {
        cart_value: 49.99,
        items_count: 1
      }
    },
    {
      name: "purchase",
      probability: 0.06,
      properties: {
        order_value: 49.99,
        payment_method: "paypal",
        shipping_method: "free"
      }
    }
  ]
};

export const SAAS_CONFIG = {
  totalUsers: 1000,
  concurrencyLimit: 50,
  events: [
    {
      name: "landing_page_view",
      probability: 1.0,
      properties: {
        page_type: "landing",
        referrer: "linkedin",
        device: "desktop"
      }
    },
    {
      name: "signup_form_view",
      probability: 0.3,
      properties: {
        form_type: "registration",
        page_section: "hero"
      }
    },
    {
      name: "signup_complete",
      probability: 0.15,
      properties: {
        signup_method: "email",
        plan_selected: "free"
      }
    },
    {
      name: "trial_start",
      probability: 0.1,
      properties: {
        trial_duration: 14,
        plan_type: "premium"
      }
    },
    {
      name: "subscription_purchase",
      probability: 0.05,
      properties: {
        plan_type: "premium",
        billing_cycle: "monthly",
        price: 29.99
      }
    }
  ]
};

// Helper function to get config by name
export function getConfig(configName: string = "default") {
  switch (configName.toLowerCase()) {
    case "ecommerce":
      return ECOMMERCE_CONFIG;
    case "saas":
      return SAAS_CONFIG;
    default:
      return SIMULATION_CONFIG;
  }
}
