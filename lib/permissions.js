// The areas of the dashboard that can be given to an admin.
export const AREAS = [
  { key: "news", icon: "📣", label: "Announcements", href: "/admin/news" },
  { key: "events", icon: "🗓️", label: "Events", href: "/admin/events" },
  { key: "polls", icon: "🗳️", label: "Polls", href: "/admin/polls" },
  { key: "money", icon: "💰", label: "Money", href: "/admin/money" },
  { key: "teams", icon: "🔀", label: "Teams", href: "/admin/teams" },
  { key: "availability", icon: "📅", label: "Availability", href: "/admin/availability" },
  { key: "equipment", icon: "🎽", label: "Equipment", href: "/admin/equipment" },
  { key: "tactics", icon: "🧠", label: "Tactics", href: "/admin/tactics" },
  { key: "info", icon: "📇", label: "Player info", href: "/admin/info" },
  { key: "squad", icon: "👥", label: "Squad", href: "/admin/squad" },
  { key: "ratings", icon: "⭐", label: "Player ratings", href: "/admin/ratings" },
  { key: "messages", icon: "📬", label: "Messages", href: "/admin/messages" },
  { key: "feedback", icon: "💡", label: "Feedback", href: "/admin/feedback" },
  { key: "notify", icon: "🔔", label: "Notify", href: "/admin/notify" },
  { key: "media", icon: "📸", label: "Gallery", href: "/admin/media" },
  { key: "settings", icon: "⚙️", label: "Site info", href: "/admin/settings" },
  { key: "accounts", icon: "🔑", label: "Player logins", href: null },
];

// "*" is the old "everything" value; otherwise a comma list like "money,events".
export function parsePerms(perms) {
  const value = String(perms || "");
  if (value === "*") return AREAS.map((a) => a.key);
  return value.split(",").filter(Boolean);
}

export function hasPermission(user, area) {
  if (!user || user.role !== "admin") return false;
  if (user.is_owner) return true; // the captain can do everything
  return parsePerms(user.perms).includes(area);
}