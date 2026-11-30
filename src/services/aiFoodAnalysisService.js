/**
 * SYNC FLOW - AI Food Analysis Provider Service
 *
 * Implements a clean provider abstraction for image-based food analysis.
 *
 * Design:
 * - Checks for a configured, secure backend AI provider endpoint.
 * - If NO secure provider is configured in the environment:
 *     * Explicitly signals that automated vision AI analysis is NOT configured.
 *     * Does NOT fabricate AI detections or simulate successful recognition.
 *     * Keeps the workflow fully usable via manual food selection from the catalogue.
 * - If a secure provider is configured:
 *     * Transmits the image payload through the backend API.
 *     * Never exposes API keys or secrets in frontend code.
 *     * Parses structured detection items with confidence/uncertainty indicators.
 * - Always reminds employees that visual estimation cannot account for hidden oils,
 *   exact cooking methods, or subsurface portions.
 */

/**
 * Inspection check for secure vision backend provider
 */
export function getAIProviderStatus() {
  const isConfigured = Boolean(
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    import.meta.env.VITE_AI_VISION_ENDPOINT
  )

  return {
    isConfigured,
    providerName: isConfigured ? 'Enterprise Vision Backend' : 'None Configured',
    statusMessage: isConfigured
      ? 'Connected to secure vision analysis provider.'
      : 'Automated AI vision analysis is not configured on this client. No external AI API is connected.',
  }
}

/**
 * Analyzes an image with the configured AI provider.
 * When not configured, returns clean unconfigured status without fabricated output.
 *
 * @param {object} params
 * @param {File|Blob|string} params.image - Image file or data URL
 * @returns {Promise<object>} Analysis response
 */
export async function analyzeFoodImage({ image }) {
  if (!image) {
    return {
      success: false,
      error: 'No image provided for analysis.',
      items: [],
      provider: 'none',
      isConfigured: false,
    }
  }

  const { isConfigured } = getAIProviderStatus()

  // Strict Policy: Do not fabricate AI results if no secure backend is configured
  if (!isConfigured) {
    return {
      success: false,
      isConfigured: false,
      error:
        'AI vision service is not configured. To maintain data integrity and avoid fabricated calorie counts, please select or search foods manually from the catalogue below.',
      items: [],
      provider: 'none',
    }
  }

  // If configured in environment:
  try {
    const endpoint = import.meta.env.VITE_AI_VISION_ENDPOINT
    const formData = new FormData()
    if (image instanceof Blob || image instanceof File) {
      formData.append('food_image', image)
    } else {
      formData.append('image_data', image)
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      body: formData,
    })

    if (!res.ok) {
      throw new Error(`AI service responded with HTTP status ${res.status}`)
    }

    const data = await res.json()
    return {
      success: true,
      isConfigured: true,
      provider: 'backend',
      items: Array.isArray(data.items) ? data.items : [],
      disclaimer:
        'Estimated from visual appearance. Cooking methods, sauces, and oils may vary.',
    }
  } catch (err) {
    return {
      success: false,
      isConfigured: true,
      error: `Analysis failed: ${err.message || 'Unable to reach backend vision service.'}`,
      items: [],
      provider: 'backend',
    }
  }
}
