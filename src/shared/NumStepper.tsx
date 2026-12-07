import { useState } from 'react';

interface Props {
  value: number; min: number; max: number; label: string;
  onChange: (v: number) => void;
  disabled?: boolean;
  /** "/ 10" text after the buttons */
  of?: string;
  id?: string;
}

/** − / number / + control (the Gear and Brilliance Institute look). Typing is free-form; the value is clamped by the caller. */
export default function NumStepper({ value, min, max, label, onChange, disabled, of, id }: Props) {
  const [txt, setTxt] = useState<string | null>(null);
  return (
    <div className="stepper">
      <button type="button" className="number-btn minus" aria-label={'Lower ' + label} disabled={disabled || value <= min} onClick={() => onChange(value - 1)}>−</button>
      <input id={id} type="number" inputMode="numeric" min={min} max={max} aria-label={label + ' value'} disabled={disabled || min === max}
        value={txt ?? value}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => { if (['e', 'E', '+', '-', '.', ','].includes(e.key)) e.preventDefault(); }}
        onChange={(e) => { setTxt(e.target.value); if (e.target.value !== '') onChange(parseInt(e.target.value, 10)); }}
        onBlur={() => setTxt(null)} />
      <button type="button" className="number-btn plus" aria-label={'Raise ' + label} disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>+</button>
      {of && <span className="of">{of}</span>}
    </div>
  );
}
