const KAABA_LATITUDE = 21.422487;
const KAABA_LONGITUDE = 39.826206;

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function toDegrees(value: number) {
  return (value * 180) / Math.PI;
}

export function normalizeDegrees(value: number) {
  return ((value % 360) + 360) % 360;
}

export function normalizeTurnDegrees(value: number) {
  const normalized = normalizeDegrees(value);
  return normalized > 180 ? normalized - 360 : normalized;
}

export function getQiblaBearing(latitude: number, longitude: number) {
  const lat1 = toRadians(latitude);
  const lon1 = toRadians(longitude);
  const lat2 = toRadians(KAABA_LATITUDE);
  const lon2 = toRadians(KAABA_LONGITUDE);

  const deltaLon = lon2 - lon1;
  const y = Math.sin(deltaLon);
  const x = Math.cos(lat1) * Math.tan(lat2) - Math.sin(lat1) * Math.cos(deltaLon);

  return normalizeDegrees(toDegrees(Math.atan2(y, x)));
}

export function getQiblaTurnDirection(currentHeading: number, qiblaBearing: number) {
  const difference = normalizeTurnDegrees(qiblaBearing - currentHeading);

  if (Math.abs(difference) <= 5) {
    return 'أنت الآن على اتجاه القبلة تقريبًا';
  }

  if (difference > 0) {
    return `استدر ${Math.round(Math.abs(difference))}° إلى اليمين`;
  }

  return `استدر ${Math.round(Math.abs(difference))}° إلى اليسار`;
}
