/**
 * Utility for parsing API error responses in a user-friendly way.
 * Handles both simple message errors and validation error objects.
 */

export interface ApiError {
  message: string;
  errors?: Record<string, string[] | string>;
}

/**
 * Parses an error from the API and returns a user-friendly message.
 * Handles Axios errors, validation errors, and fallback cases.
 */
export function parseApiError(error: any): string {
  // Handle Axios error with response data
  if (error?.response?.data) {
    const data = error.response.data;
    
    // If the response is the standard envelope format
    if (data.data && typeof data.data === 'object' && data.data.message) {
      return formatError(data.data);
    }
    
    // If response has a message directly
    if (data.message) {
      return formatError(data);
    }
    
    // If response has errors object (validation errors)
    if (data.errors) {
      return formatError(data);
    }
  }
  
  // Handle error object with message
  if (error?.message) {
    return error.message;
  }
  
  // Fallback
  return 'An unexpected error occurred. Please try again.';
}

/**
 * Formats an error object into a user-friendly string.
 * If there are validation errors, formats them as a list.
 */
function formatError(error: ApiError): string {
  if (error.errors && Object.keys(error.errors).length > 0) {
    // Format validation errors
    const errorMessages = Object.entries(error.errors)
      .map(([field, messages]) => {
        const fieldLabel = field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1');
        const msgList = Array.isArray(messages) ? messages.join(', ') : messages;
        return `${fieldLabel}: ${msgList}`;
      })
      .join('\n');
    return errorMessages || error.message;
  }
  
  return error.message || 'An error occurred';
}