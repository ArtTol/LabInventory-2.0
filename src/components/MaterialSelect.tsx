
import { useEffect, useRef, useState } from "react";

type MaterialOption = {
  value: string;
  label: string;
};

type MaterialSelectProps = {
  options: MaterialOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

export default function MaterialSelect({
  options,
  value,
  onChange,
  placeholder = "Select material",
  disabled = false,
}: MaterialSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearch("");
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const selectedOption = options.find(
    (option) => option.value === value
  );

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(search.toLowerCase())
  );

  function handleSelect(optionValue: string) {
    onChange(optionValue);
    setIsOpen(false);
    setSearch("");
  }

  return (
    <div
      ref={containerRef}
      style={{ position: "relative", width: "100%" }}
    >
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
        style={{
          width: "100%",
          minHeight: "40px",
          padding: "8px 12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          textAlign: "left",
          cursor: disabled ? "not-allowed" : "pointer",
        }}
      >
        <span>
          {selectedOption?.label || placeholder}
        </span>
        <span>{isOpen ? "▲" : "▼"}</span>
      </button>

      {isOpen && !disabled && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            zIndex: 100,
            marginTop: "4px",
            background: "white",
            border: "1px solid #ccc",
            borderRadius: "6px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
            padding: "8px",
          }}
        >
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search material..."
            autoFocus
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "8px",
              marginBottom: "6px",
            }}
          />

          <div
            style={{
              maxHeight: "240px",
              overflowY: "auto",
            }}
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  style={{
                    display: "block",
                    width: "100%",
                    padding: "9px 10px",
                    border: "none",
                    background:
                      option.value === value ? "#e8eef7" : "white",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  {option.label}
                </button>
              ))
            ) : (
              <div style={{ padding: "10px" }}>
                No materials found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
