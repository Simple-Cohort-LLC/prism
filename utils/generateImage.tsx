import { Grid } from "./puzzle";

export const generateImage = async (
  grid: Grid,
  wordColors: Record<string, string>,
  theme: string,
  time: string,
  id: string
): Promise<{ hash: string }> => {
  const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/words-image/${id}`, {
    method: 'POST',
    body: JSON.stringify({ grid, wordColors, theme, time }),
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.EXPO_PUBLIC_API_KEY || '',
    },
  })

  return await response.json();
}