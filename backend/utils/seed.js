import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedDatabase } from '../services/seedService.js';

async function runSeed() {
  try {
    await connectDatabase();
    await seedDatabase({ onlyIfEmpty: false });
    console.log('[seed] Database seed completed successfully without duplicates.');
  } catch (error) {
    console.error('[seed] Failed to seed database:', error);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

runSeed();
