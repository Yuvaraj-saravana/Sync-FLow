/**
 * SYNC FLOW - Image Validation Service for Food Scanner
 *
 * Enforces client-side validation for food image uploads:
 * - Allowed MIME types: image/jpeg, image/png, image/webp
 * - Allowed file extensions: .jpg, .jpeg, .png, .webp
 * - Maximum file size: 10 MB (10 * 1024 * 1024 bytes)
 * - Safe image metadata extraction
 */

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
]

export const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10MB
export const MAX_FILE_SIZE_LABEL = '10 MB'

/**
 * Validates an image file object
 *
 * @param {File|Blob|object} file
 * @returns {object} { isValid: boolean, error: string|null, sanitized: object|null }
 */
export function validateFoodImageFile(file) {
  if (!file) {
    return {
      isValid: false,
      error: 'No image file was provided.',
      sanitized: null,
    }
  }

  // Type validation
  const fileType = file.type ? file.type.toLowerCase() : ''
  const fileName = file.name ? file.name.toLowerCase() : ''

  const hasValidMime = ALLOWED_IMAGE_TYPES.includes(fileType)
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => fileName.endsWith(ext))

  if (!hasValidMime && !hasValidExt) {
    return {
      isValid: false,
      error: 'Unsupported image format. Please upload a JPEG, PNG, or WebP photo.',
      sanitized: null,
    }
  }

  // Size validation
  const fileSize = file.size
  if (typeof fileSize === 'number') {
    if (fileSize <= 0) {
      return {
        isValid: false,
        error: 'The uploaded image file is empty (0 bytes).',
        sanitized: null,
      }
    }

    if (fileSize > MAX_FILE_SIZE_BYTES) {
      const sizeMB = (fileSize / (1024 * 1024)).toFixed(1)
      return {
        isValid: false,
        error: `Image size (${sizeMB} MB) exceeds the maximum allowed limit of ${MAX_FILE_SIZE_LABEL}.`,
        sanitized: null,
      }
    }
  }

  return {
    isValid: true,
    error: null,
    sanitized: {
      name: file.name || 'camera_capture.jpg',
      type: fileType || 'image/jpeg',
      size: fileSize,
      sizeFormatted: fileSize ? `${(fileSize / (1024 * 1024)).toFixed(2)} MB` : 'Unknown',
    },
  }
}
