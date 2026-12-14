const port = Number(process.env.PORT ?? 3000);
const isDev = process.argv.includes('--dev');

const requiredKeys = ['RECEPTIONIST_KEY', 'SAFETY_KEY', 'OBSERVER_KEY'];

for (const key of requiredKeys) {
  if (!process.env[key]?.trim()) {
    throw new Error(`Missing environment variable: ${key}. Check .env.example`);
  }
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Port must be a valid integer between 1 and 65535');
}

export const config = {
  port,
  isDev,
  raceDuration: isDev ? 60 : 600,
  accessKeys: {
    receptionist: process.env.RECEPTIONIST_KEY,
    safety: process.env.SAFETY_KEY,
    observer: process.env.OBSERVER_KEY,
  },
};
