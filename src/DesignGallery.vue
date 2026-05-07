<script setup>
import { computed } from 'vue';
import { CalendarDays, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-vue-next';
import { buildCalendarMonth, WEEKDAYS } from './utils/calendar.js';

const previewDays = computed(() => buildCalendarMonth(2026, 5, '2026-05-14'));

const detail = {
  date: '2026-05-14',
  weekday: '周四',
  shift: '大休班',
  rest: '已在大休中 · 第 1 / 9 天',
  lunar: '三月廿八',
  festival: '无特殊标记',
};

const shiftText = {
  late: '白后夜',
  night: '前夜班',
  rest: '休息',
  longRest: '大休班',
};

const concepts = [
  {
    key: 'quiet',
    label: '方案 A',
    title: '清爽工作台',
    note: '偏效率工具，留白更大，信息安静但清楚。',
    className: 'concept-quiet',
  },
  {
    key: 'mobile',
    label: '方案 B',
    title: '手机日历感',
    note: '更贴近手机 App，顶部集中、底部详情卡片轻一点。',
    className: 'concept-mobile',
  },
  {
    key: 'dense',
    label: '方案 C',
    title: '排班看板',
    note: '偏 PC 管理界面，适合扫整月班次和状态。',
    className: 'concept-dense',
  },
];

function monthCells(days) {
  return days.map((day) => ({
    ...day,
    shiftKey: day.shift.key,
    shiftLabel: shiftText[day.shift.key],
  }));
}
</script>

<template>
  <main class="design-board">
    <header class="design-board-head">
      <p>排班日历视觉方向</p>
      <h1>先挑气质，再重做页面</h1>
    </header>

    <section v-for="concept in concepts" :key="concept.key" class="concept" :class="concept.className">
      <div class="concept-meta">
        <span>{{ concept.label }}</span>
        <div>
          <h2>{{ concept.title }}</h2>
          <p>{{ concept.note }}</p>
        </div>
      </div>

      <div class="mock-shell">
        <header class="mock-topbar">
          <div>
            <p>20天循环排班</p>
            <strong>2026年 05月</strong>
          </div>
          <div class="mock-controls">
            <button type="button"><ChevronLeft :size="16" /></button>
            <button type="button" class="month-control"><CalendarDays :size="15" />五月</button>
            <button type="button"><ChevronRight :size="16" /></button>
            <button type="button" class="today-control"><RotateCcw :size="15" />今天</button>
          </div>
        </header>

        <div class="mock-content">
          <section class="mock-calendar">
            <div class="mock-week">
              <span v-for="weekday in WEEKDAYS" :key="weekday">{{ weekday }}</span>
            </div>
            <div class="mock-days">
              <button
                v-for="day in monthCells(previewDays)"
                :key="`${concept.key}-${day.key}`"
                class="mock-day"
                :class="[
                  `mock-${day.shiftKey}`,
                  { muted: !day.isCurrentMonth, selected: day.key === detail.date, today: day.isToday },
                ]"
                type="button"
              >
                <span class="mock-number">{{ day.day }}</span>
                <span class="mock-lunar">{{ day.lunar.festival || day.lunar.dayText }}</span>
                <span class="mock-tags">
                  <i v-if="day.holiday" :class="day.holiday.type">{{ day.holiday.type === 'workday' ? '班' : '休' }}</i>
                  <i v-if="day.lunar.jieQi" class="term">{{ day.lunar.jieQi }}</i>
                </span>
                <b>{{ day.shiftLabel }}</b>
              </button>
            </div>
          </section>

          <aside class="mock-detail">
            <div>
              <span>{{ detail.weekday }}</span>
              <h3>{{ detail.date }}</h3>
            </div>
            <strong>{{ detail.shift }}</strong>
            <dl>
              <div>
                <dt>距离大休</dt>
                <dd>{{ detail.rest }}</dd>
              </div>
              <div>
                <dt>农历</dt>
                <dd>{{ detail.lunar }}</dd>
              </div>
              <div>
                <dt>节日节气</dt>
                <dd>{{ detail.festival }}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </section>
  </main>
</template>
