import { User, UserStore } from "../shared/User";
import { STATSIG_CONFIG } from "../shared/statsigAuth";
import Statsig from "statsig-node";
import { getConfig } from "./config";

// Configuration for easy customization
interface EventConfig {
  name: string;
  probability: number;
  properties: Record<string, any>;
}

interface ConversionConfig {
  events: EventConfig[];
  totalUsers: number;
  concurrencyLimit: number;
}

// Default configuration - easily customizable
const DEFAULT_CONFIG: ConversionConfig = getConfig("default");

interface SimulationResult {
  userID: string;
  eventsTriggered: string[];
  user: User;
  conversionPath: string[];
}

class ConversionSimulationRunner {
  private config: ConversionConfig;
  private results: SimulationResult[] = [];
  private statsigInitialized = false;
  private stats = {
    totalUsers: 0,
    successfulEvents: 0,
    failedEvents: 0,
    eventCounts: new Map<string, number>(),
    conversionRates: new Map<string, number>(),
  };

  constructor(config: ConversionConfig = DEFAULT_CONFIG) {
    this.config = config;
  }

  async runSimulation() {
    console.log(`Starting conversion simulation with ${this.config.totalUsers} users`);
    console.log("=".repeat(60));
    console.log("Events to simulate:");
    this.config.events.forEach(event => {
      console.log(`  - ${event.name}: ${(event.probability * 100).toFixed(1)}% probability`);
    });
    console.log("=".repeat(60));

    await this.initializeStatsig();
    
    const startTime = Date.now();
    const userIDs = this.generateUserIDs(this.config.totalUsers);
    
    await this.processUsersWithConcurrency(userIDs);
    
    const endTime = Date.now();
    const totalTime = endTime - startTime;
    
    this.printResults(totalTime);
  }

  private async initializeStatsig(): Promise<void> {
    try {
      console.log("Attempting to initialize Statsig...");
      
      if (STATSIG_CONFIG.serverKey?.length > 20) {
        console.log("Initializing Statsig with server key...");
        const statsig = await Statsig.initialize(STATSIG_CONFIG.serverKey);
        this.statsigInitialized = statsig.success;
        if (this.statsigInitialized) {
          console.log("Statsig server initialized successfully for simulation");
        } else {
          console.error("Failed to initialize Statsig");
        }
      } else {
        console.log("Statsig server key not provided, running simulation without Statsig logging");
      }
    } catch (error) {
      console.error("Failed to initialize Statsig for simulation:", error);
      this.statsigInitialized = false;
    }
  }

  private generateUserIDs(count: number): string[] {
    const userIDs: string[] = [];
    for (let i = 0; i < count; i++) {
      userIDs.push(`conv_user_${Math.floor(Math.random() * 1000000)}`);
    }
    return userIDs;
  }

  private async processUsersWithConcurrency(userIDs: string[]): Promise<void> {
    const chunks = this.chunkArray(userIDs, this.config.concurrencyLimit);
    const totalChunks = chunks.length;

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const progress = ((i + 1) / totalChunks) * 100;
      const progressBar = this.createProgressBar(progress);

      const fullLine = `Progress: [${progressBar}] ${progress.toFixed(1)}% | Batch ${i + 1}/${totalChunks}`;
      process.stdout.write(`\r${fullLine}`);

      const promises = chunk.map((userID) => this.processSingleUser(userID));
      await Promise.all(promises);

      if (i < chunks.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    }
  }

  private async processSingleUser(userID: string): Promise<void> {
    this.stats.totalUsers++;

    try {
      const user = UserStore.getUser(userID);
      const eventsTriggered: string[] = [];
      const conversionPath: string[] = [];

      // Simulate user journey through the conversion funnel
      for (const eventConfig of this.config.events) {
        const shouldTrigger = this.shouldTriggerEvent(eventConfig, user, eventsTriggered);
        
        if (shouldTrigger) {
          eventsTriggered.push(eventConfig.name);
          conversionPath.push(eventConfig.name);
          
          await this.logEvent(userID, eventConfig, user);
          this.stats.successfulEvents++;
          
          // Update event count
          const currentCount = this.stats.eventCounts.get(eventConfig.name) || 0;
          this.stats.eventCounts.set(eventConfig.name, currentCount + 1);
        } else {
          // If user doesn't trigger this event, they exit the funnel
          break;
        }
      }

      const result: SimulationResult = {
        userID,
        eventsTriggered,
        user,
        conversionPath,
      };

      this.results.push(result);
    } catch (error) {
      console.error(`Failed to process user ${userID}:`, error);
      this.stats.failedEvents++;
    }
  }

  private shouldTriggerEvent(eventConfig: EventConfig, user: User, previousEvents: string[]): boolean {
    // Base probability from config
    let probability = eventConfig.probability;

    // Apply user-specific modifiers based on user properties
    probability = this.applyUserModifiers(probability, eventConfig, user);

    // Apply funnel-based modifiers - users who completed previous steps are more likely to continue
    probability = this.applyFunnelModifiers(probability, eventConfig, previousEvents);

    // Add some randomness
    probability *= (0.9 + Math.random() * 0.2);

    return Math.random() < probability;
  }

  private applyUserModifiers(baseProbability: number, eventConfig: EventConfig, user: User): number {
    let modifiedProbability = baseProbability;

    // Age-based modifiers
    if (eventConfig.name === "add_to_cart") {
      if (user.age < 25) {
        modifiedProbability *= 1.3; // Young users more likely to add to cart
      } else if (user.age > 50) {
        modifiedProbability *= 0.8; // Older users less likely
      }
    }

    if (eventConfig.name === "purchase") {
      if (user.age > 30 && user.age < 45) {
        modifiedProbability *= 1.4; // Prime earning years
      } else if (user.age < 25) {
        modifiedProbability *= 0.7; // Less disposable income
      }
    }

    // Gender-based modifiers
    if (eventConfig.name === "add_to_cart") {
      if (user.gender === "female") {
        modifiedProbability *= 1.2; // Slightly higher cart addition rate
      }
    }

    // Country-based modifiers (simulate different economic conditions)
    const highValueCountries = ["US", "CA", "UK", "DE", "AU", "CH"];
    const emergingMarkets = ["IN", "BR", "MX", "CN"];
    
    if (eventConfig.name === "purchase") {
      if (highValueCountries.includes(user.country)) {
        modifiedProbability *= 1.3;
      } else if (emergingMarkets.includes(user.country)) {
        modifiedProbability *= 0.8;
      }
    }

    // Preference-based modifiers
    if (eventConfig.name === "add_to_cart") {
      const electronicsPreference = user.preferences.includes("electronics");
      if (electronicsPreference) {
        modifiedProbability *= 1.2; // Electronics enthusiasts more likely to add to cart
      }
    }

    return Math.min(1.0, Math.max(0.01, modifiedProbability));
  }

  private applyFunnelModifiers(baseProbability: number, eventConfig: EventConfig, previousEvents: string[]): number {
    let modifiedProbability = baseProbability;

    // Users who add to cart are much more likely to purchase
    if (eventConfig.name === "purchase" && previousEvents.includes("add_to_cart")) {
      modifiedProbability *= 3.0; // 3x higher chance if they added to cart
    }

    // Users who viewed the page are more likely to add to cart
    if (eventConfig.name === "add_to_cart" && previousEvents.includes("initial_page_visit")) {
      modifiedProbability *= 1.5; // 1.5x higher chance if they visited
    }

    // Users who viewed the page are more likely to purchase (even without adding to cart)
    if (eventConfig.name === "purchase" && previousEvents.includes("initial_page_visit")) {
      modifiedProbability *= 1.2; // Slight boost for page visitors
    }

    return Math.min(1.0, Math.max(0.01, modifiedProbability));
  }

  private async logEvent(userID: string, eventConfig: EventConfig, user: User): Promise<void> {
    if (this.statsigInitialized) {
      try {
        const statsigUser = {
          userID,
          country: user.country,
          custom: {
            gender: user.gender,
            age: user.age,
            preferences: user.preferences.join(","),
          },
        };

        // Merge event properties with user properties
        const eventProperties = {
          ...eventConfig.properties,
          userID,
          gender: user.gender,
          country: user.country,
          age: user.age,
          preferences: user.preferences.join(","),
        };

        Statsig.logEvent(statsigUser, eventConfig.name, 1, eventProperties);
      } catch (error) {
        console.error(`Failed to log event ${eventConfig.name} to Statsig:`, error);
      }
    }
  }

  private createProgressBar(percentage: number): string {
    const barLength = 50;
    const filledLength = Math.round((percentage / 100) * barLength);
    const emptyLength = barLength - filledLength;
    return "█".repeat(filledLength) + "░".repeat(emptyLength);
  }

  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  private printResults(totalTime: number): void {
    console.log("\n" + "=".repeat(60));
    console.log("CONVERSION SIMULATION RESULTS");
    console.log("=".repeat(60));

    console.log(`Total Time: ${totalTime}ms`);
    console.log(`Total Users: ${this.stats.totalUsers}`);
    console.log(`Successful Events: ${this.stats.successfulEvents}`);
    console.log(`Failed Events: ${this.stats.failedEvents}`);

    console.log(`\nEvent Breakdown:`);
    this.stats.eventCounts.forEach((count, eventName) => {
      const rate = (count / this.stats.totalUsers) * 100;
      console.log(`  ${eventName}: ${count} events (${rate.toFixed(2)}% of users)`);
    });

    // Calculate conversion rates
    console.log(`\nConversion Rates:`);
    const visitCount = this.stats.eventCounts.get("initial_page_visit") || 0;
    const cartCount = this.stats.eventCounts.get("add_to_cart") || 0;
    const purchaseCount = this.stats.eventCounts.get("purchase") || 0;

    if (visitCount > 0) {
      console.log(`  Visit to Cart: ${((cartCount / visitCount) * 100).toFixed(2)}%`);
      console.log(`  Visit to Purchase: ${((purchaseCount / visitCount) * 100).toFixed(2)}%`);
    }
    if (cartCount > 0) {
      console.log(`  Cart to Purchase: ${((purchaseCount / cartCount) * 100).toFixed(2)}%`);
    }

    // User journey analysis
    console.log(`\nUser Journey Analysis:`);
    const journeyStats = new Map<string, number>();
    this.results.forEach(result => {
      const journey = result.conversionPath.join(" -> ");
      journeyStats.set(journey, (journeyStats.get(journey) || 0) + 1);
    });

    journeyStats.forEach((count, journey) => {
      const percentage = (count / this.stats.totalUsers) * 100;
      console.log(`  ${journey}: ${count} users (${percentage.toFixed(1)}%)`);
    });

    console.log("\n" + "=".repeat(60));
  }
}

// Export for easy customization
export { ConversionSimulationRunner, DEFAULT_CONFIG, ConversionConfig, EventConfig };

async function main() {
  try {
    console.log("Starting Conversion Simulation...");
    console.log("This script generates realistic conversion events for Statsig analysis");
    console.log("=".repeat(60));

    // Get command line argument for config type, or use default
    const configType = process.argv[2] || "default";
    console.log(`Using configuration: ${configType}`);
    
    // You can easily switch between different configurations:
    // npm run conversion-sim ecommerce
    // npm run conversion-sim saas
    // npm run conversion-sim default
    const config = getConfig(configType);
    
    console.log(`Configuration loaded: ${config.totalUsers} users, ${config.events.length} events`);
    console.log("Events:");
    config.events.forEach(event => {
      console.log(`  - ${event.name}: ${(event.probability * 100).toFixed(1)}%`);
    });

    const runner = new ConversionSimulationRunner(config);
    await runner.runSimulation();

    console.log("\nSimulation completed successfully!");
    console.log("Check your Statsig console for the generated events!");
    console.log("\nTo customize events, edit simulation/config.ts");
  } catch (error) {
    console.error("Simulation failed:", error);
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error("Fatal error in simulation:", error);
    process.exit(1);
  });
}
