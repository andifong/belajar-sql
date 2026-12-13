import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { basicSetup } from 'codemirror';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { Compartment, Prec } from '@codemirror/state';
import { tags } from '@lezer/highlight';
import { EditorView, keymap } from '@codemirror/view';
import type { Skema } from '../../lib/db/schema';
import { useLayarLaptop } from '../../app/useLayarLaptop';
import { MobileToolbar } from './MobileToolbar';
import { akhirQuery, teksSisipan } from './sisip';
import { bahasaSql } from './sql-language';
import { daftarkanEditorAktif, lepaskanEditorAktif, type EditorTerdaftar } from './editorAktif';
import './sql-editor.css';

type Props = {
  /** Isi awal editor. Perubahan prop ini setelah editor dibuat diabaikan. */
  initialValue: string;
  /** Tabel dan kolom untuk autocomplete. Boleh berubah kapan saja (misalnya setelah DROP TABLE). */
  skema?: Skema;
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
  {
    tag: [tags.function(tags.variableName), tags.standard(tags.name)],
    color: 'var(--hl-function)',
  },
  { tag: [tags.typeName, tags.className], color: 'var(--hl-function)' },
  {
    tag: [tags.comment, tags.lineComment, tags.blockComment],
    color: 'var(--hl-comment)',
    fontStyle: 'italic',
  },
  {
    tag: [tags.operator, tags.punctuation, tags.separator, tags.paren],
    color: 'var(--hl-operator)',
  },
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
  // Kotak saran autocomplete mengikuti warna tema (bawaannya terlalu pucat di mode gelap).
  '&.cm-editor .cm-tooltip': {
    backgroundColor: 'var(--surface)',
    color: 'var(--text)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    boxShadow: '0 8px 24px rgb(0 0 0 / 0.18)',
    overflow: 'hidden',
  },
  '&.cm-editor .cm-tooltip-autocomplete > ul': {
    fontFamily: 'var(--font-mono)',
    fontSize: '14px',
    maxHeight: '15em',
  },
  '&.cm-editor .cm-tooltip-autocomplete > ul > li': {
    padding: '4px 12px 4px 8px',
    lineHeight: '1.6',
  },
  '&.cm-editor .cm-tooltip-autocomplete > ul > li[aria-selected]': {
    backgroundColor: 'var(--accent)',
    color: 'var(--on-accent)',
  },
  '&.cm-editor .cm-completionMatchedText': {
    textDecoration: 'none',
    fontWeight: '700',
    color: 'var(--accent)',
  },
  '&.cm-editor li[aria-selected] .cm-completionMatchedText': { color: 'inherit' },
  '&.cm-editor .cm-completionIcon': { opacity: '0.7', width: '1.2em' },
  '&.cm-editor .cm-completionDetail': {
    color: 'var(--muted)',
    fontStyle: 'normal',
    marginLeft: '8px',
  },
});

export function SqlEditor({
  initialValue,
  skema,
  onChange,
  onRun,
  label = 'Editor SQL',
  ref,
}: Props) {
  const laptop = useLayarLaptop();
  const host = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  // Bahasa disimpan di "compartment" supaya skema autocomplete bisa diganti tanpa membuat ulang editor.
  const bahasa = useRef(new Compartment());

  useEffect(() => {
    viewRef.current?.dispatch({ effects: bahasa.current.reconfigure(bahasaSql(skema)) });
  }, [skema]);

  /** Mengganti seluruh isi editor lalu memfokuskannya. Perubahan ini bisa dibatalkan (Ctrl+Z). */
  function gantiIsi(value: string) {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value },
      selection: { anchor: akhirQuery(value) },
    });
    view.focus();
  }

  /** Toolbar HP: menyisipkan teks di posisi kursor (atau mengganti teks yang diblok). */
  function sisip(teks: string) {
    const view = viewRef.current;
    if (!view) return;
    const { from, to } = view.state.selection.main;
    const isi = teksSisipan(
      teks,
      view.state.sliceDoc(Math.max(0, from - 1), from),
      view.state.sliceDoc(to, to + 1),
    );
    view.dispatch({
      changes: { from, to, insert: isi },
      selection: { anchor: from + isi.length },
      scrollIntoView: true,
      userEvent: 'input',
    });
    view.focus();
  }

  /** Toolbar HP: keyboard ditutup dulu supaya hasilnya terlihat. */
  function jalankanDariToolbar() {
    viewRef.current?.contentDOM.blur();
    onRun();
  }

  useImperativeHandle(ref, () => ({ setValue: gantiIsi }));
  // Simpan callback terbaru di ref supaya editor tidak perlu dibuat ulang tiap render.
  const callbacks = useRef({ onChange, onRun });
  callbacks.current = { onChange, onRun };

  // Pendaftaran "editor aktif" untuk tombol "Salin ke editor" di cheatsheet (lihat editorAktif.ts):
  // objeknya tetap sama selama editor ada, didaftarkan saat difokus, dilepas saat editor dibuang.
  const terdaftar = useRef<EditorTerdaftar>(null);
  terdaftar.current ??= { label, setValue: gantiIsi };
  terdaftar.current.label = label;

  useEffect(() => {
    const editor = terdaftar.current!;
    return () => lepaskanEditorAktif(editor);
  }, []);

  useEffect(() => {
    const view = new EditorView({
      parent: host.current!,
      doc: initialValue,
      // Sebelum editor disentuh, sisipan dari toolbar masuk di akhir query.
      selection: { anchor: akhirQuery(initialValue) },
      extensions: [
        basicSetup,
        bahasa.current.of(bahasaSql(skema)),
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
        EditorView.domEventHandlers({
          focus: () => {
            daftarkanEditorAktif(terdaftar.current!);
          },
        }),
      ],
    });
    viewRef.current = view;
    return () => {
      viewRef.current = null;
      view.destroy();
    };
    // Editor hanya dibuat sekali; initialValue, label, dan skema awal sengaja tidak jadi dependensi
    // (perubahan skema ditangani effect di atas).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      {!laptop && <MobileToolbar onSisip={sisip} onJalankan={jalankanDariToolbar} />}
      <div ref={host} className="sql-editor" />
    </>
  );
}
