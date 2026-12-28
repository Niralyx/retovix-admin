import { appConfig } from '@/config/app.config';
import { addDays, addMonths, startOfMonth } from '@/utils/date';
import type { PlanWish, ShopStatus, Subscription } from '../services/shops.service';

export const STATUS_LABELS: Record<ShopStatus, string> = { active: 'Active', suspended: 'Suspended', provisioning: 'Being set up', provisioning_failed: 'Setup failed', archived: 'Archived' };

export function trialText({ status, trialDaysLeft, plan }: Subscription) {
  if (status === 'trialing') return trialDaysLeft === 1 ? 'Trial, last day' : `Trial, ${trialDaysLeft} days left`;
  if (status === 'trial_ended') return 'Trial ended';
  return plan === 'free' ? '' : 'Paid';
}

export const wishText = ({ plan, planName, billing }: PlanWish) => (plan === 'free' ? planName : `${planName}, billed ${billing}`);

/** The day of a moment, in the timezone of the shop. */
export const dayIn = (moment: string, timezone: string) => new Date(moment).toLocaleDateString('sv-SE', { timeZone: timezone });

export const moneyIn = (currency: string) => {
  const money = new Intl.NumberFormat(appConfig.locale, { style: 'currency', currency });
  return (amount: number) => money.format(amount);
};

/** Days that are asked for often. */
export function presetsOf(today: string) {
  const month = startOfMonth(today);
  const yesterday = addDays(today, -1);
  return [
    { label: 'Today', range: { start: today, end: today } },
    { label: 'Yesterday', range: { start: yesterday, end: yesterday } },
    { label: 'Last 7 days', range: { start: addDays(today, -6), end: today } },
    { label: 'This month', range: { start: month, end: today } },
    { label: 'Last month', range: { start: addMonths(month, -1), end: addDays(month, -1) } },
    { label: 'Last 3 months', range: { start: addMonths(month, -3), end: addDays(month, -1) } },
  ];
}
