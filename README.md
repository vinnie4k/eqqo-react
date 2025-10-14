# ekko-react

A high-performance React library for client-side, runtime text translation with API integration. SSR-safe and compatible with all major React frameworks (Next.js, Vite, Create React App).

## Installation

```bash
npm install ekko-react
# or
yarn add ekko-react
# or
pnpm add ekko-react
```

## Quick Start

Wrap your app with the `TranslatorProvider` and provide your API configuration:

```tsx
import { TranslatorProvider } from "ekko-react";

function App() {
  return (
    <TranslatorProvider apiKey="your-api-key" defaultLanguage="en">
      <MainLayout />
    </TranslatorProvider>
  );
}
```

Then use the `useTranslation` hook in any child component to trigger translations:

```tsx
import { useTranslation } from "ekko-react";

function LanguageSwitcher() {
  const { switchLanguage, currentLanguage, isLoading } = useTranslation();

  return (
    <div>
      <p>Current Language: {currentLanguage}</p>
      <button onClick={() => switchLanguage("es")} disabled={isLoading}>
        {isLoading ? "Translating..." : "Spanish"}
      </button>
      <button onClick={() => switchLanguage("fr")} disabled={isLoading}>
        {isLoading ? "Translating..." : "French"}
      </button>
      <button onClick={() => switchLanguage("en")} disabled={isLoading}>
        {isLoading ? "Translating..." : "English"}
      </button>
    </div>
  );
}
```

## API Reference

### `<TranslatorProvider>`

The provider component that enables translation functionality for all child components.

#### Props

- **`apiKey`** (string, required): Your translation API key
- **`defaultLanguage`** (string, required): The default language of your content (e.g., "en")
- **`children`** (ReactNode, required): The components to wrap
- **`rootElement`** (HTMLElement, optional): Custom root element to parse. Defaults to `document.body`
- **`apiEndpoint`** (string, optional): Custom API endpoint for translations. Defaults to `"/api/translate"`

#### Example

```tsx
<TranslatorProvider
  apiKey="your-api-key"
  defaultLanguage="en"
  apiEndpoint="https://api.example.com/translate"
>
  <App />
</TranslatorProvider>
```

### `useTranslation()`

Hook to access translation functionality from any child component. Must be used within a `TranslatorProvider` component.

#### Returns

- **`switchLanguage(lang: string)`**: Async function to switch to a different language
  - If switching to the default language, restores original text
  - Otherwise, fetches translations from your API endpoint
- **`currentLanguage`**: The currently active language code
- **`isLoading`**: Boolean indicating if a translation is in progress

#### Example

```tsx
function MyComponent() {
  const { switchLanguage, currentLanguage, isLoading } = useTranslation();

  const handleTranslate = async () => {
    try {
      await switchLanguage("ja");
      console.log("Translation complete!");
    } catch (error) {
      console.error("Translation failed:", error);
    }
  };

  return (
    <button onClick={handleTranslate} disabled={isLoading}>
      {isLoading
        ? "Translating..."
        : `Translate to Japanese (Current: ${currentLanguage})`}
    </button>
  );
}
```

## API Integration

The library expects your backend API to accept POST requests with the following format:

### Request Format

```json
{
  "apiKey": "your-api-key",
  "targetLanguage": "es",
  "texts": ["Hello", "Welcome to our app", "Click here"]
}
```

### Response Format

```json
{
  "translations": ["Hola", "Bienvenido a nuestra aplicación", "Haz clic aquí"]
}
```

The `translations` array should contain the translated strings in the same order as the input `texts` array.

## How It Works

ekko-react uses the high-performance `TreeWalker` API to efficiently traverse the DOM and extract text nodes. It:

1. **Finds all text nodes** in the DOM tree
2. **Filters out** `<script>` and `<style>` elements
3. **Ignores** whitespace-only text nodes
4. **Stores** original text content for restoration
5. **Sends unique text** to your translation API
6. **Updates** text nodes in-place for instant UI updates

## SSR Safety

All DOM operations are wrapped in checks to ensure they only run on the client. This makes ekko-react safe to use with:

- ✅ Next.js (App Router and Pages Router)
- ✅ Remix
- ✅ Gatsby
- ✅ Any other SSR/SSG framework

## Framework Compatibility

ekko-react works with:

- ✅ Next.js
- ✅ Vite
- ✅ Create React App
- ✅ Remix
- ✅ Gatsby
- ✅ Any React 16.8+ application

## TypeScript

ekko-react is written in TypeScript and includes full type definitions.

```tsx
import type {
  TranslationContextValue,
  TranslatorProviderProps,
} from "ekko-react";
```

## Error Handling

The `switchLanguage` function throws errors if the API request fails. Always wrap it in a try-catch block or use `.catch()` when calling it:

```tsx
// Using async/await
try {
  await switchLanguage("es");
} catch (error) {
  console.error("Translation failed:", error);
}

// Using promises
switchLanguage("es").catch((error) => {
  console.error("Translation failed:", error);
});
```

## License

MIT
