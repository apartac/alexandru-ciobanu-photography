"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";

interface SelectedFile {
  name: string;
  previewUrl: string;
}

function UploadIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-neutral-400"
    >
      <path d="M12 16V4" />
      <path d="M7 9l5-5 5 5" />
      <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}

// A styled drag-and-drop dropzone standing in for a bare <input type="file">
// so the picker states are legible ("no file chosen" vs. thumbnail(s) of
// what's actually queued to upload) instead of the terse native chrome. The
// real input stays in the DOM (visually hidden) so FormData / native
// `required` validation on the surrounding <form> keeps working unchanged.
// Uses a plain div (not a <label>) so this can nest inside admin/field.tsx's
// own wrapping <label> without producing invalid nested labels.
export function FileField({
  name,
  accept = "image/*",
  multiple = false,
  required = false,
  placeholder,
}: {
  name: string;
  accept?: string;
  multiple?: boolean;
  required?: boolean;
  placeholder?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<SelectedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);

  useEffect(() => {
    return () => {
      for (const file of selected) URL.revokeObjectURL(file.previewUrl);
    };
  }, [selected]);

  function applyFiles(files: FileList | null) {
    const list = files ? Array.from(files) : [];
    setSelected(list.map((file) => ({ name: file.name, previewUrl: URL.createObjectURL(file) })));
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    applyFiles(e.target.files);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0 && inputRef.current) {
      inputRef.current.files = files;
      applyFiles(files);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  }

  const emptyLabel =
    placeholder ?? (multiple ? "Alege sau trage fotografii aici" : "Alege sau trage o fotografie aici");

  // Fields wrapping this in admin/field.tsx's own <label> would otherwise
  // also forward their click to the (hidden) descendant input, opening the
  // file dialog a second time — preventDefault suppresses that implicit
  // label-for-descendant behavior so only our own handler fires it.
  //
  // Guard against the input itself: calling inputRef.current.click() below
  // synchronously dispatches a native click on the input, which then bubbles
  // right back up into this same div/handler — without the guard that
  // re-entrant call would call .click() again, forever, and the file dialog
  // would never actually open.
  function handleClick(e: MouseEvent<HTMLDivElement>) {
    if (e.target === inputRef.current) return;
    e.preventDefault();
    inputRef.current?.click();
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      className={`flex cursor-pointer items-center gap-3 rounded-md border border-dashed px-3.5 py-2.5 text-sm transition-colors ${
        isDragOver ? "border-neutral-900 bg-neutral-50" : "border-neutral-300 hover:bg-neutral-50"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept={accept}
        multiple={multiple}
        required={required}
        onChange={handleChange}
        className="sr-only"
      />
      {selected.length > 0 ? (
        <div className="flex -space-x-2">
          {selected.slice(0, 4).map((file) => (
            // eslint-disable-next-line @next/next/no-img-element -- local blob: preview, next/image can't optimize it
            <img
              key={file.previewUrl}
              src={file.previewUrl}
              alt=""
              className="h-9 w-9 rounded-md border-2 border-white object-cover shadow-sm"
            />
          ))}
        </div>
      ) : (
        <UploadIcon />
      )}
      <span className="text-neutral-600">
        {selected.length === 0
          ? emptyLabel
          : selected.length === 1
            ? selected[0].name
            : `${selected.length} fotografii selectate`}
      </span>
    </div>
  );
}
