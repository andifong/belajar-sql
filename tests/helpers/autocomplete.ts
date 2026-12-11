import { CompletionContext, type CompletionResult } from '@codemirror/autocomplete';
import type { EditorState } from '@codemirror/state';

/** Label saran autocomplete di posisi kursor `pos` (bawaan: akhir dokumen) yang cocok dengan teks yang sedang diketik. */
export async function saranDi(state: EditorState, pos = state.doc.length): Promise<string[]> {
  const context = new CompletionContext(state, pos, true);
  const labels: string[] = [];
  for (const sumber of state.languageDataAt<(c: CompletionContext) => unknown>('autocomplete', pos)) {
    const hasil = (await sumber(context)) as CompletionResult | null;
    if (!hasil) continue;
    const ketikan = state.sliceDoc(hasil.from, pos).toLowerCase();
    for (const o of hasil.options) {
      if (o.label.toLowerCase().startsWith(ketikan)) labels.push(o.label);
    }
  }
  return labels;
}
