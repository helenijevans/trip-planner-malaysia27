const year = 2027;
const months = new Map([
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
].map((name, index) => [name, index]));
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function check(day, month, label) {
  const monthIndex = months.get(month);
  if (monthIndex === undefined) throw new Error(`Unknown month in date label: ${label}`);
  const date = new Date(Date.UTC(year, monthIndex, Number(day)));
  if (date.getUTCMonth() !== monthIndex || date.getUTCDate() !== Number(day)) {
    throw new Error(`Invalid 2027 date label: ${label}`);
  }
  const expected = weekdays[date.getUTCDay()];
  if (label !== expected && label !== expected.slice(0, 3)) {
    throw new Error(`${day} ${month} ${year} is ${expected}, not ${label}.`);
  }
}

export function validateIndexDates(html) {
  const labels = [...html.matchAll(/class="stage-date">([^<]+)</g)].map(match => match[1]);
  if (!labels.length) throw new Error('No itinerary date labels found.');
  for (const label of labels) {
    const range = label.match(/^(\w{3}) (\d{1,2})(?: (\w+))? – (\w{3}) (\d{1,2}) (\w+)$/);
    if (range) {
      check(range[2], range[3] || range[6], range[1]);
      check(range[5], range[6], range[4]);
      continue;
    }
    const single = label.match(/^(\w{3}) (\d{1,2}) (\w+)(?: · .*)?$/);
    if (!single) throw new Error(`Unrecognised itinerary date label: ${label}`);
    check(single[2], single[3], single[1]);
  }
}

export function validateTripDates(html) {
  const labels = [...html.matchAll(/\['(\d{1,2}) (\w+) · (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)'/g)];
  if (!labels.length) throw new Error('No Borneo day labels found.');
  for (const [, day, month, weekday] of labels) check(day, month, weekday);
}
