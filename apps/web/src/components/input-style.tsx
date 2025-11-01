import { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface CustomInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  className?: string;
}

export function CustomInput({ label, className, ...props }: CustomInputProps) {
  return (
    <div className="mb-5">
      {label && (
        <label htmlFor={props.id} className="block text-sm font-medium mb-1">
          {label}
        </label>
      )}
      <input
        {...props}
        className={cn(
          "w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500",
          className
        )}
      />
    </div>
  );
}
