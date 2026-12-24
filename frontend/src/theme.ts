import { createTheme, type MantineColorsTuple } from '@mantine/core';
const cadasNavy: MantineColorsTuple = ['#eef1fb','#dce3f7','#b7c5ee','#8da4e3','#6684d8','#496bd0','#3154b8','#172b70','#14245c','#101b45'];
export const cadasTheme = createTheme({
  primaryColor: 'cadasNavy', primaryShade: 7, colors: { cadasNavy },
  fontFamily: "'DM Sans', ui-sans-serif, system-ui, sans-serif",
  headings: { fontFamily: "'DM Sans', ui-sans-serif, system-ui, sans-serif" },
  defaultRadius: 'md', focusRing: 'auto', cursorType: 'pointer',
});
