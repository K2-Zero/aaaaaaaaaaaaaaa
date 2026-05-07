<script setup>
import { computed, ref } from 'vue';
import {
  Activity,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Moon,
  RotateCcw,
  Sun,
  TimerReset,
  Zap,
} from 'lucide-vue-next';
import { addMonths, buildCalendarMonth, getMonthTitle, getTodayKey, WEEKDAYS } from './utils/calendar';
import { formatDateKey, getShiftForDate, parseDateInput, SHIFT_META, SHIFT_SEQUENCE } from './utils/schedule';

const today = new Date();
const selectedKey = ref(getTodayKey());
const viewYear = ref(today.getFullYear());
const viewMonth = ref(today.getMonth() + 1);
const activePicker = ref(null);
const monthPickerYear = ref(viewYear.value);
const theme = ref('dark');

const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
const shiftOrder = [
  { key: 'late', label: '白后夜', tone: 'shift-late' },
  { key: 'night', label: '前夜班', tone: 'shift-night' },
  { key: 'rest', label: '休息', tone: 'shift-rest' },
  { key: 'longRest', label: '大休班', tone: 'shift-long-rest' },
];

const calendarDays = computed(() => buildCalendarMonth(viewYear.value, viewMonth.value, selectedKey.value));
const selectedDay = computed(() => calendarDays.value.find((day) => day.key === selectedKey.value));
const monthTitle = computed(() => getMonthTitle(viewYear.value, viewMonth.value));
const DAY_MS = 24 * 60 * 60 * 1000;

const cycleProgress = computed(() => {
  const cycleDay = selectedDay.value?.shift.cycleDay ?? 1;
  return Math.round((cycleDay / SHIFT_SEQUENCE.length) * 100);
});
const monthShiftStats = computed(() => {
  const counts = calendarDays.value
    .filter((day) => day.isCurrentMonth)
    .reduce((result, day) => {
      result[day.shift.key] = (result[day.shift.key] ?? 0) + 1;
      return result;
    }, {});

  return shiftOrder.map((item) => ({
    ...item,
    count: counts[item.key] ?? 0,
  }));
});
const timelineTitle = computed(() => {
  const day = selectedDay.value;
  if (!day) return '';

  const selectedDate = parseDateInput(day.key);
  const selectedCycleStart = new Date(selectedDate);
  selectedCycleStart.setUTCDate(selectedDate.getUTCDate() - day.shift.index);

  const startOfYear = new Date(Date.UTC(selectedDate.getUTCFullYear(), 0, 1));
  const startOfYearShift = getShiftForDate(formatDateKey(startOfYear));
  const firstYearCycleStart = new Date(startOfYear);
  firstYearCycleStart.setUTCDate(startOfYear.getUTCDate() - startOfYearShift.index);
  const yearCycleNumber =
    Math.round((selectedCycleStart.getTime() - firstYearCycleStart.getTime()) / (DAY_MS * SHIFT_SEQUENCE.length)) + 1;

  return `今年第 ${yearCycleNumber} 轮 · 第 ${day.shift.cycleDay} / 20 天`;
});
const selectedDistanceText = computed(() => {
  if (!selectedDay.value) return '';

  const selectedDate = parseDateInput(selectedKey.value);
  const todayDate = parseDateInput(getTodayKey());
  const offset = Math.round((selectedDate.getTime() - todayDate.getTime()) / DAY_MS);

  if (offset === 0) return '';
  return offset > 0 ? `距今天 ${offset} 天后` : `距今天 ${Math.abs(offset)} 天前`;
});
const timelineGroups = computed(() => {
  const day = selectedDay.value;
  if (!day) return [];

  const start = parseDateInput(day.key);
  start.setUTCDate(start.getUTCDate() - day.shift.index);

  const items = SHIFT_SEQUENCE.map((shiftName, index) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    const key = formatDateKey(date);
    const meta = SHIFT_META[shiftName];

    return {
      key,
      cycleDay: index + 1,
      dateText: key.slice(5),
      shiftKey: meta.key,
      label: meta.label,
      tone: meta.tone,
      isSelected: key === selectedKey.value,
      isToday: key === getTodayKey(),
    };
  });

  return items.reduce((groups, item) => {
    const last = groups[groups.length - 1];
    if (last && last.shiftKey === item.shiftKey) {
      last.items.push(item);
      last.endDay = item.cycleDay;
      last.endDate = item.dateText;
      last.isSelected ||= item.isSelected;
      last.isToday ||= item.isToday;
      return groups;
    }

    groups.push({
      id: `${item.shiftKey}-${item.cycleDay}`,
      shiftKey: item.shiftKey,
      label: item.label,
      tone: item.tone,
      items: [item],
      startDay: item.cycleDay,
      endDay: item.cycleDay,
      startDate: item.dateText,
      endDate: item.dateText,
      isSelected: item.isSelected,
      isToday: item.isToday,
    });
    return groups;
  }, []);
});
const longRestText = computed(() => {
  const shift = selectedDay.value?.shift;
  if (!shift) return '';
  if (shift.isLongRest) {
    return `已在大休中 · 第 ${shift.longRestDay} / 9 天`;
  }
  return `${shift.daysUntilLongRest} 天后进入大休`;
});

function moveMonth(delta) {
  const next = addMonths(viewYear.value, viewMonth.value, delta);
  viewYear.value = next.year;
  viewMonth.value = next.month;
}

function selectDay(day) {
  selectedKey.value = day.key;
  viewYear.value = day.year;
  viewMonth.value = day.month;
}

function goToday() {
  const now = new Date();
  selectedKey.value = getTodayKey();
  viewYear.value = now.getFullYear();
  viewMonth.value = now.getMonth() + 1;
  activePicker.value = null;
}

function closePickers() {
  activePicker.value = null;
}

function openMonthPicker() {
  activePicker.value = activePicker.value === 'month' ? null : 'month';
  monthPickerYear.value = viewYear.value;
}

function changeMonthPickerYear(delta) {
  monthPickerYear.value += delta;
}

function selectMonth(month) {
  viewYear.value = monthPickerYear.value;
  viewMonth.value = month;
  activePicker.value = null;
}

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark';
}
</script>

<template>
  <main class="app-shell" :data-theme="theme" @click="closePickers">
    <section class="dashboard-shell" aria-label="排班日历">
      <header class="command-header">
        <div class="brand-block">
          <span class="system-chip">
            <Activity :size="15" />
            SHIFT.OS
          </span>
          <p class="eyebrow">20天循环排班</p>
          <h1>{{ monthTitle }}</h1>
        </div>

        <div class="month-switcher" aria-label="日历控制">
          <button class="icon-button" type="button" aria-label="上个月" title="上个月" @click="moveMonth(-1)">
            <ChevronLeft :size="16" />
          </button>
          <div class="picker-wrap" @click.stop>
            <button class="picker-button month-picker-button" type="button" aria-label="选择年月" @click="openMonthPicker">
              <CalendarDays :size="15" />
              <span>{{ monthNames[viewMonth - 1] }}</span>
            </button>
            <div v-if="activePicker === 'month'" class="picker-popover month-popover">
              <div class="picker-header">
                <button class="mini-icon-button" type="button" aria-label="上一年" @click="changeMonthPickerYear(-1)">
                  <ChevronLeft :size="18" />
                </button>
                <strong>{{ monthPickerYear }}年</strong>
                <button class="mini-icon-button" type="button" aria-label="下一年" @click="changeMonthPickerYear(1)">
                  <ChevronRight :size="18" />
                </button>
              </div>
              <div class="month-options">
                <button
                  v-for="(name, index) in monthNames"
                  :key="name"
                  class="month-option"
                  :class="{ active: monthPickerYear === viewYear && index + 1 === viewMonth }"
                  type="button"
                  @click="selectMonth(index + 1)"
                >
                  {{ name }}
                </button>
              </div>
            </div>
          </div>
          <button class="icon-button" type="button" aria-label="下个月" title="下个月" @click="moveMonth(1)">
            <ChevronRight :size="16" />
          </button>
          <button class="today-button" type="button" @click="goToday">
            <RotateCcw :size="15" />
            <span>今天</span>
          </button>
          <button class="theme-button" type="button" :aria-label="theme === 'dark' ? '切换浅色模式' : '切换深色模式'" @click.stop="toggleTheme">
            <Sun v-if="theme === 'dark'" :size="15" />
            <Moon v-else :size="15" />
            <span>{{ theme === 'dark' ? '浅色' : '深色' }}</span>
          </button>
        </div>
      </header>

      <section class="signal-strip" aria-label="本月班次统计">
        <article v-for="stat in monthShiftStats" :key="stat.key" class="signal-card" :class="stat.tone">
          <span>{{ stat.label }}</span>
          <strong>{{ stat.count }}</strong>
          <small>本月天数</small>
        </article>
      </section>

      <div class="content-grid">
        <section class="month-panel" aria-label="月历">
          <div class="module-head">
            <div>
              <span>Calendar Matrix</span>
              <h2>
                {{ monthTitle }}
                <small v-if="selectedDistanceText" class="date-distance">{{ selectedDistanceText }}</small>
              </h2>
            </div>
            <div class="legend-row">
              <span v-for="item in shiftOrder" :key="item.key" :class="item.tone">{{ item.label }}</span>
            </div>
          </div>

          <div class="week-row" aria-hidden="true">
            <span v-for="weekday in WEEKDAYS" :key="weekday">{{ weekday }}</span>
          </div>

          <div class="days-grid">
            <button
              v-for="day in calendarDays"
              :key="day.key"
              class="day-cell"
              :class="[
                { muted: !day.isCurrentMonth, today: day.isToday, selected: day.isSelected },
                day.shift.tone,
              ]"
              type="button"
              @click="selectDay(day)"
            >
              <span v-if="!day.isCurrentMonth" class="outside-month">非本月</span>
              <span class="cell-top">
                <span class="day-number">{{ day.day }}</span>
                <span v-if="day.isToday" class="today-dot">今</span>
              </span>
              <span class="lunar-line">{{ day.lunar.festival || day.lunar.dayText }}</span>
              <span class="marker-row">
                <span v-if="day.holiday" class="holiday-tag" :class="day.holiday.type">
                  {{ day.holiday.type === 'workday' ? '班' : '休' }}
                </span>
                <span v-if="day.lunar.jieQi" class="solar-term">{{ day.lunar.jieQi }}</span>
              </span>
              <span class="shift-pill">{{ day.shift.label }}</span>
            </button>
          </div>
        </section>

        <aside v-if="selectedDay" class="detail-panel" aria-label="选中日期详情">
          <section class="status-card" :class="selectedDay.shift.tone">
            <div class="status-meta">
              <span>Selected Signal</span>
              <strong>{{ selectedDay.key }}</strong>
              <small>周{{ selectedDay.weekday }}</small>
            </div>
            <div class="status-shift">
              <Zap :size="22" />
              <span>{{ selectedDay.shift.label }}</span>
            </div>
            <div class="progress-wrap">
              <span>周期进度 {{ cycleProgress }}%</span>
              <div class="progress-rail">
                <i :style="{ width: `${cycleProgress}%` }"></i>
              </div>
            </div>
          </section>

          <dl class="info-list">
            <div>
              <dt><TimerReset :size="14" /> 距离大休</dt>
              <dd>{{ longRestText }}</dd>
            </div>
            <div>
              <dt><Moon :size="14" /> 农历</dt>
              <dd>{{ selectedDay.lunar.fullText }}</dd>
            </div>
            <div>
              <dt><CalendarDays :size="14" /> 节日节气</dt>
              <dd>{{ selectedDay.holiday?.name || selectedDay.lunar.festival || '无特殊标记' }}</dd>
            </div>
          </dl>

          <section class="timeline-panel" aria-label="排班时间轴">
            <div class="timeline-head">
              <div>
                <span><Clock3 :size="14" /> 排班时间轴</span>
                <h2>{{ timelineTitle }}</h2>
              </div>
              <strong>20天循环</strong>
            </div>

            <div class="timeline-track">
              <article
                v-for="group in timelineGroups"
                :key="group.id"
                class="timeline-group"
                :class="[`timeline-${group.shiftKey}`, { active: group.isSelected, today: group.isToday }]"
                :style="{ '--span': group.items.length }"
              >
                <span class="timeline-bar" aria-hidden="true"></span>
                <span class="timeline-range">
                  第 {{ String(group.startDay).padStart(2, '0') }}
                  <template v-if="group.startDay !== group.endDay">-{{ String(group.endDay).padStart(2, '0') }}</template>
                  天
                </span>
                <strong>{{ group.label }}</strong>
                <span class="timeline-date">
                  {{ group.startDate }}
                  <template v-if="group.startDate !== group.endDate"> - {{ group.endDate }}</template>
                </span>
                <span class="timeline-count">{{ group.items.length }}天</span>
                <span v-if="group.isToday" class="timeline-badge">今日</span>
                <span v-if="group.isSelected" class="timeline-badge selected-mark">选中</span>
              </article>
            </div>
          </section>
        </aside>
      </div>
    </section>
  </main>
</template>
