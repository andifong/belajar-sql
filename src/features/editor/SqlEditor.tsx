import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { basicSetup } from 'codemirror';
import { sql, SQLite } from '@codemirror/lang-sql';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { Prec } from '@codemirror/state';
import { tags } from '@lezer/highlight';
import { EditorView, keymap } from '@codemirror/view';
import './sql-editor.css';

type Props = {
  /** Isi awal editor. Perubahan prop ini setelah editor dibuat diabaikan. */
  initialValue: string;
  onChange: (value: string) => void;
  /** Dipanggil saat menekan Ctrl+Enter (atau Cmd+Enter di Mac). */
  onRun: () => void;
  label?: string;
  ref?: Ref<SqlEditorHandle>;
};

/** Aksi yang bisa dipanggil dari luar, misalnya oleh tombol "Perbaiki". */
export type SqlEditorHandle = {
  /** Mengganti seluruh isi editor (onChange ikut terpanggil). */
  setValue: (value: string) => void;
};

/** Warna sintaks memakai token tema, sehingga terbaca jelas di mode terang maupun gelap. */
const warnaSintaks = HighlightStyle.define([
  { tag: tags.keyword, color: 'var(--hl-keyword)', fontWeight: '600' },
  { tag: [tags.string, tags.special(tags.string)], color: 'var(--hl-string)' },
  { tag: [tags.number, tags.bool, tags.null], color: 'var(--hl-number)' },
  { tag: [tags.function(tags.variableName), tags.standard(tags.name)], color: 'var(--hl-function)' },
  { tag: [tags.typeName, tags.className], color: 'var(--hl-function)' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: 'var(--hl-comment)', fontStyle: 'italic' },
  { tag: [tags.operator, tags.punctuation, tags.separator, tags.paren], color: 'var(--hl-operator)' },
]);

const theme = EditorView.theme({
  '&': { backgroundColor: 'var(--surface)', color: 'var(--text)', fontSize: '15px' },
  '.cm-content': { fontFamily: 'var(--font-mono)', minHeight: '140px', padding: '8px 0' },
  '.cm-gutters': {
    backgroundColor: 'var(--surface)',
    color: 'var(--muted)',
    border: 'none',
  },
  '&.cm-focused': { outline: 'none' },
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--accent)', borderLeftWidth: '2px' },
  '&.cm-editor .cm-matchingBracket': {
    backgroundColor: 'var(--accent-soft)',
    outline: '1px solid var(--accent)',
  },
  // Warna bawaan sorotan baris aktif dan seleksi terlalu terang, sehingga teks sulit dibaca di mode gelap.
  // Selektor "&.cm-editor ..." sengaja dibuat lebih spesifik daripada aturan bawaan tema terang CodeMirror.
  '&.cm-editor .cm-activeLine, &.cm-editor .cm-activeLineGutter': {
    backgroundColor: 'color-mix(in srgb, var(--accent) 10%, transparent)',
  },
  '&.cm-editor .cm-selectionBackground, &.cm-editor.cm-focused .cm-selectionBackground': {
    backgroundColor: 'color-mix(in srgb, var(--accent) 35%, transparent)',
  },
});

export function SqlEditor({ initialValue, onChange, onRun, label = 'Editor SQL', ref }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);

  useImperativeHandle(ref, () => ({
    setValue(value) {
      const view = viewRef.current;
      if (!view) return;
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } });
      view.focus();
    },
  }));
  // Simpan callback terbaru di ref supaya editor tidak perlu dibuat ulang tiap render.
  const callbacks = useRef({ onChange, onRun });
  callbacks.current = { onChange, onRun };

  useEffect(() => {
    const view = new EditorView({
      parent: host.current!,
      doc: initialValue,
      extensions: [
        basicSetup,
        sql({ dialect: SQLite, upperCaseKeywords: true }),
        theme,
        syntaxHighlighting(warnaSintaks),
        // Query panjang turun ke baris berikutnya, jadi tidak perlu digeser ke samping (penting di HP).
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ 'aria-label': label }),
        Prec.highest(
          keymap.of([{ key: 'Mod-Enter', run: () => (callbacks.current.onRun(), true) }]),
        ),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) callbacks.current.onChange(update.state.doc.toString());
        }),
      ],
    });
    viewRef.current = view;
    return () => {
      viewRef.current = null;
      view.destroy();
    };
    // Editor hanya dibuat sekali; initialValue dan label sengaja tidak jadi dependensi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} className="sql-editor" />;
}
