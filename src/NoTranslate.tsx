"use client";

import React from "react";

export interface NoTranslateProps {
  children: React.ReactNode;
}

/**
 * Component that prevents its children from being translated.
 * Wraps content with a data attribute that the translator will skip.
 *
 * @example
 * ```tsx
 * <NoTranslate>This text won't be translated</NoTranslate>
 * ```
 */
export function NoTranslate({ children }: NoTranslateProps) {
  return <span data-no-translate="true">{children}</span>;
}

/**
 * Helper function to mark text as "do not translate".
 * Returns a React element that wraps the text with a data attribute
 * that prevents translation.
 *
 * @param text - The text to exclude from translation
 * @returns A React element wrapping the text
 *
 * @example
 * ```tsx
 * <div>{dnt("Brand Name")}</div>
 * ```
 */
export function dnt(text: string): React.ReactElement {
  return <span data-no-translate="true">{text}</span>;
}
