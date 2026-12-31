import type { RainwaterInput, RainwaterResult } from '../types/rainwater';

const toFiniteNumber = (value: number) => (Number.isFinite(value) ? value : 0);

export function calculateRainwater(input: RainwaterInput): RainwaterResult {
  const roofArea = Math.max(0, toFiniteNumber(input.roofArea));
  const rainfall = Math.max(0, toFiniteNumber(input.rainfall));
  const efficiency = Math.min(
    100,
    Math.max(0, toFiniteNumber(input.efficiency)),
  );

  const annualLitres = roofArea * rainfall * (efficiency / 100);
  const monthlyLitres = annualLitres / 12;
  const dailyLitres = annualLitres / 365;

  return {
    annualLitres: Math.round(annualLitres),
    monthlyLitres: Math.round(monthlyLitres),
    dailyLitres: Math.round(dailyLitres),
    tenYearLitres: Math.round(annualLitres * 10),
  };
}
