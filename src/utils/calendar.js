import { Solar } from 'lunar-javascript';
import { getHoliday } from '../data/holidays.js';
import { formatDateKey, getShiftForDate } from './schedule.js';

export const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

const SOLAR_FESTIVAL_FALLBACK = {
  '01-01': '元旦',
  '02-14': '情人节',
  '03-08': '妇女节',
  '05-01': '劳动节',
  '05-04': '青年节',
  '06-01': '儿童节',
  '10-01': '国庆节',
};

function toLocalDate(year, month, day) {
  return new Date(year, month - 1, day);
}

export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayKey() {
  return toDateKey(new Date());
}

export function getMonthTitle(year, month) {
  return `${year}年 ${String(month).padStart(2, '0')}月`;
}

function getLunarInfo(year, month, day) {
  const solar = Solar.fromYmd(year, month, day);
  const lunar = solar.getLunar();
  const lunarFestivals = lunar.getFestivals();
  const solarFestivals = solar.getFestivals();
  const jieQi = lunar.getJieQi();
  const fallbackFestival = SOLAR_FESTIVAL_FALLBACK[`${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`];
  const festival = [...solarFestivals, ...lunarFestivals, jieQi, fallbackFestival].filter(Boolean)[0] ?? '';

  return {
    monthText: `${lunar.getMonthInChinese()}月`,
    dayText: lunar.getDayInChinese(),
    fullText: `${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    festival,
    jieQi,
    ganZhiYear: lunar.getYearInGanZhi(),
    zodiac: lunar.getYearShengXiao(),
  };
}

export function buildCalendarMonth(year, month, selectedKey = getTodayKey()) {
  const firstDay = toLocalDate(year, month, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const visibleDays = Math.ceil((firstDay.getDay() + daysInMonth) / 7) * 7;
  const start = new Date(firstDay);
  start.setDate(firstDay.getDate() - firstDay.getDay());

  const todayKey = getTodayKey();

  return Array.from({ length: visibleDays }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);

    const dateKey = toDateKey(date);
    const itemYear = date.getFullYear();
    const itemMonth = date.getMonth() + 1;
    const itemDay = date.getDate();
    const lunar = getLunarInfo(itemYear, itemMonth, itemDay);
    const holiday = getHoliday(dateKey);
    const shift = getShiftForDate(formatDateKey(new Date(Date.UTC(itemYear, itemMonth - 1, itemDay))));

    return {
      key: dateKey,
      year: itemYear,
      month: itemMonth,
      day: itemDay,
      weekday: WEEKDAYS[date.getDay()],
      isCurrentMonth: itemMonth === month,
      isToday: dateKey === todayKey,
      isSelected: dateKey === selectedKey,
      lunar,
      holiday,
      shift,
    };
  });
}

export function addMonths(year, month, delta) {
  const next = toLocalDate(year, month + delta, 1);
  return {
    year: next.getFullYear(),
    month: next.getMonth() + 1,
  };
}
