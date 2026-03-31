export interface PrayerTimeEntry {
  key: string;
  label: string;
  value: string;
}

export interface PrayerTimesResult {
  locationLabel: string;
  hijriDate: string;
  readableDate: string;
  methodLabel: string;
  timezone: string;
  timings: PrayerTimeEntry[];
}
