export function getErrorMessage(error: { message: string } | null | undefined) {
    if (!error) return "";
    try {
        const issues = JSON.parse(error.message);
        if (Array.isArray(issues) && issues[0]?.message) return issues[0].message as string;
    } catch {}
    return error.message;
}