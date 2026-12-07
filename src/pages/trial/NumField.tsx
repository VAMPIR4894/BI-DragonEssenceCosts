interface Props { id: string; label: string; value: number | null; onChange: (v: string) => void; placeholder?: string }

/** Whole-number input. A value of 0 shows as empty so it can be cleared and retyped. */
export default function NumField({ id, label, value, onChange, placeholder }: Props) {
  return (
    <div className="fld">
      <label htmlFor={id}>{label}</label>
      <input className="f" id={id} type="number" min={0} inputMode="numeric" placeholder={placeholder ?? '0'} value={value ? value : ''} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
