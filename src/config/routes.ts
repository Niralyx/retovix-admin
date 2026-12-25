// Every path in the app. Never write a path as a string elsewhere.
export const ROUTES = {
  home: '/',
  login: '/login',
  shops: '/shops',
  shop: '/shops/:shopId',
  shopSales: '/shops/:shopId/sales',
  shopActivity: '/shops/:shopId/activity',
  activity: '/activity',
  releases: '/releases',
  newRelease: '/releases/new',
  release: '/releases/:releaseId',
} as const;
