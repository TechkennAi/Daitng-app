export const fetchDiscoverUsers = async () => {
  try {
    const response = await fetch('/api/discover?limit=100', {
      method: 'GET',
      credentials: 'include'
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }
    
    const data = await response.json();
    return data.members || [];
  } catch (error) {
    console.error('Error fetching discover users:', error);
    return [];
  }
};