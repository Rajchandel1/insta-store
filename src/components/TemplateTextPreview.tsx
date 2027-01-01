"use client";

import { useCallback, useMemo, useRef, useState, type MouseEvent } from 'react';
import type { Store } from '@/lib/store';
import {
  getTemplateField,
  compactTemplateContent,
  resetTemplateText,
  updateTemplateText,
  type TemplateContent
} from '@/lib/template-content';
import StoreTemplate from './StoreTemplate';
import { TemplateEditingContext } from './templates/TemplateText';
import { resolveTemplate } from './templates/registry';
import './template-text-editor.css';

type Props = {
  store: Store;
  title: string;
  onSelect: (content?: TemplateContent) => void | boolean | Promise<void | boolean>;
  onClose: () => void;
};

function Pencil() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m15 5 4 4M4 20l4-1 12-12a2.8 2.8 0 0 0-4-4L4 15Z" />
    </svg>
  );
}

export default function TemplateTextPreview({ store, title, onSelect, onClose }: Props) {
  const theme = resolveTemplate(store.theme);
  const [applied, setApplied] = useState<TemplateContent>(() => compactTemplateContent(store.templateContent ?? {}));
  const [draft, setDraft] = useState<TemplateContent | null>(null);
  const [selectedField, setSelectedField] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const savingRef = useRef(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const editing = draft !== null;
  const content = draft ?? applied;
  const definition = getTemplateField(theme, selectedField);
  const selectedValue = content[theme]?.[selectedField] ?? definition?.defaultText ?? '';
  const changedCount = Object.keys(compactTemplateContent(content)[theme] || {}).length;
  const hasChanges = JSON.stringify(applied) !== JSON.stringify(compactTemplateContent(store.templateContent ?? {}));

  const previewStore = useMemo(() => ({ ...store, templateContent: content }), [store, content]);

  const changeText = useCallback((field: string, value: string) => {
    setDraft(current => {
      if (current === null) return current;
      if (current[theme]?.[field] === value) return current;
      return updateTemplateText(current, theme, field, value);
    });
  }, [theme]);

  const selectField = useCallback((field: string) => {
    setSelectedField(field);
    setConfirmReset(false);
  }, []);

  const editor = useMemo(() => ({
    active: editing,
    onChange: changeText,
    onSelect: selectField
  }), [editing, changeText, selectField]);

  function beginEditing() {
    if (savingRef.current) return;
    setSaveError('');
    setSelectedField('');
    setConfirmReset(false);
    setDraft(applied);
  }

  async function applyTemplate() {
    if (savingRef.current || editing) return;
    savingRef.current = true;
    setSaving(true);
    setSaveError('');

    try {
      const result = await onSelect(compactTemplateContent(applied));
      if (result === false) {
        setSaveError('Your template could not be saved. Your edits are still here. Please try again.');
      }
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Unable to save your template. Please try again.');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  function finishEditing(save: boolean) {
    if (save && draft !== null) setApplied(compactTemplateContent(draft));
    setDraft(null);
    setSelectedField('');
    setConfirmReset(false);
    toggleRef.current?.focus({ preventScroll: true });
  }

  function handlePreviewClick(event: MouseEvent<HTMLDivElement>) {
    if (!editing || !(event.target instanceof Element)) return;
    const target = event.target.closest<HTMLElement>('[data-template-copy][contenteditable]');

    if (target) {
      if (target.closest('a')) event.preventDefault();
      event.stopPropagation();
      if (document.activeElement !== target) target.focus({ preventScroll: true });
      selectField(target.dataset.templateCopy || '');
      return;
    }

    if (event.target.closest('a, button, input, select, textarea')) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  function resetSelected() {
    if (!definition) return;
    setDraft(current => current === null ? current : resetTemplateText(current, theme, selectedField));
  }

  return (
    <div className="tte-common-preview">
      <div className="tte-sticky-controls">
        <div className="template-preview-toolbar tte-modal-toolbar">
          <div className="tte-modal-title">
            <span>{title}</span>
            {!editing && hasChanges && (
              <small role="status">
                {store.published ? 'Unsaved text changes — Save & use to update your store.' : 'Text customized'}
              </small>
            )}
          </div>

          <div className="tte-modal-actions">
            <button
              ref={toggleRef}
              type="button"
              className="tte-button tte-edit-toggle"
              aria-pressed={editing}
              disabled={saving}
              onClick={() => editing ? finishEditing(false) : beginEditing()}
            >
              {!editing && <Pencil />}
              {editing ? 'Cancel' : 'Edit text'}
            </button>

            {editing ? (
              <button type="button" className="tte-use-template" onClick={() => finishEditing(true)}>
                Done
              </button>
            ) : (
              <button
                type="button"
                className="tte-use-template"
                disabled={saving}
                aria-busy={saving}
                onClick={applyTemplate}
              >
                {saving ? 'Saving…' : store.published ? 'Save & use' : 'Use this template'}
              </button>
            )}

            <button type="button" disabled={saving} onClick={onClose} aria-label="Close preview">Close ×</button>
          </div>
        </div>

        {saveError && (
          <div className="tte-save-error" role="alert">{saveError}</div>
        )}

        {editing && (
          <div className="tte-inline-toolbar">
            <div className="tte-inline-status">
              <span className="tte-edit-indicator" aria-hidden="true" />
              <span>{definition ? definition.label : 'Tap any outlined text to edit'}</span>
              {definition && <small>{selectedValue.length}/{definition.maxLength}</small>}
            </div>

            {confirmReset ? (
              <div className="tte-inline-reset-confirm">
                <span>Restore all original text?</span>
                <button type="button" onClick={() => setConfirmReset(false)}>Keep</button>
                <button type="button" onClick={() => {
                  setDraft(current => current === null ? current : resetTemplateText(current, theme));
                  setConfirmReset(false);
                }}>Reset</button>
              </div>
            ) : (
              <div className="tte-inline-actions">
                {definition && (
                  <button type="button" onClick={resetSelected} disabled={content[theme]?.[selectedField] === undefined}>
                    Reset text
                  </button>
                )}
                <button type="button" disabled={changedCount === 0} onClick={() => setConfirmReset(true)}>
                  Reset all
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div
        className={`tte-modal-storefront${editing ? ' tte-preview-editing' : ''}`}
        data-selected-template-copy={editing ? selectedField : undefined}
        onClickCapture={handlePreviewClick}
      >
        <TemplateEditingContext.Provider value={editor}>
          <StoreTemplate key={theme} store={previewStore} preview />
        </TemplateEditingContext.Provider>
      </div>
    </div>
  );
}
