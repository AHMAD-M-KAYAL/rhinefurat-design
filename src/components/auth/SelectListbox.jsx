"use client";

import { Fragment } from "react";
import { Listbox, Transition } from "@headlessui/react";

export default function SelectListbox({
  value,
  options,
  placeholder,
  onChange,
  error,
  buttonClassName = "",
  optionsClassName = "",
}) {
  const selected =
    options.find((option) => String(option.value) === String(value)) || null;

  return (
    <Listbox value={value ?? ""} onChange={onChange}>
      {({ open }) => (
        <div className="relative">
          <Listbox.Button
            className={`flex w-full items-center justify-between rounded-2xl border bg-white px-4 py-3.5 text-base text-emerald-950 shadow-sm outline-none transition sm:text-sm ${
              error
                ? "border-rose-300 focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
                : "border-black/10 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
            } ${buttonClassName}`}
          >
            <span className={`font-medium ${selected ? "" : "text-slate-500"}`}>
              {selected?.label || placeholder}
            </span>
            <svg
              className={`h-4 w-4 text-emerald-700 transition ${open ? "rotate-180" : ""}`}
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="m6 8 4 4 4-4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Listbox.Button>
          <Transition
            as={Fragment}
            enter="transition ease-out duration-150"
            enterFrom="opacity-0 translate-y-1"
            enterTo="opacity-100 translate-y-0"
            leave="transition ease-in duration-120"
            leaveFrom="opacity-100 translate-y-0"
            leaveTo="opacity-0 translate-y-1"
          >
            <Listbox.Options
              className={`absolute z-10 mt-2 max-h-64 w-full overflow-y-auto rounded-2xl border border-emerald-100 bg-white p-2 text-sm shadow-[0_20px_45px_rgba(15,26,20,0.15)] focus:outline-none ${optionsClassName}`}
            >
              <Listbox.Option
                value=""
                className={({ active }) =>
                  `flex cursor-pointer items-center justify-between rounded-xl px-3 py-3 text-base sm:text-sm transition ${
                    active ? "bg-emerald-50 text-emerald-900" : "text-emerald-800"
                  }`
                }
              >
                <span className="font-medium">{placeholder}</span>
              </Listbox.Option>
              {options.map((option) => (
                <Listbox.Option
                  key={option.value}
                  value={option.value}
                  className={({ active }) =>
                    `flex cursor-pointer items-center justify-between rounded-xl px-3 py-3 text-base sm:text-sm transition ${
                      active
                        ? "bg-emerald-50 text-emerald-900"
                        : "text-emerald-800"
                    }`
                  }
                >
                  {({ selected: isSelected }) => (
                    <>
                      <span className="font-medium">{option.label}</span>
                      {isSelected ? (
                        <span className="text-emerald-600">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="m5 12 4 4 10-10"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      ) : null}
                    </>
                  )}
                </Listbox.Option>
              ))}
            </Listbox.Options>
          </Transition>
        </div>
      )}
    </Listbox>
  );
}
