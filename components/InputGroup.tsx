import React from 'react';

interface InputGroupProps {
  label: string;
  id: string;
  type?: string;
  value: string | number | boolean;
  checked?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  options?: string[];
  prefix?: string;
  suffix?: string;
  min?: number;
}

export const InputGroup: React.FC<InputGroupProps> = ({ 
  label, id, type = "text", value, checked, onChange, options, prefix, suffix, min 
}) => {
  if (type === 'checkbox') {
    return (
      <div className="flex items-center space-x-3 py-2">
        <input
          id={id}
          name={id}
          type="checkbox"
          className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
          checked={checked}
          onChange={onChange}
        />
        <label htmlFor={id} className="text-sm font-medium text-gray-700 select-none">
          {label}
        </label>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-1">
      <label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <div className="relative rounded-md shadow-sm">
        {prefix && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <span className="text-gray-500 sm:text-sm">{prefix}</span>
          </div>
        )}
        
        {options ? (
          <select
            id={id}
            value={value as string | number}
            onChange={onChange}
            className="block w-full rounded-md border-gray-300 bg-gray-100 py-2.5 pl-3 pr-10 text-base text-black focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm border"
          >
            {options.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        ) : (
          <input
            type={type}
            name={id}
            id={id}
            min={min}
            className={`block w-full rounded-md border-gray-300 bg-gray-100 py-2.5 text-black ring-1 ring-inset ring-gray-300 placeholder:text-gray-500 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 ${prefix ? 'pl-8' : 'pl-3'} ${suffix ? 'pr-12' : 'pr-3'}`}
            value={value as string | number}
            onChange={onChange}
          />
        )}

        {suffix && (
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <span className="text-gray-500 sm:text-sm">{suffix}</span>
          </div>
        )}
      </div>
    </div>
  );
};