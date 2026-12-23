// Local perks you can trade tokens for (fictional, for the prototype)
export const REWARDS = [
  { id: 'boba', title: 'Boba on the house', where: 'Any boba stop on your route', cost: 80, icon: 'food', color: '#AF52DE' },
  { id: 'coffee', title: 'Free coffee', where: 'Joe’s Coffee · S 1st St', cost: 100, icon: 'food', color: '#FF9500' },
  { id: 'books', title: '10% off books', where: 'A local bookstore downtown', cost: 150, icon: 'library', color: '#34C759' },
  { id: 'museum', title: 'Museum day pass', where: 'San Jose Museum of Art', cost: 250, icon: 'museum', color: '#0A84FF' },
]

export const makeCode = () => `STROLL-${Math.random().toString(36).slice(2, 6).toUpperCase()}`

// Badges, worked out from your walk log, plans and settings
export const BADGES = [
  { id: 'first', title: 'First steps', icon: 'walk', about: 'Finish your first walk.', goal: 1, value: (s) => s.walks },
  { id: 'stops', title: 'Stop hopper', icon: 'flag', about: 'Visit 5 stops along your walks.', goal: 5, value: (s) => s.stops },
  { id: 'early', title: 'Early bird', icon: 'sunrise', about: 'Finish a walk before 9 am.', goal: 1, value: (s) => s.early },
  { id: 'night', title: 'Night owl', icon: 'moon', about: 'Finish a walk after 7 pm.', goal: 1, value: (s) => s.night },
  { id: 'miles', title: '10-mile club', icon: 'trophy', about: 'Walk 10 miles in total.', goal: 10, value: (s) => Math.floor(s.miles) },
  { id: 'neighbor', title: 'Good neighbor', icon: 'tabPeople', about: 'Join a neighbor’s walk from Community.', goal: 1, value: (s) => s.joined },
  { id: 'planner', title: 'Planner', icon: 'calendar', about: 'Plan 3 walks ahead.', goal: 3, value: (s) => s.plans },
  { id: 'streak', title: 'On a roll', icon: 'flame', about: 'Walk 3 days in a row.', goal: 3, value: (s) => s.streak },
  { id: 'explorer', title: 'Explorer', icon: 'star', about: 'Walk to 5 different places.', goal: 5, value: (s) => s.places },
]
