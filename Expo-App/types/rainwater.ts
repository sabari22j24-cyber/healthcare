export type RainwaterInput = {
  roofArea: number;
  rainfall: number;
  efficiency: number;
};

export type RainwaterResult = {
  annualLitres: number;
  monthlyLitres: number;
  dailyLitres: number;
  tenYearLitres: number;
};
