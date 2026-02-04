export function getApiUrl(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof window !== 'undefined') {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
    if (isMobile || window.location.hostname !== 'localhost') {
      return 'http://192.168.0.241:3000'; // IMPORTANT: Change this IP to your machine's IP
    }
    return 'http://localhost:3000';
  }
  return 'http://localhost:3000';
}
