/**
 * Vercel Web Analytics initialization
 */
import { inject } from '@vercel/analytics';

// Initialize Vercel Web Analytics
inject({
  mode: 'auto', // auto-detect environment (production/development)
  debug: false,  // set to true for debugging
});
