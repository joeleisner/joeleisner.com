const monthYear = new Intl.DateTimeFormat("en-US", {
	month: "short",
	year: "numeric",
	timeZone: "UTC",
});
const long = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "numeric",
	year: "numeric",
	timeZone: "UTC",
});

/** "Dec 2026" */
export const formatMonthYear = (date: Date) => monthYear.format(date);
/** "Dec 1, 2026" */
export const formatDate = (date: Date) => long.format(date);
