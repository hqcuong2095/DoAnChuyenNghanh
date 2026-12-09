import React from 'react';

export function DemoQr({ value }) {
  const size = 25;
  let seed = [...value].reduce((total, char) => (total * 31 + char.charCodeAt(0)) >>> 0, 7);
  const cells = Array.from({ length: size * size }, (_, index) => {
    const row = Math.floor(index / size);
    const col = index % size;
    const finder = (top, left) => row >= top && row < top + 7 && col >= left && col < left + 7
      ? row === top || row === top + 6 || col === left || col === left + 6 || (row >= top + 2 && row <= top + 4 && col >= left + 2 && col <= left + 4)
      : null;
    const fixed = finder(0, 0) ?? finder(0, size - 7) ?? finder(size - 7, 0);
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return fixed ?? (seed & 1) === 1;
  });
  return <div className="demo-qr" role="img" aria-label={`Mã QR mô phỏng cho đơn ${value}`} style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>{cells.map((filled, index) => <i key={index} className={filled ? 'filled' : ''} />)}</div>;
}
