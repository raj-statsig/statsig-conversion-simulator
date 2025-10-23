export interface User {
  userID: string;
  gender: "male" | "female" | "other";
  country: string;
  age: number;
  preferences: string[];
}

export class UserStore {
  private static countries = [
    "US",
    "CA",
    "UK",
    "DE",
    "FR",
    "JP",
    "AU",
    "BR",
    "IN",
    "CN",
    "MX",
    "IT",
    "ES",
    "NL",
    "SE",
    "NO",
    "DK",
    "FI",
    "CH",
    "AT",
  ];

  private static preferenceCategories = [
    "electronics",
    "clothing",
    "books",
    "sports",
    "home",
    "beauty",
    "toys",
    "automotive",
    "health",
    "food",
    "jewelry",
    "art",
    "music",
    "movies",
    "garden",
    "pets",
    "office",
    "outdoor",
    "fitness",
    "travel",
  ];

  static getUser(userID: string): User {
    const hash = this.hashCode(userID);
    const rng = this.seededRandom(hash);

    const gender = ["male", "female", "other"][Math.floor(rng() * 3)] as
      | "male"
      | "female"
      | "other";
    const country = this.countries[Math.floor(rng() * this.countries.length)];
    const age = Math.floor(rng() * 50) + 18;

    const numPreferences = Math.floor(rng() * 1) + 2;
    const shuffledPreferences = [...this.preferenceCategories].sort(
      () => rng() - 0.5
    );
    const preferences = shuffledPreferences.slice(0, numPreferences);

    return {
      userID,
      gender,
      country,
      age,
      preferences,
    };
  }

  private static hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  private static seededRandom(seed: number) {
    return function () {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
  }

  static userItemClickProb(
    user: User,
    item: { category: string; price: number },
    position: number
  ): number {
    let baseProbability = Math.max(0.01, 0.1 - position * 0.001);

    if (user.preferences.includes(item.category)) {
      baseProbability *= 2.0;
    }

    if (
      user.age < 25 &&
      ["electronics", "sports", "fitness"].includes(item.category)
    ) {
      baseProbability *= 1.3;
    } else if (
      user.age > 40 &&
      ["health", "home", "garden"].includes(item.category)
    ) {
      baseProbability *= 1.3;
    }

    if (
      user.gender === "female" &&
      ["beauty", "jewelry", "clothing"].includes(item.category)
    ) {
      baseProbability *= 1.2;
    } else if (
      user.gender === "male" &&
      ["electronics", "automotive", "sports"].includes(item.category)
    ) {
      baseProbability *= 1.2;
    }

    const priceFactor = this.getPricePreferenceFactor(user, item.price);
    baseProbability *= priceFactor;

    baseProbability *= 0.9 + Math.random() * 0.2;

    return Math.min(0.6, Math.max(0.01, baseProbability));
  }

  private static getPricePreferenceFactor(user: User, price: number): number {
    if (user.age < 25) {
      if (price < 50) return 1.4;
      if (price < 100) return 1.2;
      if (price > 200) return 0.7;
    } else if (user.age > 40) {
      if (price < 50) return 1.1;
      if (price < 200) return 1.3;
      if (price > 500) return 0.8;
    } else {
      if (price < 100) return 1.2;
      if (price < 300) return 1.1;
      if (price > 500) return 0.9;
    }
    return 1.0;
  }
}
