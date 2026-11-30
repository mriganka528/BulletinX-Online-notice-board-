"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function FilterSelect({ id, name, value, all, options, className }: {
  id: string; name: string; value: string; all?: string; options: { value: string; label: string }[]; className?: string;
}) {
  return <Select key={value} name={name} defaultValue={value || "any/all"}>
    <SelectTrigger id={id} className={className}><SelectValue /></SelectTrigger>
    <SelectContent>
      {all && <SelectItem value="any/all">{all}</SelectItem>}
      {options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
    </SelectContent>
  </Select>;
}
