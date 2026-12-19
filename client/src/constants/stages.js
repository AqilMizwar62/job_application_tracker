export const STAGES = [
  {
    id: 'wishlist',
    label: 'Wishlist',
    description: 'Roles saved to review or apply to',
    inkVar: 'var(--stage-wishlist-ink)',
    bgVar: 'var(--stage-wishlist-bg)',
  },
  {
    id: 'applied',
    label: 'Applied',
    description: 'Submitted and awaiting response',
    inkVar: 'var(--stage-applied-ink)',
    bgVar: 'var(--stage-applied-bg)',
  },
  {
    id: 'interview',
    label: 'Interview',
    description: 'Active recruiter screens or loops',
    inkVar: 'var(--stage-interview-ink)',
    bgVar: 'var(--stage-interview-bg)',
  },
  {
    id: 'offer',
    label: 'Offer',
    description: 'Written or verbal offer received',
    inkVar: 'var(--stage-offer-ink)',
    bgVar: 'var(--stage-offer-bg)',
  },
  {
    id: 'rejected',
    label: 'Rejected',
    description: 'Closed or declined opportunities',
    inkVar: 'var(--stage-rejected-ink)',
    bgVar: 'var(--stage-rejected-bg)',
  },
];

export const STAGE_INDEX = {
  wishlist: 0,
  applied: 1,
  interview: 2,
  offer: 3,
  rejected: 4,
};

export function getStageMeta(stage) {
  return STAGES.find((s) => s.id === stage) ?? STAGES[0];
}
