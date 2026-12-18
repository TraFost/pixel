export type FigureName = 'pipeline' | 'scale' | 'contrast' | 'sounds';

export type Block =
  | string
  | { list: string[] }
  | { code: string; caption: string }
  | { table: string[][]; caption: string }
  | { figure: FigureName; caption: string };

const text = (block: Block) => (typeof block === 'string' ? block : 'list' in block ? block.list.join(' ') : '');

export const minutes = (blocks: Block[]) =>
  Math.max(1, Math.round(blocks.map(text).join(' ').split(/\s+/).length / 200));
