import React from 'react';
import { OPCODE_CATALOG } from '../core/opcodes';

// Build set of 8085 opcodes and directives
const OPCODES = new Set<string>([
  ...OPCODE_CATALOG.map(op => op.mnemonic.toUpperCase()),
  'ORG', 'DB', 'DW', 'DS', 'EQU', 'END'
]);

// Build set of 8085 registers
const REGISTERS = new Set<string>([
  'A', 'B', 'C', 'D', 'E', 'H', 'L', 'M', 'SP', 'PSW'
]);

/**
 * Tokenizes and highlights a single line of 8085 Assembly code.
 */
export function highlight8085Line(line: string, lineIndex: number): React.ReactNode {
  let codePart = line;
  let commentPart = '';
  const commentIndex = line.indexOf(';');

  if (commentIndex !== -1) {
    codePart = line.substring(0, commentIndex);
    commentPart = line.substring(commentIndex);
  }

  // Scanner regex for 8085 Assembly tokens
  const tokenRegex = /([A-Za-z_][A-Za-z0-9_]*:)|([0-9][0-9A-Fa-f]*[Hh]\b)|(0x[0-9A-Fa-f]+\b)|(\b\d+\b)|([A-Za-z_][A-Za-z0-9_]*)|([,:+*\/\\-])|(\s+)|(.)/g;

  const elements: React.ReactNode[] = [];
  let match: RegExpExecArray | null;
  let tokIdx = 0;

  while ((match = tokenRegex.exec(codePart)) !== null) {
    const [
      raw,
      labelDef,
      hexH,
      hex0x,
      decNum,
      word,
      punct,
      space,
      other
    ] = match;

    const key = `${lineIndex}-${tokIdx++}`;

    if (labelDef) {
      const labelName = labelDef.slice(0, -1);
      elements.push(
        <span key={key}>
          <span className="text-purple-400 font-bold">{labelName}</span>
          <span className="text-slate-400">:</span>
        </span>
      );
    } else if (hexH || hex0x || decNum) {
      elements.push(
        <span key={key} className="text-amber-300 font-bold">
          {raw}
        </span>
      );
    } else if (word) {
      const upperWord = word.toUpperCase();
      if (OPCODES.has(upperWord)) {
        elements.push(
          <span key={key} className="text-sky-400 font-bold">
            {word}
          </span>
        );
      } else if (REGISTERS.has(upperWord)) {
        elements.push(
          <span key={key} className="text-emerald-400 font-bold">
            {word}
          </span>
        );
      } else {
        // Label reference or generic identifier
        elements.push(
          <span key={key} className="text-purple-300 font-medium">
            {word}
          </span>
        );
      }
    } else if (punct) {
      elements.push(
        <span key={key} className="text-slate-400 font-bold">
          {punct}
        </span>
      );
    } else {
      elements.push(<span key={key}>{raw}</span>);
    }
  }

  if (commentPart) {
    elements.push(
      <span key={`${lineIndex}-comment`} className="text-slate-500 italic">
        {commentPart}
      </span>
    );
  }

  return <React.Fragment key={lineIndex}>{elements}</React.Fragment>;
}

/**
 * Highlights a full block of 8085 Assembly code into formatted line elements.
 */
export function highlight8085Code(code: string): React.ReactNode[] {
  const lines = code.split('\n');
  return lines.map((line, idx) => (
    <div key={idx} className="h-6 leading-6">
      {highlight8085Line(line, idx)}
      {line.length === 0 && <span className="inline-block w-0">&nbsp;</span>}
    </div>
  ));
}
