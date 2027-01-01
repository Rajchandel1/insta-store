"use client";

import { createContext, useContext, useLayoutEffect, useRef, type ReactNode, type FormEvent, type ClipboardEvent } from 'react';
import type { Store } from '@/lib/store';
import { getTemplateField, getTemplateText } from '@/lib/template-content';
import { resolveTemplate } from './registry';

type EditorContextValue = {
  active: boolean;
  onChange: (field: string, value: string) => void;
  onSelect: (field: string) => void;
};

export const TemplateEditingContext = createContext<EditorContextValue | null>(null);

type Props = {
  store: Store;
  field: string;
  as?: 'span' | 'p' | 'h2' | 'figcaption';
  className?: string;
  id?: string;
  decorative?: boolean;
  children?: ReactNode;
};

type InlineProps = {
  field: string;
  value: string;
  label: string;
  defaultText: string;
  maxLength: number;
  as: NonNullable<Props['as']>;
  className?: string;
  id?: string;
  editor: EditorContextValue;
};

function normalizeText(value: string, maxLength: number) {
  return value.replace(/[\r\n\t]+/g, ' ').slice(0, maxLength);
}

function moveCaretToEnd(node: HTMLElement) {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.selectNodeContents(node);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
}

function InlineText({ field, value, label, defaultText, maxLength, as: Element, className, id, editor }: InlineProps) {
  const elementRef = useRef<HTMLElement | null>(null);
  const composing = useRef(false);

  useLayoutEffect(() => {
    const node = elementRef.current;
    if (!node || composing.current) return;
    if (node.textContent !== value) {
      node.textContent = value;
      if (document.activeElement === node) moveCaretToEnd(node);
    }
  }, [value]);

  function syncText(node: HTMLElement) {
    const text = normalizeText(node.innerText ?? node.textContent ?? '', maxLength);
    if (node.textContent !== text || node.childElementCount > 0) {
      node.textContent = text;
      if (document.activeElement === node) moveCaretToEnd(node);
    }
    editor.onChange(field, text);
  }

  function handleInput(event: FormEvent<HTMLElement>) {
    if (!composing.current) syncText(event.currentTarget);
  }

  function handlePaste(event: ClipboardEvent<HTMLElement>) {
    event.preventDefault();
    const node = event.currentTarget;
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    if (!node.contains(range.commonAncestorContainer)) return;
    const selectedLength = range.toString().length;
    const available = Math.max(0, maxLength - ((node.textContent?.length ?? 0) - selectedLength));
    const text = normalizeText(event.clipboardData.getData('text/plain'), available);
    range.deleteContents();
    if (text) {
      const textNode = document.createTextNode(text);
      range.insertNode(textNode);
      range.setStartAfter(textNode);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    syncText(node);
  }

  return (
    <Element
      ref={(node: HTMLElement | null) => { elementRef.current = node; }}
      id={id}
      className={`${className || ''} tte-inline-text`.trim()}
      data-template-copy={field}
      data-placeholder={defaultText}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      role="textbox"
      aria-label={`Edit ${label}`}
      aria-multiline={false}
      tabIndex={0}
      spellCheck
      enterKeyHint="done"
      onFocus={() => editor.onSelect(field)}
      onInput={handleInput}
      onPaste={handlePaste}
      onDrop={event => event.preventDefault()}
      onCompositionStart={() => { composing.current = true; }}
      onCompositionEnd={event => {
        composing.current = false;
        syncText(event.currentTarget);
      }}
      onBlur={event => {
        composing.current = false;
        syncText(event.currentTarget);
      }}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Enter' || event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          syncText(event.currentTarget);
          event.currentTarget.blur();
        }
      }}
    />
  );
}

export default function TemplateText({ store, field, as: Element = 'span', className, id, decorative, children }: Props) {
  const editor = useContext(TemplateEditingContext);
  const theme = resolveTemplate(store.theme);
  const definition = getTemplateField(theme, field);
  const value = getTemplateText(store.templateContent, theme, field);
  const isCustomized = value !== definition?.defaultText;

  if (editor?.active && definition) {
    return (
      <InlineText
        field={field}
        value={store.templateContent?.[theme]?.[field] ?? definition.defaultText}
        label={definition.label}
        defaultText={definition.defaultText}
        maxLength={definition.maxLength}
        as={Element}
        className={className}
        id={id}
        editor={editor}
      />
    );
  }

  return (
    <Element
      id={id}
      className={className}
      data-template-copy={definition ? field : undefined}
      aria-hidden={decorative || undefined}
    >
      {isCustomized ? value : children ?? value}
    </Element>
  );
}
