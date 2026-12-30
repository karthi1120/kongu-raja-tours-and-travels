import type { FoodSelectionOption, TourPackage } from '../types/travel';

export interface PackagePricingSummary {
  packagePricePerPerson: number;
  foodAddonPricePerPerson: number;
  perPersonTotal: number;
  passengerCount: number;
  totalAmount: number;
}

export function getAllowedFoodOptions(pkg?: TourPackage | null): FoodSelectionOption[] {
  if (!pkg || !pkg.foodAvailable) {
    return ['Without Food'];
  }
  const type = pkg.foodType || 'Both';
  if (type === 'Veg') return ['Without Food', 'Veg'];
  if (type === 'Non-Veg') return ['Without Food', 'Non-Veg'];
  return ['Without Food', 'Veg', 'Non-Veg'];
}

export function getFoodAddonPrice(
  pkg: TourPackage | null | undefined,
  foodSelection: FoodSelectionOption
): number {
  if (!pkg || !pkg.foodAvailable || foodSelection === 'Without Food') {
    return 0;
  }
  if (foodSelection === 'Veg') {
    return Math.max(0, Number(pkg.vegFoodPrice) || 0);
  }
  if (foodSelection === 'Non-Veg') {
    return Math.max(0, Number(pkg.nonVegFoodPrice) || 0);
  }
  return 0;
}

export function calculatePackagePricing(
  pkg: TourPackage | null | undefined,
  foodSelection: FoodSelectionOption,
  passengerCount: number
): PackagePricingSummary {
  const safeCount = Math.max(1, Math.floor(Number(passengerCount) || 1));
  const packagePricePerPerson = Math.max(0, Number(pkg?.samplePricePerPerson) || 0);
  const foodAddonPricePerPerson = getFoodAddonPrice(pkg, foodSelection);
  const perPersonTotal = packagePricePerPerson + foodAddonPricePerPerson;

  return {
    packagePricePerPerson,
    foodAddonPricePerPerson,
    perPersonTotal,
    passengerCount: safeCount,
    totalAmount: perPersonTotal * safeCount,
  };
}
