import * as React from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export function MultiSelect({
  options = [],
  selected = [],
  onChange,
  placeholder = "Seçin...",
  className,
}) {
  const [open, setOpen] = React.useState(false);

  const selectedItems = options.filter((option) =>
    selected.includes(option.value)
  );

  const handleSelect = (value) => {
    const newSelected = selected.includes(value)
      ? selected.filter((v) => v !== value)
      : [...selected, value];
    onChange(newSelected);
  };

  const handleRemove = (value, e) => {
    e.stopPropagation();
    onChange(selected.filter((v) => v !== value));
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full justify-between h-auto min-h-9 font-normal",
            className
          )}
        >
          <div className="flex flex-wrap gap-1 flex-1">
            {selectedItems.length > 0 ? (
              selectedItems.map((item) => (
                <span
                  key={item.value}
                  className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs"
                >
                  {item.label}
                  <X
                    size={12}
                    className="cursor-pointer hover:text-blue-900"
                    onClick={(e) => handleRemove(item.value, e)}
                  />
                </span>
              ))
            ) : (
              <span className="text-slate-500">{placeholder}</span>
            )}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <div className="max-h-60 overflow-auto">
          {options.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-500">
              Seçim yoxdur
            </div>
          ) : (
            options.map((option) => (
              <div
                key={option.value}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-slate-100 text-sm",
                  selected.includes(option.value) && "bg-blue-50"
                )}
                onClick={() => handleSelect(option.value)}
              >
                <div
                  className={cn(
                    "w-4 h-4 border rounded flex items-center justify-center",
                    selected.includes(option.value)
                      ? "bg-blue-500 border-blue-500 text-white"
                      : "border-slate-300"
                  )}
                >
                  {selected.includes(option.value) && <Check size={12} />}
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-bold">
                    {option.label.charAt(0)}
                  </div>
                  <span>{option.label}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
