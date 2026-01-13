import { OverlayPanel } from 'primereact/overlaypanel';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import type { Artwork } from '../types/artwork';
import { useRef, useState } from 'react';

interface Props {
  rows: Artwork[];
  onSelect: (ids: number[]) => void;
}

export default function SelectOverlay({ rows, onSelect }: Props) {
  const op = useRef<OverlayPanel>(null); 
  const [count, setCount] = useState<number | null>(null);

  const handleApply = () => {
    if (!count || count <= 0) return;

    const ids = rows.slice(0, count).map(r => r.id);
    onSelect(ids);
    op.current?.hide();
  };

  return (
    <>
      <Button
        label="Select Rows"
      />

      <OverlayPanel ref={op}>
        <div style={{ width: 220 }}>
          <InputNumber
            value={count}
            onValueChange={(e) => setCount(e.value ?? null)}
            placeholder="Enter number"
            min={1}
            max={rows.length}
            className="w-full mb-2"
          />
          <Button label="Apply" className="w-full" onClick={handleApply} />
        </div>
      </OverlayPanel>
    </>
  );
}
