import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type FormFieldProps = {
  label: string;
  name: string;
  placeholder?: string;
  defaultValue?: string;
  type?: string;
  required?: boolean;
  readOnly?: boolean;
};

export function FormField({
  label,
  name,
  placeholder,
  defaultValue,
  type = "text",
  required,
  readOnly,
}: FormFieldProps) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      {label}
      <Input
        defaultValue={defaultValue}
        name={name}
        placeholder={placeholder}
        readOnly={readOnly}
        required={required}
        type={type}
      />
    </label>
  );
}

type TextareaFieldProps = {
  label: string;
  name: string;
  placeholder?: string;
  defaultValue?: string;
};

export function TextareaField({
  label,
  name,
  placeholder,
  defaultValue,
}: TextareaFieldProps) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      {label}
      <Textarea defaultValue={defaultValue} name={name} placeholder={placeholder} />
    </label>
  );
}

type SelectFieldProps = {
  label: string;
  name: string;
  options: Array<{ label: string; value: string }>;
  defaultValue?: string;
  required?: boolean;
};

export function SelectField({
  label,
  name,
  options,
  defaultValue,
  required,
}: SelectFieldProps) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      {label}
      <select
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        defaultValue={defaultValue}
        name={name}
        required={required}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
