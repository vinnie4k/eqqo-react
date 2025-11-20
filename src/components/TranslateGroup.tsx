"use client";

import React from "react";

export interface TranslateGroupProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  groupId?: string;
}

/**
 * Component that marks its children to be translated as a group.
 * All text nodes within this component will be combined and translated together,
 * preserving context while maintaining the original formatting structure.
 *
 * You can also use the data-translate-group attribute directly on any element.
 *
 * @example
 * ```tsx
 * <TranslateGroup className="w-full max-w-[692px]">
 *   <span>The</span>
 *   <span>first</span>
 *   <span>AI</span>
 *   <span>for</span>
 *   <span>corporate</span>
 *   <span>events</span>
 * </TranslateGroup>
 * ```
 *
 * @example
 * ```tsx
 * <div data-translate-group className="your-classes">
 *   <span>The</span>
 *   <span>first</span>
 *   <span>AI</span>
 * </div>
 * ```
 */
export function TranslateGroup({
  children,
  groupId,
  ...props
}: TranslateGroupProps) {
  return (
    <div data-translate-group={groupId || "true"} {...props}>
      {children}
    </div>
  );
}
