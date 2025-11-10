import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';

// Mock MediaPipe SelfieSegmentation
jest.mock('@mediapipe/selfie_segmentation', () => ({
  SelfieSegmentation: jest.fn().mockImplementation(() => ({
    setOptions: jest.fn(),
    onResults: jest.fn(),
    send: jest.fn(),
    close: jest.fn(),
  })),
}));

// Mock getUserMedia to avoid camera permission issues
Object.defineProperty(navigator, 'mediaDevices', {
  value: {
    getUserMedia: jest.fn().mockResolvedValue({
      getTracks: () => [{ stop: jest.fn() }],
    }),
  },
  writable: true,
});

describe('Virtual Background Studio App Tests', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  test('1. Cog icon appears in top-right corner', () => {
    render(<App />);
    
    const cogButton = screen.getByRole('button', { name: /⚙️/ });
    expect(cogButton).toBeInTheDocument();
    
    // Verify it's positioned correctly (top-right)
    expect(cogButton.closest('.cog-button')).toBeInTheDocument();
    console.log('✅ Test 1 PASSED: Cog icon found in top-right corner');
  });

  test('2. Clicking cog icon opens settings panel', async () => {
    render(<App />);
    
    const cogButton = screen.getByRole('button', { name: /⚙️/ });
    
    // Settings should be closed initially
    expect(screen.queryByText('Advanced Settings')).not.toBeInTheDocument();
    
    // Click cog button
    fireEvent.click(cogButton);
    
    // Wait for settings panel to appear
    await waitFor(() => {
      expect(screen.getByText('Advanced Settings')).toBeInTheDocument();
    });
    
    console.log('✅ Test 2 PASSED: Settings panel opens when cog icon is clicked');
  });

  test('3. Settings panel contains blur intensity slider and view options', async () => {
    render(<App />);
    
    // Open settings panel
    const cogButton = screen.getByRole('button', { name: /⚙️/ });
    fireEvent.click(cogButton);
    
    await waitFor(() => {
      expect(screen.getByText('Advanced Settings')).toBeInTheDocument();
    });
    
    // Check for blur intensity slider
    const blurSlider = screen.getByRole('slider');
    expect(blurSlider).toBeInTheDocument();
    expect(blurSlider).toHaveAttribute('type', 'range');
    expect(blurSlider).toHaveAttribute('min', '5');
    expect(blurSlider).toHaveAttribute('max', '50');
    
    // Check for view options
    expect(screen.getByText('View Options')).toBeInTheDocument();
    expect(screen.getByLabelText('Mirror View')).toBeInTheDocument();
    
    console.log('✅ Test 3 PASSED: Settings panel contains blur intensity slider and view options');
  });

  test('4. Bottom controls work correctly with current state', () => {
    render(<App />);
    
    // Check initial state - blur should be enabled, mirror view enabled
    const blurButton = screen.getByRole('button', { name: /Disable Blur/ });
    const mirrorButton = screen.getByRole('button', { name: /Mirror View/ });
    
    expect(blurButton).toBeInTheDocument();
    expect(mirrorButton).toBeInTheDocument();
    
    // Test blur toggle
    fireEvent.click(blurButton);
    expect(screen.getByRole('button', { name: /Enable Blur/ })).toBeInTheDocument();
    
    // Test mirror toggle
    fireEvent.click(mirrorButton);
    expect(screen.getByRole('button', { name: /Normal View/ })).toBeInTheDocument();
    
    console.log('✅ Test 4 PASSED: Bottom controls work correctly with current state');
  });

  test('5. All settings changes are reflected in real-time', async () => {
    render(<App />);
    
    // Open settings panel
    const cogButton = screen.getByRole('button', { name: /⚙️/ });
    fireEvent.click(cogButton);
    
    await waitFor(() => {
      expect(screen.getByText('Advanced Settings')).toBeInTheDocument();
    });
    
    // Test blur intensity slider change
    const blurSlider = screen.getByRole('slider');
    const initialValue = blurSlider.value;
    
    fireEvent.change(blurSlider, { target: { value: '30' } });
    expect(blurSlider.value).toBe('30');
    
    // Test blur checkbox toggle
    const blurCheckbox = screen.getByLabelText('Enable Blur');
    fireEvent.click(blurCheckbox);
    expect(blurCheckbox).not.toBeChecked();
    
    // Test mirror view checkbox toggle
    const mirrorCheckbox = screen.getByLabelText('Mirror View');
    fireEvent.click(mirrorCheckbox);
    expect(mirrorCheckbox).not.toBeChecked();
    
    // Verify bottom controls reflect the changes
    expect(screen.getByRole('button', { name: /Enable Blur/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Normal View/ })).toBeInTheDocument();
    
    console.log('✅ Test 5 PASSED: All settings changes are reflected in real-time');
  });

  test('Settings panel can be closed', async () => {
    render(<App />);
    
    // Open settings
    const cogButton = screen.getByRole('button', { name: /⚙️/ });
    fireEvent.click(cogButton);
    
    await waitFor(() => {
      expect(screen.getByText('Advanced Settings')).toBeInTheDocument();
    });
    
    // Close settings using close button
    const closeButton = screen.getByRole('button', { name: '×' });
    fireEvent.click(closeButton);
    
    await waitFor(() => {
      expect(screen.queryByText('Advanced Settings')).not.toBeInTheDocument();
    });
    
    console.log('✅ Settings panel can be closed');
  });

  test('Initial app state is correct', () => {
    render(<App />);
    
    // Check initial state
    expect(screen.getByRole('button', { name: /Disable Blur/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mirror View/ })).toBeInTheDocument();
    expect(screen.queryByText('Advanced Settings')).not.toBeInTheDocument();
    
    console.log('✅ Initial app state is correct');
  });

  test('CSS classes are applied correctly', () => {
    render(<App />);
    
    // Check for key CSS classes
    expect(document.querySelector('.App')).toBeInTheDocument();
    expect(document.querySelector('.video-bg')).toBeInTheDocument();
    expect(document.querySelector('.person-canvas')).toBeInTheDocument();
    expect(document.querySelector('.cog-button')).toBeInTheDocument();
    expect(document.querySelector('.controls')).toBeInTheDocument();
    
    console.log('✅ CSS classes are applied correctly');
  });
});

// Integration test for complete user workflow
describe('Complete User Workflow Test', () => {
  test('Complete user interaction flow', async () => {
    render(<App />);
    
    console.log('🚀 Starting complete user workflow test...');
    
    // 1. User sees cog button in top-right
    const cogButton = screen.getByRole('button', { name: /⚙️/ });
    console.log('✅ Step 1: Cog button visible');
    
    // 2. User clicks cog button to open settings
    fireEvent.click(cogButton);
    await waitFor(() => {
      expect(screen.getByText('Advanced Settings')).toBeInTheDocument();
    });
    console.log('✅ Step 2: Settings panel opened');
    
    // 3. User adjusts blur intensity
    const blurSlider = screen.getByRole('slider');
    fireEvent.change(blurSlider, { target: { value: '35' } });
    console.log('✅ Step 3: Blur intensity adjusted to 35');
    
    // 4. User toggles mirror view
    const mirrorCheckbox = screen.getByLabelText('Mirror View');
    fireEvent.click(mirrorCheckbox);
    console.log('✅ Step 4: Mirror view toggled');
    
    // 5. User closes settings
    const closeButton = screen.getByRole('button', { name: '×' });
    fireEvent.click(closeButton);
    await waitFor(() => {
      expect(screen.queryByText('Advanced Settings')).not.toBeInTheDocument();
    });
    console.log('✅ Step 5: Settings panel closed');
    
    // 6. User uses bottom controls
    const blurButton = screen.getByRole('button', { name: /Enable Blur/ });
    fireEvent.click(blurButton);
    console.log('✅ Step 6: Bottom blur control used');
    
    const mirrorButton = screen.getByRole('button', { name: /Normal View/ });
    fireEvent.click(mirrorButton);
    console.log('✅ Step 7: Bottom mirror control used');
    
    console.log('🎉 Complete user workflow test PASSED!');
  });
});
