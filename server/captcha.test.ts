import 'dotenv/config';
import { describe, it, expect } from 'vitest';
import axios from 'axios';

describe('hCaptcha Integration', () => {
  it('should have HCAPTCHA_SECRET_KEY environment variable set', () => {
    expect(process.env.HCAPTCHA_SECRET_KEY).toBeDefined();
    expect(process.env.HCAPTCHA_SECRET_KEY).not.toBe('');
  });

  it('should have VITE_HCAPTCHA_SITE_KEY environment variable set', () => {
    expect(process.env.VITE_HCAPTCHA_SITE_KEY).toBeDefined();
    expect(process.env.VITE_HCAPTCHA_SITE_KEY).not.toBe('');
  });

  it('should be able to reach hCaptcha API endpoint', async () => {
    // Test that we can reach the hCaptcha verification endpoint
    // We expect it to fail with invalid token, but the endpoint should be reachable
    try {
      const response = await axios.post(
        'https://hcaptcha.com/siteverify',
        new URLSearchParams({
          secret: process.env.HCAPTCHA_SECRET_KEY!,
          response: 'invalid-test-token',
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          timeout: 5000,
        }
      );
      
      // Should return a response (even if verification fails)
      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('success');
      // With invalid token, success should be false
      expect(response.data.success).toBe(false);
    } catch (error) {
      // If we get a network error, the test should fail
      throw new Error(`Failed to reach hCaptcha API: ${error}`);
    }
  });
});
