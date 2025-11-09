export function formatTimeAgo(timestamp: string, currentTime?: string): string {
  try {
    const now = currentTime ? new Date(currentTime) : new Date();
    const publishTime = new Date(timestamp);
    
    if (isNaN(publishTime.getTime()) || isNaN(now.getTime())) {
      return 'Unknown time';
    }
    
    const diffInMinutes = Math.floor((now.getTime() - publishTime.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 0) {
      return 'Just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days} day${days !== 1 ? 's' : ''} ago`;
    }
  } catch (error) {
    return 'Unknown time';
  }
}

export function formatTime(timestamp: string): string {
  try {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) {
      return 'Invalid time';
    }
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (error) {
    return 'Invalid time';
  }
}

// Use this for consistent server/client rendering
export function getStaticTimeAgo(timestamp: string): string {
  // Calculate based on a fixed reference time to prevent hydration issues
  const referenceTime = new Date('2025-11-09T12:00:00.000Z');
  return formatTimeAgo(timestamp, referenceTime.toISOString());
}