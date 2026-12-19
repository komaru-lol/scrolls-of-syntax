import { useEffect, useRef } from 'react';
import { EditorState, Compartment, StateEffect, StateField } from '@codemirror/state';
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  drawSelection,
  rectangularSelection,
  crosshairCursor,
  Decoration,
  type DecorationSet,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { bracketMatching, indentOnInput, syntaxHighlighting, HighlightStyle, indentUnit } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { cpp } from '@codemirror/lang-cpp';

/** Syntax colours tuned to match the game's palette. */
const sanctumHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: '#c4a1ff' },
  { tag: tags.controlKeyword, color: '#f4a4c0' },
  { tag: tags.operatorKeyword, color: '#c4a1ff' },
  { tag: tags.typeName, color: '#6ee7d7' },
  { tag: tags.standard(tags.typeName), color: '#6ee7d7' },
  { tag: tags.className, color: '#6ee7d7' },
  { tag: tags.namespace, color: '#8fd4ff' },
  { tag: tags.function(tags.variableName), color: '#8fd4ff' },
  { tag: tags.function(tags.propertyName), color: '#8fd4ff' },
  { tag: tags.number, color: '#ffc46b' },
  { tag: tags.bool, color: '#ffc46b' },
  { tag: tags.string, color: '#a8e6a1' },
  { tag: tags.character, color: '#a8e6a1' },
  { tag: tags.escape, color: '#ffc46b' },
  { tag: tags.comment, color: '#6b7a99', fontStyle: 'italic' },
  { tag: tags.lineComment, color: '#6b7a99', fontStyle: 'italic' },
  { tag: tags.meta, color: '#f4a4c0' },
  { tag: tags.processingInstruction, color: '#f4a4c0' },
  { tag: tags.operator, color: '#d7e3ff' },
  { tag: tags.punctuation, color: '#9fb0d0' },
  { tag: tags.bracket, color: '#9fb0d0' },
  { tag: tags.variableName, color: '#e6edff' },
  { tag: tags.propertyName, color: '#e6edff' },
  { tag: tags.invalid, color: '#ff6b81' },
]);

export interface CodeEditorProps {
  value: string;
  onChange(value: string): void;
  /** Disables editing (while a run is in flight, or after a mission is solved). */
  readOnly?: boolean;
  /** 1-based line numbers to highlight as containing an error. */
  errorLines?: number[];
  ariaLabel?: string;
}

const errorLineTheme = EditorView.baseTheme({
  '.cm-errorLine': {
    backgroundColor: 'rgba(248, 92, 114, 0.16)',
    boxShadow: 'inset 3px 0 0 0 #f85c72',
  },
});

/** Lines flagged by the compiler, applied as line decorations. */
const setErrorLines = StateEffect.define<number[]>();
const errorLineMark = Decoration.line({ class: 'cm-errorLine' });

const errorLineField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(decorations, transaction) {
    let next = decorations.map(transaction.changes);
    for (const effect of transaction.effects) {
      if (!effect.is(setErrorLines)) continue;
      const doc = transaction.state.doc;
      const marks = effect.value
        .filter((lineNumber) => lineNumber >= 1 && lineNumber <= doc.lines)
        .map((lineNumber) => errorLineMark.range(doc.line(lineNumber).from));
      marks.sort((a, b) => a.from - b.from);
      next = Decoration.set(marks);
    }
    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});

export function CodeEditor({ value, onChange, readOnly = false, errorLines = [], ariaLabel }: CodeEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const readOnlyCompartment = useRef(new Compartment());

  onChangeRef.current = onChange;

  // Create the editor once.
  useEffect(() => {
    if (!hostRef.current) return undefined;

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightSpecialChars(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        rectangularSelection(),
        crosshairCursor(),
        highlightActiveLine(),
        syntaxHighlighting(sanctumHighlight),
        cpp(),
        indentUnit.of('    '),
        errorLineTheme,
        errorLineField,
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        EditorView.lineWrapping,
        readOnlyCompartment.current.of(EditorState.readOnly.of(readOnly)),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) onChangeRef.current(update.state.doc.toString());
        }),
        EditorView.contentAttributes.of({
          'aria-label': ariaLabel ?? 'C++ source code editor',
          spellcheck: 'false',
          autocapitalize: 'off',
          autocorrect: 'off',
        }),
      ],
    });

    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // The editor is created once; `value` is synced by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push external value changes (mission switch, "reset code") into the editor.
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current === value) return;
    view.dispatch({
      changes: { from: 0, to: current.length, insert: value },
      selection: { anchor: Math.min(value.length, view.state.selection.main.anchor) },
    });
  }, [value]);

  // Toggle read-only without rebuilding the editor.
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: readOnlyCompartment.current.reconfigure(EditorState.readOnly.of(readOnly)),
    });
  }, [readOnly]);

  // Mark error lines.
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({ effects: setErrorLines.of(errorLines) });
  }, [errorLines]);

  return <div ref={hostRef} className="sos-editor-host h-full w-full overflow-hidden" />;
}
