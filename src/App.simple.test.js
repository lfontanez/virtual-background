import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';

describe('Virtual Background Studio - UI Components Test', () => {
  test('1. Cog icon is present in top-right corner', () => {
    render(<App />);
    
    // Verify cog button exists
    const cogButton = screen.getByRole('button', { name: /⚙️/ });
    expect(cogButton).toBeInTheDocument();
    
    // Verify it's positioned correctly (has the correct class)
    expect(cogButton.closest('.cog-button')).toBeInTheDocument();
    console.log('✅ Test 1 PASSED: Cog icon found in top-right corner');
  });

  test('2. Settings panel opens when cog is clicked', async () => {
    render(<App />);
    
    // Verify settings are closed initially
    expect(screen.queryByText('Advanced Settings')).not.toBeInTheDocument();
    
    // Find and click the cog button
    const cogButton = screen.getByRole('button', { name: /⚙️/ });
    fireEvent.click(cogButton);
    
    // Wait for settings panel to appear
    await waitFor(() => {
      expect(screen.getByText('Advanced Settings')).toBeInTheDocument();
    });
    
    console.log('✅ Test 2 PASSED: Settings panel opens when cog icon is clicked');
  });

  test('3. Settings panel contains the expected controls', async () => {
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
    
    console.log('✅ Test 3 PASSED: Settings panel contains expected controls');
  });

  test('4. Bottom controls work correctly', () => {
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
    
    console.log('✅ Test 4 PASSED: Bottom controls work correctly');
  });

  test('5. Settings panel can be closed', async () => {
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
    
    console.log('✅ Test 5 PASSED: Settings panel can be closed');
  });

  test('Initial app state is correct', () => {
    render(<App />);
    
    // Check initial state
    expect(screen.getByRole('button', { name: /Disable Blur/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mirror View/ })).toBeInTheDocument();
    expect(screen.queryByText('Advanced Settings')).not.toBeInTheDocument();
    
    console.log('✅ Initial app state is correct');
  });
});
