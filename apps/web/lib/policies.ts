import { PrivatePolicy, CATEGORY_DESCRIPTIONS } from "../../../packages/agentlock-sdk/src/types";

export const DEFAULT_PRIVATE_POLICY: PrivatePolicy = {
  maxSpendingLimit: 500,
  allowedCategories: [1, 2, 3, 4, 5], // 1: Travel, 2: Software, 3: Productivity, 4: Food, 5: Domain
  maxDailyActions: 3,
  active: true,
};

export { CATEGORY_DESCRIPTIONS };
