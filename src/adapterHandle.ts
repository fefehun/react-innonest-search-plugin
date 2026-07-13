import type { DataAdapter } from '@fefehun/react-plugin-core';

let adapter: DataAdapter | null = null;

export function setDataAdapter(a: DataAdapter | null): void {
  adapter = a;
}

export function getDataAdapter(): DataAdapter | null {
  return adapter;
}
