import { expect, it } from 'vitest';
import { lerVersao } from '../src/componentes/VersaoAndroid';

it('só reconhece versão nova quando o título traz o número', () => {
  expect(lerVersao('App Android do Rascunho, versão 42')).toBe(42);
  expect(lerVersao('App Android do Rascunho')).toBe(0);
});
