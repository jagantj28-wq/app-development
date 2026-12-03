export async function checkBrowserPromptApi() {
  try {
    if (typeof window === 'undefined' || !('LanguageModel' in window)) {
      return { available: false, reason: 'Browser Prompt API unavailable' };
    }
    const availability = await window.LanguageModel.availability();
    return {
      available: availability === 'available' || availability === 'readily',
      availability
    };
  } catch {
    return { available: false, reason: 'Browser Prompt API check failed' };
  }
}
