/**
 * Analytics and A/B Testing Utilities
 * Shared between client and server for consistent session/experiment handling
 */

/**
 * Generate or retrieve session ID from cookie
 * Session IDs are anonymous identifiers for tracking
 */
export function getSessionId(): string {
  if (typeof window === 'undefined') return '';
  
  const cookieName = 'horizon_session_id';
  const existing = document.cookie
    .split('; ')
    .find(row => row.startsWith(`${cookieName}=`))
    ?.split('=')[1];
  
  if (existing) return existing;
  
  // Generate new session ID
  const newSessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
  
  // Set cookie for 30 days
  const expires = new Date();
  expires.setDate(expires.getDate() + 30);
  document.cookie = `${cookieName}=${newSessionId}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
  
  return newSessionId;
}

/**
 * Get or assign experiment variant for current session
 * Returns null if no experiment is running on this page
 */
export function getExperimentVariant(page: string): { experimentId: number; variantId: number; config: any } | null {
  if (typeof window === 'undefined') return null;
  
  const cookieName = `horizon_exp_${page.replace(/\//g, '_')}`;
  const existing = document.cookie
    .split('; ')
    .find(row => row.startsWith(`${cookieName}=`))
    ?.split('=')[1];
  
  if (existing) {
    try {
      return JSON.parse(decodeURIComponent(existing));
    } catch {
      return null;
    }
  }
  
  return null;
}

/**
 * Store experiment variant assignment in cookie
 */
export function setExperimentVariant(page: string, experimentId: number, variantId: number, config: any): void {
  if (typeof window === 'undefined') return;
  
  const cookieName = `horizon_exp_${page.replace(/\//g, '_')}`;
  const value = JSON.stringify({ experimentId, variantId, config });
  
  // Set cookie for 30 days
  const expires = new Date();
  expires.setDate(expires.getDate() + 30);
  document.cookie = `${cookieName}=${encodeURIComponent(value)}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
}

/**
 * Track page view
 */
export interface PageViewData {
  path: string;
  referrer?: string;
  experimentId?: number;
  variantId?: number;
}

/**
 * Track conversion event
 */
export interface ConversionData {
  experimentId: number;
  variantId: number;
  sessionId: string;
}
