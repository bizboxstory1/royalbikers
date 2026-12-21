"use client";

import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Heading3, Italic, Link2, List, ListOrdered, Quote, Redo2, Undo2 } from "lucide-react";

function Bar({ editor }: { editor: Editor }) {
  const btn = (on: boolean) => `rounded-lg p-1.5 transition ${on ? "bg-[#1C2226] text-white" : "hover:bg-[#1C2226]/8"}`;
  const link = () => {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link address", prev ?? "https://");
    if (url === null) return;
    if (!url) editor.chain().focus().unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };
  return (
    <div className="flex flex-wrap gap-0.5 border-b border-[#1C2226]/10 p-1.5">
      <button type="button" className={btn(editor.isActive("heading", { level: 3 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} aria-label="Heading">
        <Heading3 className="size-4" />
      </button>
      <button type="button" className={btn(editor.isActive("bold"))} onClick={() => editor.chain().focus().toggleBold().run()} aria-label="Bold">
        <Bold className="size-4" />
      </button>
      <button type="button" className={btn(editor.isActive("italic"))} onClick={() => editor.chain().focus().toggleItalic().run()} aria-label="Italic">
        <Italic className="size-4" />
      </button>
      <button type="button" className={btn(editor.isActive("bulletList"))} onClick={() => editor.chain().focus().toggleBulletList().run()} aria-label="Bullet list">
        <List className="size-4" />
      </button>
      <button type="button" className={btn(editor.isActive("orderedList"))} onClick={() => editor.chain().focus().toggleOrderedList().run()} aria-label="Numbered list">
        <ListOrdered className="size-4" />
      </button>
      <button type="button" className={btn(editor.isActive("blockquote"))} onClick={() => editor.chain().focus().toggleBlockquote().run()} aria-label="Quote">
        <Quote className="size-4" />
      </button>
      <button type="button" className={btn(editor.isActive("link"))} onClick={link} aria-label="Link">
        <Link2 className="size-4" />
      </button>
      <span className="mx-1 w-px bg-[#1C2226]/10" />
      <button type="button" className={btn(false)} onClick={() => editor.chain().focus().undo().run()} aria-label="Undo">
        <Undo2 className="size-4" />
      </button>
      <button type="button" className={btn(false)} onClick={() => editor.chain().focus().redo().run()} aria-label="Redo">
        <Redo2 className="size-4" />
      </button>
    </div>
  );
}

export default function RichText({ value, onChange, minHeight = 160 }: { value: string; onChange: (html: string) => void; minHeight?: number }) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [3] }, link: { openOnClick: false, autolink: true } })],
    content: value,
    immediatelyRender: false,
    editorProps: { attributes: { class: "rb-prose px-4 py-3 outline-none", style: `min-height:${minHeight}px` } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });
  return (
    <div className="overflow-hidden rounded-xl border border-[#1C2226]/15 bg-white focus-within:border-[#EF7F1A] focus-within:ring-4 focus-within:ring-[#EF7F1A]/15">
      {editor ? <Bar editor={editor} /> : <div className="h-[41px] border-b border-[#1C2226]/10" />}
      <EditorContent editor={editor} />
    </div>
  );
}
