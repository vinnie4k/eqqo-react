# eqqo-react

Translate your React app into any language with a few lines of code. No code changes, no i18n files, no hassle. Just wrap your app and switch languages on the fly, powered by AI.

## Installation

```bash
npm install eqqo-react
# or
yarn add eqqo-react
# or
pnpm add eqqo-react
```

**Note:** The `LanguageSelector` component works out of the box with inline styles. No CSS framework required! However, you can optionally customize it with Tailwind CSS or your own `className`.

## Quick Start

### 1. Wrap Your App

```tsx
import { TranslatorProvider } from "eqqo-react";

function App() {
  return (
    <TranslatorProvider publicKey="your-public-key" defaultLanguage="en">
      <YourApp />
    </TranslatorProvider>
  );
}
```

### 2. Add a Language Switcher

#### Option A: Use the Built-in LanguageSelector Component

The easiest way to add language switching is with the pre-built `LanguageSelector` component:

```tsx
import { LanguageSelector } from "eqqo-react";

function App() {
  return (
    <div>
      <LanguageSelector />
      <YourContent />
    </div>
  );
}
```

Customize the appearance with props:

```tsx
<LanguageSelector
  languages={["en", "es", "fr", "de", "ja", "zh-hans"]}
  textStyle="abbreviated"
  variant="searchable"
  className="my-custom-class"
/>
```

#### Option B: Build Your Own with useTranslation Hook

For custom UI, use the `useTranslation` hook:

```tsx
import { useTranslation } from "eqqo-react";

function LanguageSwitcher() {
  const { switchLanguage, currentLanguage, isLoading } = useTranslation();

  return (
    <div>
      <button onClick={() => switchLanguage("es")} disabled={isLoading}>
        Español
      </button>
      <button onClick={() => switchLanguage("en")} disabled={isLoading}>
        English
      </button>
    </div>
  );
}
```

That's it! Your entire app will automatically translate when users switch languages.

## Excluding Content from Translation

Sometimes you need to prevent certain text from being translated (like brand names, code snippets, or proper nouns). Eqqo provides two ways to mark content as "do not translate":

### Using the `dnt()` function

The `dnt()` function is a quick way to mark inline text:

```tsx
import { dnt } from "eqqo-react";

function App() {
  return (
    <div>
      <h1>Welcome to {dnt("MyBrand")}</h1>
      <p>Use the command {dnt("npm install")} to get started</p>
    </div>
  );
}
```

### Using the `<NoTranslate>` Component

For larger blocks of content, use the `NoTranslate` component:

```tsx
import { NoTranslate } from "eqqo-react";

function App() {
  return (
    <div>
      <h1>Welcome to our app</h1>
      <NoTranslate>
        <pre>
          <code>const greeting = "Hello, World!"; console.log(greeting);</code>
        </pre>
      </NoTranslate>
      <p>This text will be translated normally</p>
    </div>
  );
}
```

**Note:** Any content wrapped in `dnt()` or `<NoTranslate>` will remain in its original form regardless of the selected language.

## API Reference

### `<TranslatorProvider>`

Wrap your app with this component to enable translations.

#### Props

| Prop              | Type        | Required | Description                                                   |
| ----------------- | ----------- | -------- | ------------------------------------------------------------- |
| `publicKey`       | string      | ✅ Yes   | Your Eqqo public API key                                      |
| `defaultLanguage` | string      | ✅ Yes   | The language of your original content (e.g., "en")            |
| `children`        | ReactNode   | ✅ Yes   | Your app components                                           |
| `rootElement`     | HTMLElement | ❌ No    | Custom root element to translate. Defaults to `document.body` |

#### Example

```tsx
<TranslatorProvider publicKey="pk_live_abc123xyz" defaultLanguage="en">
  <App />
</TranslatorProvider>
```

### `<LanguageSelector>`

A ready-to-use language selector component with dropdown UI. Includes loading states, searchable variant, and customizable styling.

#### Props

| Prop        | Type                         | Default        | Description                             |
| ----------- | ---------------------------- | -------------- | --------------------------------------- |
| `languages` | `string[]`                   | `["en", "es"]` | Array of language codes to display      |
| `textStyle` | `"abbreviated" \| "default"` | `"default"`    | Display style: "EN" vs "English"        |
| `variant`   | `"default" \| "searchable"`  | `"default"`    | Dropdown variant: simple or with search |
| `className` | `string`                     | `""`           | Additional CSS class for custom styling |

#### Examples

**Default variant:**

```tsx
<LanguageSelector languages={["en", "es", "fr", "de"]} />
```

**With language variants:**

```tsx
<LanguageSelector
  languages={["en-gb", "en-us", "pt-br", "pt-pt", "zh-hans", "zh-hant"]}
/>
```

**Searchable variant with abbreviated text:**

```tsx
<LanguageSelector variant="searchable" textStyle="abbreviated" />
```

**Custom styling with Tailwind:**

```tsx
<LanguageSelector
  className="shadow-xl"
  languages={["en", "es", "fr", "de", "ja"]}
/>
```

You can override any of the default Tailwind classes by passing your own `className`.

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
    </select>
  );
}
```

### `<NoTranslate>`

Component that prevents its children from being translated.

#### Props

| Prop       | Type      | Required | Description                         |
| ---------- | --------- | -------- | ----------------------------------- |
| `children` | ReactNode | ✅ Yes   | Content to exclude from translation |

#### Example

```tsx
<NoTranslate>
  <div>This content will not be translated</div>
</NoTranslate>
```

### `dnt()`

Helper function that wraps text in a component to exclude it from translation.

#### Parameters

| Parameter | Type   | Description                          |
| --------- | ------ | ------------------------------------ |
| `text`    | string | The text to exclude from translation |

#### Returns

A React element that prevents the text from being translated.

#### Example

```tsx
<p>Welcome to {dnt("GitHub")} - the world's leading platform</p>
```

## Supported Languages

eqqo-react supports 40+ language codes, including source languages and target language variants:

### Source Languages

- **AR** - Arabic (العربية)
- **BG** - Bulgarian (Български)
- **CS** - Czech (Čeština)
- **DA** - Danish (Dansk)
- **DE** - German (Deutsch)
- **EL** - Greek (Ελληνικά)
- **EN** - English (all English variants)
- **ES** - Spanish (all Spanish variants)
- **ET** - Estonian (Eesti)
- **FI** - Finnish (Suomi)
- **FR** - French (Français)
- **HE** - Hebrew (עברית) - next-gen models only
- **HU** - Hungarian (Magyar)
- **ID** - Indonesian (Bahasa Indonesia)
- **IT** - Italian (Italiano)
- **JA** - Japanese (日本語)
- **KO** - Korean (한국어)
- **LT** - Lithuanian (Lietuvių)
- **LV** - Latvian (Latviešu)
- **NB** - Norwegian Bokmål (Norsk Bokmål)
- **NL** - Dutch (Nederlands)
- **PL** - Polish (Polski)
- **PT** - Portuguese (all Portuguese variants)
- **RO** - Romanian (Română)
- **RU** - Russian (Русский)
- **SK** - Slovak (Slovenčina)
- **SL** - Slovenian (Slovenščina)
- **SV** - Swedish (Svenska)
- **TH** - Thai (ไทย) - next-gen models only
- **TR** - Turkish (Türkçe)
- **UK** - Ukrainian (Українська)
- **VI** - Vietnamese (Tiếng Việt) - next-gen models only
- **ZH** - Chinese (all Chinese variants)

### Target Language Variants

- **EN-GB** - English (British)
- **EN-US** - English (American)
- **ES-419** - Spanish (Latin American)
- **PT-BR** - Portuguese (Brazilian)
- **PT-PT** - Portuguese (European)
- **ZH-HANS** - Chinese (Simplified)
- **ZH-HANT** - Chinese (Traditional)

**Note:** Language codes are case-insensitive. You can use `"en-gb"`, `"EN-GB"`, or `"En-Gb"` - they all work the same way.

## Customization

The `LanguageSelector` component works out of the box with built-in styles. You can customize it by passing a `className` prop with your own CSS classes (Tailwind, CSS modules, or plain CSS):

### With Tailwind CSS

```tsx
<LanguageSelector
  className="shadow-2xl ring-2 ring-blue-500"
  languages={["en", "es"]}
/>
```

### With Custom CSS

```tsx
<LanguageSelector className="my-custom-selector" languages={["en", "es"]} />
```

```css
.my-custom-selector {
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}
```

### Build Your Own UI

If you need complete control, build your own UI using the `useTranslation` hook:

```tsx
function CustomLanguageSelector() {
  const { switchLanguage, currentLanguage, isLoading } = useTranslation();

  return (
    <div>
      <button onClick={() => switchLanguage("en")} disabled={isLoading}>
        {currentLanguage === "en" ? "✓" : ""} English
      </button>
      <button onClick={() => switchLanguage("es")} disabled={isLoading}>
        {currentLanguage === "es" ? "✓" : ""} Español
      </button>
    </div>
  );
}
```

## Features

- ✅ **Zero Configuration** - Just wrap and go
- ✅ **No Code Changes** - Works with your existing app
- ✅ **Instant Translations** - Fast, on-demand translation
- ✅ **Smart Deduplication** - Only translates unique text to save API calls
- ✅ **Original Text Restoration** - Switch back to default language instantly
- ✅ **TypeScript Support** - Full type definitions included
- ✅ **SSR Safe** - Works with Next.js, Remix, and other SSR frameworks
- ✅ **Framework Agnostic** - Works with any React setup
- ✅ **Styled & Ready** - Pre-built component that works out of the box, customizable with any CSS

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
        Translate to Español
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
