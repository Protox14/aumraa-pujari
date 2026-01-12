import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";


export const FloatingInput = ({
  label,
  type = "text",
  name,
  value,
  onChange,
  error,
  options = [],
  required = false,
  length,
  disabled,
  accept,
  allowNumbers = false, // Flag to allow numbers in text inputs
}) => {
  const hasValue =
    value !== null && value !== undefined && value.toString().length > 0;

  const baseInputClasses = `
    block w-full py-2.5 px-0 text-sm bg-transparent border-0 border-b-2
    focus:outline-none focus:ring-0 peer capitalize
    ${disabled
      ? "text-gray-400 border-gray-200 cursor-not-allowed"
      : "text-gray-900 border-gray-300"
    }
  `;

  const handleChange = (e) => {
    if (!onChange) return;
    const raw = e?.target?.value ?? "";
    
    if (type === "text" && !allowNumbers) {
      const textOnly = raw.replace(/[0-9]/g, "");
      if (length) {
        const trimmed = textOnly.slice(0, length);
        onChange({ target: { name, value: trimmed, files: e.target?.files } });
      } else {
        onChange({ target: { name, value: textOnly, files: e.target?.files } });
      }
      return;
    }
    
    // enforce length for applicable types
    if (length && ["text", "textarea", "email", "password", "search"].includes(type)) {
      const trimmed = raw.slice(0, length);
      // pass synthetic event shape many handlers expect
      onChange({ target: { name, value: trimmed, files: e.target?.files } });
      return;
    }

    // always filter non-numeric characters for number type
    if (type === "number") {
      // allow only digits
      const digits = String(raw).replace(/\D/g, "");
      if (length) {
        // limit digits count if length is provided
        const limitedDigits = digits.slice(0, length);
        onChange({ target: { name, value: limitedDigits } });
      } else {
        onChange({ target: { name, value: digits } });
      }
      return;
    }

    // default: forward original event
    onChange(e);
  };

  // onInput mirror for extra safety (limits typing/IME)
  const handleInput = (e) => {
    // Filter numbers from text input unless allowNumbers is true
    if (type === "text" && !allowNumbers) {
      const textOnly = String(e.target.value).replace(/[0-9]/g, "");
      if (length) {
        const trimmed = textOnly.slice(0, length);
        if (trimmed !== e.target.value) e.target.value = trimmed;
      } else {
        if (textOnly !== e.target.value) e.target.value = textOnly;
      }
      return;
    }
    
    // always filter non-numeric characters for number type
    if (type === "number") {
      const digits = String(e.target.value).replace(/\D/g, "");
      if (length) {
        const limitedDigits = digits.slice(0, length);
        if (limitedDigits !== e.target.value) e.target.value = limitedDigits;
      } else {
        if (digits !== e.target.value) e.target.value = digits;
      }
      return;
    }
    
    // enforce length limit for text and other types
    if (length && ["text", "textarea", "email", "password", "search"].includes(type)) {
      const trimmed = String(e.target.value).slice(0, length);
      if (trimmed !== e.target.value) e.target.value = trimmed;
      return;
    }
  };

  return (
    <div className="relative w-full mb-6">
      {/* SELECT */}
      {type === "select" && (
        <div className="relative">
          <select
            id={name}
            name={name}
            value={value || ""}
            onChange={handleChange}
            disabled={disabled}
            className={`${baseInputClasses} appearance-none`}
          >
            {options.map((opt, idx) => (
              <option key={idx} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <label
            htmlFor={name}
            className={`absolute left-0 text-sm transition-all duration-300 cursor-text ${value ? "-top-3 text-blue-600 text-xs" : "top-3 text-gray-500"
              } peer-focus:-top-3 peer-focus:text-blue-600 peer-focus:text-xs`}
          >
            {label} {required && <span className="text-red-500">*</span>}
          </label>

          <span
            className={`absolute left-0 bottom-0 h-[2px] transition-all duration-500 ${error ? "w-full bg-red-500" : "w-0 bg-blue-600 peer-focus:w-full"
              }`}
          />
          {error && (
            <p className="text-red-500 text-xs mt-1 absolute left-0 -bottom-5">
              {error}
            </p>
          )}
        </div>
      )}

      {/* RADIO */}
      {type === "radio" && (
        <div className="flex mt-2 items-center">
          <label className="flex text-sm  text-gray-500 mb-1">
            {label} {required && <span className="text-red-500">*</span>}
          </label>
          {options.map((opt, idx) => (
            <div key={idx}>
              <input

                type="radio"
                name={name}
                value={opt.value}
                checked={value === opt.value}
                onChange={() =>
                  onChange({ target: { name, value: opt.value } })
                }
                className="text-blue-600 focus:ring-blue-600 border border-gray-300 h-4 w-4 ml-3"
              />
              <span className="text-gray-700 ml-1">{opt.label}</span>
            </div>
          ))}
        </div>
      )}
      {type === "checkbox" && (
        <div className="mt-2">
          <label className="flex text-sm  text-gray-500 mb-1">
            {label} {required && <span className="text-red-500">*</span>}
          </label>

          <div className="flex flex-col gap-2">
            {options.map((opt, idx) => (
              <label
                key={idx}
                className="flex items-center gap-2 text-gray-700 cursor-pointer"
              >
                <input
                  type="checkbox"
                  value={opt.value}
                  checked={Array.isArray(value) && value.includes(opt.value)}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    let updated = Array.isArray(value) ? [...value] : [];

                    checked
                      ? updated.push(opt.value)
                      : updated = updated.filter((v) => v !== opt.value);

                    onChange({ target: { name, value: updated } });
                  }}
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>

          {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
      )}


      {/* FILE */}
      {type === "file" && (
        <div className="w-full">
          <label className="block text-sm  text-gray-500 mb-1">
            {label} {required && <span className="text-red-500">*</span>}
          </label>

          <input
            type="file"
            name={name}
            accept={accept}
            multiple={name === "certificate"}
            onChange={onChange}
            disabled={disabled}
            className="
              block w-full text-sm rounded-lg border border-gray-200 shadow-sm
              focus:border-blue-500 focus:ring-blue-500
              disabled:opacity-50 disabled:pointer-events-none
              file:bg-gray-300 file:border-0
              file:mr-4 file:py-2 file:px-4 file:rounded-lg
              file:text-gray-700
              dark:bg-neutral-900 dark:border-neutral-700 dark:text-neutral-400
              dark:file:bg-neutral-700 dark:file:text-neutral-300
            "
          />

          {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
      )}

      {/* TEXTAREA */}
      {type === "textarea" && (
        <textarea
          id={name}
          name={name}
          value={value || ""}
          onChange={handleChange}
          onInput={handleInput}
          disabled={disabled}
          maxLength={length}
          className={`${baseInputClasses} h-24 resize-none`}
        />
      )}

      {/* DATE */}
      {type === "date" && (


        <DatePicker
          id={name}
          name={name}
          value={value || ""}
          onChange={(date) =>
            handleChange({
              target: { name: "dob", value: date ? date.toLocaleDateString("en-CA") : "" },
            })
          }
          maxDate={new Date()}
          showYearDropdown
          scrollableYearDropdown
          yearDropdownItemNumber={100}
          dateFormat="MM/dd/yyyy"
          placeholderText=""
          className={`${baseInputClasses} ${!value ? "text-transparent" : "text-gray-900"} w-full`}
        />
      )}

      {/* NUMBER */}
      {type === "number" && (
        <input
          id={name}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          name={name}
          value={value || ""}
          onChange={handleChange}
          onInput={handleInput}
          disabled={disabled}
          placeholder=" "
          className={baseInputClasses}
        />
      )}

      {/* NORMAL INPUT (text, email, password, etc.) */}
      {type !== "select" &&
        type !== "radio" &&
        type !== "file" &&
        type !== "textarea" &&
        type !== "number" &&
        type !== "checkbox" &&
        type !== "date" && (
          <input
            id={name}
            type={type}
            name={name}
            value={value || ""}
            onChange={handleChange}
            onInput={handleInput}
            disabled={disabled}
            maxLength={length}
            placeholder=" "
            className={baseInputClasses}
          />
        )}

      {/* Floating Label */}
      {type !== "radio" && type !== "file" && type !== "select" && type !== "checkbox" && (
        <label
          htmlFor={name}
          className={`absolute left-0 text-sm transition-all duration-300 cursor-text ${hasValue || (type === "date" && value)
              ? "-top-3 text-blue-600 text-xs"
              : "top-3 text-gray-500"
            } peer-focus:-top-3 peer-focus:text-blue-600 peer-focus:text-xs`}
        >
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      {/* Animated Line */}
      {type !== "radio" && type !== "file" && type !== "select" && type !== "checkbox" && (
        <span
          className={`absolute left-0 bottom-0 h-[2px] transition-all duration-500 ${error ? "w-full bg-red-500" : "w-0 bg-blue-600 peer-focus:w-full"
            }`}
        />
      )}

      {/* ERROR */}
      {error && type !== "file" && type !== "select" && (
        <p className="text-red-500 text-xs mt-1 absolute left-0 -bottom-5">
          {error}
        </p>
      )}
    </div>
  );
};