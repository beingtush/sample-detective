// Mock expo modules not available in test environment
jest.mock('expo-av', () => ({ Audio: { Sound: jest.fn() } }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn() }));
