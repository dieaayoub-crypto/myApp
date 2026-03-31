import * as Location from 'expo-location';

import { PrayerTimesResult } from '@/types/prayer-times';

const PRAYER_LABELS: Record<string, string> = {
  Fajr: 'الفجر',
  Sunrise: 'الشروق',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

function formatDateForApi(date: Date) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

function buildLocationLabel(place?: Location.LocationGeocodedAddress | null) {
  if (!place) {
    return 'موقعك الحالي';
  }

  const parts = [place.city, place.region, place.country].filter(Boolean);
  return parts.length > 0 ? parts.join('، ') : 'موقعك الحالي';
}

function getArabicMethodLabel(methodId: number, fallbackName: string) {
  const labels: Record<number, string> = {
    4: 'أم القرى - مكة المكرمة',
    3: 'رابطة العالم الإسلامي',
    5: 'الهيئة المصرية العامة للمساحة',
    8: 'منطقة الخليج',
    9: 'الكويت',
    10: 'قطر',
    23: 'وزارة الأوقاف الأردنية',
  };

  return labels[methodId] ?? fallbackName;
}

export function getNextPrayer(timings: PrayerTimesResult['timings']) {
  const now = new Date();

  for (const prayer of timings) {
    const [hour, minute] = prayer.value.split(':').map(Number);
    const prayerTime = new Date();
    prayerTime.setHours(hour, minute, 0, 0);

    if (prayerTime.getTime() > now.getTime()) {
      return prayer;
    }
  }

  return timings[0] ?? null;
}

export async function getTodayPrayerTimes() {
  const permission = await Location.requestForegroundPermissionsAsync();

  if (permission.status !== 'granted') {
    throw new Error('permission-denied');
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  const date = formatDateForApi(new Date());
  const response = await fetch(
    `https://api.aladhan.com/v1/timings/${date}?latitude=${position.coords.latitude}&longitude=${position.coords.longitude}&method=4`,
  );

  if (!response.ok) {
    throw new Error(`request-failed-${response.status}`);
  }

  const payload = (await response.json()) as {
    data: {
      timings: Record<string, string>;
      date: {
        readable: string;
        hijri: {
          day: string;
          month: { ar: string };
          year: string;
          weekday: { ar: string };
        };
      };
      meta: {
        timezone: string;
        method: { id: number; name: string };
      };
    };
  };

  const geocode = await Location.reverseGeocodeAsync({
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  }).catch(() => []);

  const timings = Object.entries(PRAYER_LABELS).map(([key, label]) => ({
    key,
    label,
    value: payload.data.timings[key],
  }));

  return {
    locationLabel: buildLocationLabel(geocode[0]),
    readableDate: payload.data.date.readable,
    hijriDate: `${payload.data.date.hijri.weekday.ar} ${payload.data.date.hijri.day} ${payload.data.date.hijri.month.ar} ${payload.data.date.hijri.year}`,
    methodLabel: getArabicMethodLabel(payload.data.meta.method.id, payload.data.meta.method.name),
    timezone: payload.data.meta.timezone,
    timings,
  } satisfies PrayerTimesResult;
}
