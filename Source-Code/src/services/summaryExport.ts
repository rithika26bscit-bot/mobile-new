import { Share } from 'react-native';

export async function shareTextReport(title: string, message: string): Promise<boolean> {
  try {
    await Share.share({ title, message });
    return true;
  } catch {
    return false;
  }
}
