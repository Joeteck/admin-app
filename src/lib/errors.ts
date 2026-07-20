/**
 * The backend's HttpExceptionFilter wraps every error response as:
 *   { success: false, statusCode, path, timestamp, message }
 * ...but `message` itself varies by exception type:
 *   - a plain string
 *   - a Nest-shaped object {statusCode, message, error}
 *   - { message: 'Validation failed', issues: [...] }    (ZodValidationPipe failures)
 *   - an array of strings
 * This normalizes all of those into a single displayable string.
 */
export function getErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
    const data = (err as any)?.response?.data;
    const raw = data?.message ?? data;
    return extractString(raw) ?? fallback;
    }

    function extractString(value: unknown): string | undefined {
    if (!value) return undefined;
    if (typeof value === 'string') return value;

    if (Array.isArray(value)) {
        const parts = value.map((v) => extractString(v)).filter(Boolean);
        return parts.length > 0 ? parts.join(', ') : undefined;
    }

    if (typeof value === 'object') {
        const issues = (value as any).issues;
        if (Array.isArray(issues) && issues.length > 0) {
        const first = issues[0];
        return first?.message ? String(first.message) : extractString((value as any).message);
        }
        return extractString((value as any).message);
    }

    return undefined;
}