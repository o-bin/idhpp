export function createPropertyField({ label, value, type = 'text', onChange }) {
  const group = document.createElement('div');
  group.className = 'form-group';

  const labelEl = document.createElement('label');
  labelEl.className = 'form-label';
  labelEl.textContent = label;

  const inputEl = document.createElement('input');
  inputEl.className = 'form-input';
  inputEl.type = type;
  inputEl.value = value !== undefined && value !== null ? value : '';

  inputEl.addEventListener('change', e => {
    const val = type === 'number' ? Number(e.target.value) : e.target.value;
    if (onChange) onChange(val);
  });

  group.appendChild(labelEl);
  group.appendChild(inputEl);

  return {
    element: group,
    input: inputEl,
    setValue(newVal) {
      inputEl.value = newVal;
    }
  };
}

export default createPropertyField;
