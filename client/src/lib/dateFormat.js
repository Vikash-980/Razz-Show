export const dateFormat = (date) => {
    const parsedDate = new Date(date);
    if (!date || Number.isNaN(parsedDate.getTime())) return 'Invalid date';

    return parsedDate.toLocaleString('en-US',{
        weekday: 'short',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric'
    })
}

