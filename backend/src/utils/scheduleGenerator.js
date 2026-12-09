const PRESET = {
  1: [{ time: '07:00', label: 'Pagi (Sebelum Makan)' }],
  2: [
    { time: '07:00', label: 'Pagi' },
    { time: '19:00', label: 'Malam' },
  ],
  3: [
    { time: '07:00', label: 'Pagi' },
    { time: '13:00', label: 'Siang' },
    { time: '19:00', label: 'Malam' },
  ],
  4: [
    { time: '06:00', label: 'Pagi' },
    { time: '12:00', label: 'Siang' },
    { time: '18:00', label: 'Sore' },
    { time: '22:00', label: 'Malam' },
  ],
};

function pad(num) {
  return String(num).padStart(2, '0');
}

function generateScheduleTimes(frequencyPerDay) {
  if (PRESET[frequencyPerDay]) return PRESET[frequencyPerDay];
  const count = Math.max(1, Number(frequencyPerDay) || 1);
  const interval = 24 / count;
  const result = [];
  for (let i = 0; i < count; i++) {
    const hourFloat = (6 + i * interval) % 24;
    const hour = Math.floor(hourFloat);
    const minute = Math.round((hourFloat - hour) * 60);
    result.push({ time: `${pad(hour)}:${pad(minute)}`, label: `Dosis ke-${i + 1}` });
  }
  return result;
}

module.exports = { generateScheduleTimes };
