# ekko-react

Translate your React app into any language with a single line of code. No code changes, no i18n files, no hassle. Just wrap your app and switch languages on the fly, powered by AI.

## Installation

```bash
npm install ekko-react
# or
yarn add ekko-react
# or
pnpm add ekko-react
```

## Quick Start

### 1. Wrap Your App

```tsx
import { TranslatorProvider } from "ekko-react";

function App() {
  return (
    <TranslatorProvider publicKey="your-public-key" defaultLanguage="en">
      <YourApp />
    </TranslatorProvider>
  );
}
```

### 2. Add a Language Switcher

Use the `useTranslation` hook anywhere in your app to switch languages:

```tsx
import { useTranslation } from "ekko-react";

function LanguageSwitcher() {
  const { switchLanguage, currentLanguage, isLoading } = useTranslation();

  return (
    <div>
      <button onClick={() => switchLanguage("es")} disabled={isLoading}>
        🇪🇸 Spanish
      </button>
      <button onClick={() => switchLanguage("fr")} disabled={isLoading}>
        🇫🇷 French
      </button>
      <button onClick={() => switchLanguage("ja")} disabled={isLoading}>
        🇯🇵 Japanese
      </button>
      <button onClick={() => switchLanguage("en")} disabled={isLoading}>
        🇺🇸 English
      </button>
    </div>
  );
}
```

That's it! Your entire app will automatically translate when users click a button.

## API Reference

### `<TranslatorProvider>`

Wrap your app with this component to enable translations.

#### Props

| Prop              | Type        | Required | Description                                                   |
| ----------------- | ----------- | -------- | ------------------------------------------------------------- |
| `publicKey`       | string      | ✅ Yes   | Your Ekko public API key                                      |
| `defaultLanguage` | string      | ✅ Yes   | The language of your original content (e.g., "en")            |
| `children`        | ReactNode   | ✅ Yes   | Your app components                                           |
| `rootElement`     | HTMLElement | ❌ No    | Custom root element to translate. Defaults to `document.body` |

#### Example

```tsx
<TranslatorProvider publicKey="pk_live_abc123xyz" defaultLanguage="en">
  <App />
</TranslatorProvider>
```

### `useTranslation()`

Access translation controls from any component. Must be used inside `TranslatorProvider`.

#### Returns

| Property          | Type                              | Description                    |
| ----------------- | --------------------------------- | ------------------------------ |
| `switchLanguage`  | `(lang: string) => Promise<void>` | Switch to a different language |
| `currentLanguage` | `string`                          | Currently active language code |
| `isLoading`       | `boolean`                         | True while translating         |

#### Example

```tsx
function LanguageMenu() {
  const { switchLanguage, currentLanguage, isLoading } = useTranslation();

  return (
    <select
      value={currentLanguage}
      onChange={(e) => switchLanguage(e.target.value)}
      disabled={isLoading}
    >
      <option value="en">English</option>
      <option value="es">Español</option>
      <option value="fr">Français</option>
      <option value="de">Deutsch</option>
      <option value="ja">日本語</option>
      <option value="zh">中文</option>
    </select>
  );
}
```

## Supported Languages

ekko-react currently supports 2 languages:

- 🇺🇸 English (en)
- 🇪🇸 Spanish (es)
- More coming soon!

## Features

- ✅ **Zero Configuration** - Just wrap and go
- ✅ **No Code Changes** - Works with your existing app
- ✅ **Instant Translations** - Fast, on-demand translation
- ✅ **Smart Deduplication** - Only translates unique text to save API calls
- ✅ **Original Text Restoration** - Switch back to default language instantly
- ✅ **TypeScript Support** - Full type definitions included
- ✅ **SSR Safe** - Works with Next.js, Remix, and other SSR frameworks
- ✅ **Framework Agnostic** - Works with any React setup

## Framework Support

Works seamlessly with all major React frameworks:

- Next.js (App Router & Pages Router)
- Vite
- Create React App
- Remix
- Gatsby
- Any React 16.8+ app

## Error Handling

Handle translation errors gracefully:

```tsx
function LanguageButton() {
  const { switchLanguage, isLoading } = useTranslation();
  const [error, setError] = useState(null);

  const handleSwitch = async (lang) => {
    try {
      setError(null);
      await switchLanguage(lang);
    } catch (err) {
      setError("Translation failed. Please try again.");
      console.error(err);
    }
  };

  return (
    <div>
      <button onClick={() => handleSwitch("es")} disabled={isLoading}>
        Translate to Spanish
      </button>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
```

## Getting Your API Key

Private access only at this moment...

## License

MIT
