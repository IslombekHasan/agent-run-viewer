import { definePreview } from '@storybook/nextjs-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import "../src/app/globals.css";

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  decorators: [
    Story => (
      <div className="bg-zinc-950 p-6 font-sans text-zinc-100">
        <Story />
      </div>
    ),
  ],
  parameters: {
    backgrounds: { disable: true },
    layout: "fullscreen",
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
    a11y: {
      test: "error",
    },
  },
});
