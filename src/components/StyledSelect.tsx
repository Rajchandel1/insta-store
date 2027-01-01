"use client";

import {
  useState,
  useRef,
  useEffect,
  useId,
  Children,
  isValidElement,
  type ReactNode,
  type ChangeEvent,
  type SelectHTMLAttributes
} from 'react';
import { createPortal } from 'react-dom';

type Props = SelectHTMLAttributes<HTMLSelectElement>;

export default function StyledSelect({
  children,
  value,
  defaultValue,
  onChange,
  className = '',
  disabled,
  style,
  ...props
}: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [localValue, setLocalValue] = useState(defaultValue);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0, maxHeight: 240 });
  const [active, setActive] = useState(-1);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);

  const options = Children.toArray(children)
    .filter(isValidElement)
    .map(el => {
      const p = el.props as {
        value?: string;
        children?: ReactNode;
        disabled?: boolean;
      };
      return {
        value: String(p.value ?? p.children ?? ''),
        label: p.children,
        disabled: Boolean(p.disabled)
      };
    });

  const enabled = options.flatMap((option, i) => option.disabled ? [] : [i]);
  const unavailable = Boolean(disabled) || enabled.length === 0;
  const selectedValue = value ?? localValue;
  const index = selectedValue === undefined
    ? enabled[0] ?? -1
    : options.findIndex(option => option.value === String(selectedValue));
  const visible = open && !unavailable;
  const activeIndex = enabled.includes(active) ? active : enabled[0] ?? -1;

  function close(focus = false) {
    setOpen(false);
    if (focus) trigger.current?.focus();
  }

  function show(direction = 1) {
    if (unavailable) return;
    const rect = trigger.current?.getBoundingClientRect();
    if (!rect) return;

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const below = Math.max(0, viewportHeight - rect.bottom - 14);
    const above = Math.max(0, rect.top - 14);
    const opensBelow = below >= 160 || below >= above;
    const maxHeight = Math.min(260, opensBelow ? below : above);
    const width = Math.max(0, Math.min(Math.max(rect.width, 160), viewportWidth - 16));

    if (maxHeight < 24 || width < 24) return;

    setPosition({
      top: opensBelow ? rect.bottom + 6 : Math.max(8, rect.top - maxHeight - 6),
      left: Math.max(8, Math.min(rect.left, viewportWidth - width - 8)),
      width,
      maxHeight
    });

    setActive(
      enabled.includes(index)
        ? index
        : direction < 0
          ? enabled[enabled.length - 1]
          : enabled[0]
    );
    setOpen(true);
  }

  function choose(i: number) {
    const option = options[i];
    if (unavailable || !option || option.disabled) return;

    if (value === undefined) setLocalValue(option.value);

    onChange?.({
      target: { value: option.value },
      currentTarget: { value: option.value }
    } as ChangeEvent<HTMLSelectElement>);

    close(true);
  }

  function move(direction: number) {
    if (!enabled.length) return;
    setActive(previous => {
      const current = enabled.indexOf(previous);
      if (current < 0) {
        return direction < 0 ? enabled[enabled.length - 1] : enabled[0];
      }
      return enabled[(current + direction + enabled.length) % enabled.length];
    });
  }

  useEffect(() => {
    if (unavailable) setOpen(false);
  }, [unavailable]);

  useEffect(() => {
    if (!visible) return;
    list.current?.focus({ preventScroll: true });

    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!list.current?.contains(target) && !trigger.current?.contains(target)) {
        setOpen(false);
      }
    };

    const resize = (event: Event) => {
      if (event.target instanceof Node && list.current?.contains(event.target)) return;
      if (list.current?.contains(document.activeElement)) {
        trigger.current?.focus({ preventScroll: true });
      }
      setOpen(false);
    };

    document.addEventListener('pointerdown', outside);
    window.addEventListener('resize', resize);
    document.addEventListener('scroll', resize, true);

    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('resize', resize);
      document.removeEventListener('scroll', resize, true);
    };
  }, [visible]);

  useEffect(() => {
    if (!visible || activeIndex < 0) return;
    const menu = list.current;
    const option = document.getElementById(`${id}-option-${activeIndex}`);
    if (!menu || !option) return;

    const menuRect = menu.getBoundingClientRect();
    const optionRect = option.getBoundingClientRect();

    if (optionRect.top < menuRect.top) {
      menu.scrollTop -= menuRect.top - optionRect.top;
    } else if (optionRect.bottom > menuRect.bottom) {
      menu.scrollTop += optionRect.bottom - menuRect.bottom;
    }
  }, [visible, activeIndex, id]);

  return (
    <>
      <button
        ref={trigger}
        id={props.id}
        type="button"
        disabled={unavailable}
        style={style}
        className={`v3-select min-w-0 min-h-[44px] max-w-full ${className}`}
        aria-haspopup="listbox"
        aria-expanded={visible}
        aria-controls={visible ? `${id}-list` : undefined}
        aria-label={props['aria-label'] || 'Choose ' + String(options[index]?.value || 'option')}
        aria-labelledby={props['aria-labelledby']}
        aria-describedby={props['aria-describedby']}
        aria-invalid={props['aria-invalid']}
        onClick={() => visible ? close() : show()}
        onKeyDown={event => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            show(event.key === 'ArrowUp' ? -1 : 1);
          }
        }}
      >
        <span className="min-w-0 truncate">
          {options[index]?.label ?? (enabled.length ? 'Select' : 'No options available')}
        </span>
        <svg
          className="shrink-0"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {visible && createPortal(
        <div
          ref={list}
          id={`${id}-list`}
          tabIndex={-1}
          role="listbox"
          aria-label={props['aria-label'] || 'Options'}
          aria-labelledby={props['aria-labelledby']}
          aria-activedescendant={activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined}
          className="v3-select-menu overflow-y-auto overflow-x-hidden overscroll-contain motion-reduce:transition-none"
          style={position}
          onClick={event => event.stopPropagation()}
          onKeyDown={event => {
            if (event.key === 'Escape') {
              event.preventDefault();
              event.stopPropagation();
              close(true);
            } else if (event.key === 'Tab') {
              close(true);
            } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              move(event.key === 'ArrowDown' ? 1 : -1);
            } else if (event.key === 'Home' || event.key === 'End') {
              event.preventDefault();
              setActive(event.key === 'Home' ? enabled[0] : enabled[enabled.length - 1]);
            } else if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              choose(activeIndex);
            }
          }}
        >
          {options.map((option, i) => (
            <div
              id={`${id}-option-${i}`}
              role="option"
              aria-selected={i === index}
              aria-disabled={option.disabled}
              key={`${option.value}-${i}`}
              className={`v3-select-option min-w-0 min-h-[44px] ${i === activeIndex ? 'active' : ''} ${option.disabled ? 'cursor-not-allowed' : ''}`}
              onMouseEnter={() => {
                if (!option.disabled) setActive(i);
              }}
              onClick={() => choose(i)}
            >
              <span className="min-w-0 whitespace-normal" style={{ overflowWrap: 'anywhere' }}>
                {option.label}
              </span>
              {i === index && <span className="shrink-0" aria-hidden="true">✓</span>}
            </div>
          ))}
        </div>,
        trigger.current?.closest('dialog') || document.body
      )}
    </>
  );
}
