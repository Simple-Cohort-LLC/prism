export const getWords = async (text: string, count: number): Promise<string[]> => {
  const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/words`, {
    method: 'POST',
    body: JSON.stringify({ text, count }),
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.EXPO_PUBLIC_API_KEY || '',
    },
  });

  return await response.json();
};