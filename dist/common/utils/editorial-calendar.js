"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.editorialPeriods = editorialPeriods;
const portoNovo = new Intl.DateTimeFormat('fr-CA', {
    timeZone: 'Africa/Porto-Novo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});
function editorialPeriods(now = new Date()) {
    const parts = portoNovo.formatToParts(now);
    const year = Number(parts.find(part => part.type === 'year').value);
    const month = Number(parts.find(part => part.type === 'month').value) - 1;
    const day = Number(parts.find(part => part.type === 'day').value);
    const date = new Date(Date.UTC(year, month, day));
    const daysSinceMonday = (date.getUTCDay() + 6) % 7;
    const isoDay = (month, day) => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
    return {
        today: isoDay(month, day),
        week: isoDay(month, day - daysSinceMonday),
        month: isoDay(month, 1),
        year: isoDay(0, 1),
    };
}
//# sourceMappingURL=editorial-calendar.js.map