// Props that only steer the styles; without this they also land on the DOM element
export const styleProps = (...names) => ({
  shouldForwardProp: (prop) => !names.includes(prop),
});

export const fontFamily = `BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif`;

export const headingSizes = ['2rem', '1.5rem', '1.25rem', '1rem', '.875rem', '.75rem'];

export const themeColors = {
  dark: '#3f6ad8',
  light: '#3ac47d',
  black: 'var(--bs-body-color)',
  link: 'var(--bs-link-color)',
};
