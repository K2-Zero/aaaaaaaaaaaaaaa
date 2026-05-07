export const SCHEDULE_ANCHOR = '2026-03-04';

export const SHIFT_SEQUENCE = [
  '白后夜',
  '前夜班',
  '休息',
  '白后夜',
  '前夜班',
  '休息',
  '白后夜',
  '前夜班',
  '休息',
  '白后夜',
  '前夜班',
  '大休班',
  '大休班',
  '大休班',
  '大休班',
  '大休班',
  '大休班',
  '大休班',
  '大休班',
  '大休班',
];

export const SHIFT_META = {
  白后夜: {
    key: 'late',
    label: '白后夜',
    tone: 'shift-late',
    summary: '白班后接夜班节奏',
  },
  前夜班: {
    key: 'night',
    label: '前夜班',
    tone: 'shift-night',
    summary: '夜班前段',
  },
  休息: {
    key: 'rest',
    label: '休息',
    tone: 'shift-rest',
    summary: '常规休息日',
  },
  大休班: {
    key: 'longRest',
    label: '大休班',
    tone: 'shift-long-rest',
    summary: '连续大休阶段',
  },
};

const DAY_MS = 24 * 60 * 60 * 1000;
const LONG_REST_START_INDEX = SHIFT_SEQUENCE.findIndex((shift) => shift === '大休班');
const LONG_REST_LENGTH = SHIFT_SEQUENCE.filter((shift) => shift === '大休班').length;

export function parseDateInput(value) {
  if (value instanceof Date) {
    return new Date(Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()));
  }

  const [year, month, day] = String(value).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function formatDateKey(value) {
  const date = value instanceof Date ? value : parseDateInput(value);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function positiveModulo(value, divisor) {
  return ((value % divisor) + divisor) % divisor;
}

export function getShiftForDate(value) {
  const target = parseDateInput(value);
  const anchor = parseDateInput(SCHEDULE_ANCHOR);
  const offsetDays = Math.round((target.getTime() - anchor.getTime()) / DAY_MS);
  const index = positiveModulo(offsetDays, SHIFT_SEQUENCE.length);
  const shiftName = SHIFT_SEQUENCE[index];
  const cycleNumber = Math.floor(offsetDays / SHIFT_SEQUENCE.length) + 1;
  const isLongRest = shiftName === '大休班';
  const daysUntilLongRest = isLongRest ? 0 : LONG_REST_START_INDEX - index;
  const longRestDay = isLongRest ? index - LONG_REST_START_INDEX + 1 : 0;
  const longRestDaysRemaining = isLongRest ? LONG_REST_LENGTH - longRestDay : null;

  return {
    name: shiftName,
    ...SHIFT_META[shiftName],
    index,
    cycleDay: index + 1,
    cycleNumber,
    offsetDays,
    isLongRest,
    daysUntilLongRest,
    longRestDay,
    longRestDaysRemaining,
  };
}
