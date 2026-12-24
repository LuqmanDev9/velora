
import { products } from "@/data/products";

export function getRecommendations(answers) {
  const recommendations = products.map((product) => {
    let score = 0;

    // Category preference
    if (
      answers.category === "Anyone" ||
      answers.category === product.category
    ) {
      score += 2;
    }

    // Fragrance family
    if (answers.family === product.family) {
      score += 4;
    }

    // Personality and mood
    if (answers.mood === product.mood) {
      score += 3;
    }

    // Occasion
    if (
      answers.occasion === "Any occasion" ||
      product.occasions.includes(answers.occasion)
    ) {
      score += 2;
    }

    // Budget preference
    const matchesBudget =
      answers.budget === "Any budget" ||
      (answers.budget === "Under $150" &&
        product.price < 150) ||
      (answers.budget === "$150 – $170" &&
        product.price >= 150 &&
        product.price <= 170) ||
      (answers.budget === "Above $170" &&
        product.price > 170);

    if (matchesBudget) {
      score += 3;
    }

    return {
      ...product,
      score,
      matchesBudget,
      matchPercentage: Math.round((score / 14) * 100),
    };
  });

  return recommendations.sort(
    (a, b) =>
      b.score - a.score ||
      Number(b.matchesBudget) - Number(a.matchesBudget) ||
      a.price - b.price
  );
}
