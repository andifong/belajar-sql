import { useEffect, useRef } from 'react';
import { basicSetup } from 'codemirror';
import { sql, SQLite } from '@codemirror/lang-sql';
import { Prec } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import './sql-editor.css';

type Props = {
  /** Isi awal editor. Perubahan prop ini setelah editor dibuat diabaikan. */
  initialValue: string;
  onChange: (value: string) => void;
  /** Dipanggil saat menekan Ctrl+Enter (atau Cmd+Enter di Mac). */
  onRun: () => void;
  label?: string;
};

const theme = EditorView.theme({
  '&': { backgroundColor: 'var(--surface)', color: 'var(--text)', fontSize: '15px' },
  '.cm-content': { fontFamily: 'ui-monospace, Consolas, monospace', minHeight: '120px' },
  '.cm-gutters': {
    backgroundColor: 'var(--surface)',
    color: 'var(--muted)',
    borderRight: '1px solid var(--border)',
  },
  '&.cm-focused': { outline: '2px solid var(--accent)' },
  // Warna bawaan sorotan baris aktif dan seleksi terlalu terang, sehingga teks sulit dibaca di mode gelap.
  // Selektor "&.cm-editor ..." sengaja dibuat lebih spesifik daripada aturan bawaan tema terang CodeMirror.
  '&.cm-editor .cm-activeLine, &.cm-editor .cm-activeLineGutter': {
    backgroundColor: 'color-mix(in srgb, var(--accent) 10%, transparent)',
  },
  '&.cm-editor .cm-selectionBackground, &.cm-editor.cm-focused .cm-selectionBackground': {
    backgroundColor: 'color-mix(in srgb, var(--accent) 35%, transparent)',
  },
});

export function SqlEditor({ initialValue, onChange, onRun, label = 'Editor SQL' }: Props) {
  const host = useRef<HTMLDivElement>(null);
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
        EditorView.contentAttributes.of({ 'aria-label': label }),
        Prec.highest(
          keymap.of([{ key: 'Mod-Enter', run: () => (callbacks.current.onRun(), true) }]),
        ),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) callbacks.current.onChange(update.state.doc.toString());
        }),
      ],
    });
    return () => view.destroy();
    // Editor hanya dibuat sekali; initialValue dan label sengaja tidak jadi dependensi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} className="sql-editor" />;
}
