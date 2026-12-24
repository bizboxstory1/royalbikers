"use client";

import { useRef, useState } from "react";
import { useEditor, useEditorState, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Loader2, Quote, Redo2, Undo2, type LucideIcon } from "lucide-react";
import { uploadImage } from "../tours/editor/upload";
import { thumb } from "@/lib/images";
import { inputCls } from "../tours/editor/fields";

/** The writing area for a post: headings, lists, quotes, links and photos. */
export default function BodyEditor({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true, HTMLAttributes: { target: null, rel: null } } }), Image],
    content: value,
    immediatelyRender: false,
    editorProps: { attributes: { class: "rb-prose rb-article px-4 py-4 outline-none sm:px-6", style: "min-height:420px", "aria-label": "Post text" } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });
  return (
    <div className="rounded-xl border border-[#1C2226]/15 bg-white focus-within:border-[#EF7F1A]">
      {editor ? <Bar editor={editor} /> : <div className="h-[49px] border-b border-[#1C2226]/10" />}
      <EditorContent editor={editor} />
    </div>
  );
}

function Bar({ editor }: { editor: Editor }) {
  const file = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState<string | null>(null);
  const [pct, setPct] = useState<number | null>(null);
  const [error, setError] = useState("");
  const on = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      ul: e.isActive("bulletList"),
      ol: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      href: (e.getAttributes("link").href as string | undefined) ?? "",
      empty: e.state.selection.empty,
      image: e.isActive("image"),
      alt: (e.getAttributes("image").alt as string | undefined) ?? "",
    }),
  });
  const run = () => editor.chain().focus();

  const applyLink = () => {
    let href = (link ?? "").trim();
    if (href && !/^(https?:\/\/|\/|#|mailto:|tel:)/i.test(href)) href = `https://${href}`;
    if (!href) run().extendMarkRange("link").unsetLink().run();
    else if (on.empty && !on.link) run().insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] }).run();
    else run().extendMarkRange("link").setLink({ href }).run();
    setLink(null);
  };
  const addPhoto = async (f?: File) => {
    if (!f) return;
    setError("");
    setPct(0);
    try {
      const img = await uploadImage(f, "blog", setPct);
      run().setImage({ src: thumb(img.url, 1400), alt: img.alt }).run();
    } catch (e) {
      setError((e as Error).message);
    }
    setPct(null);
  };

  const Btn = ({ icon: Icon, label, active, onClick }: { icon: LucideIcon; label: string; active?: boolean; onClick: () => void }) => (
    <button type="button" title={label} aria-label={label} aria-pressed={active} onClick={onClick} className={`rounded-lg p-2 transition ${active ? "bg-[#1C2226] text-white" : "hover:bg-[#1C2226]/8"}`}>
      <Icon className="size-[18px]" />
    </button>
  );

  return (
    <div className="sticky top-[10.4rem] z-20 rounded-t-xl border-b border-[#1C2226]/10 bg-white sm:top-[10.8rem] lg:top-[7.3rem]">
      <div className="flex flex-wrap gap-0.5 p-1.5">
        {/* eslint-disable react-hooks/static-components */}
        <Btn icon={Heading2} label="Heading" active={on.h2} onClick={() => run().toggleHeading({ level: 2 }).run()} />
        <Btn icon={Heading3} label="Small heading" active={on.h3} onClick={() => run().toggleHeading({ level: 3 }).run()} />
        <Btn icon={Bold} label="Bold" active={on.bold} onClick={() => run().toggleBold().run()} />
        <Btn icon={Italic} label="Italic" active={on.italic} onClick={() => run().toggleItalic().run()} />
        <Btn icon={List} label="Bullet list" active={on.ul} onClick={() => run().toggleBulletList().run()} />
        <Btn icon={ListOrdered} label="Numbered list" active={on.ol} onClick={() => run().toggleOrderedList().run()} />
        <Btn icon={Quote} label="Quote" active={on.quote} onClick={() => run().toggleBlockquote().run()} />
        <Btn icon={Link2} label="Link" active={on.link || link !== null} onClick={() => setLink(link === null ? on.href : null)} />
        <Btn icon={Undo2} label="Undo" onClick={() => run().undo().run()} />
        <Btn icon={Redo2} label="Redo" onClick={() => run().redo().run()} />
        {/* eslint-enable react-hooks/static-components */}
        <button type="button" disabled={pct !== null} onClick={() => file.current?.click()} className="ml-auto flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-[#1C2226]/8">
          {pct === null ? <ImagePlus className="size-[18px]" /> : <Loader2 className="size-[18px] animate-spin" />} {pct === null ? "Add photo" : `${pct}%`}
        </button>
        <input
          ref={file}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            addPhoto(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {link !== null && (
        <div className="flex gap-2 border-t border-[#1C2226]/10 p-2">
          <input
            autoFocus
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setLink(null);
              if (e.key !== "Enter") return;
              e.preventDefault();
              applyLink();
            }}
            placeholder="/tours/rajasthan or https://"
            aria-label="Link address"
            className={`${inputCls} py-2`}
          />
          <button type="button" onClick={applyLink} className="shrink-0 rounded-xl bg-[#1C2226] px-4 text-sm font-bold text-white">
            {link.trim() || !on.link ? "Add link" : "Remove link"}
          </button>
        </div>
      )}
      {on.image && (
        <label className="flex items-center gap-3 border-t border-[#1C2226]/10 p-2 pl-3 text-sm font-semibold">
          <span className="shrink-0">Describe this photo</span>
          <input value={on.alt} onChange={(e) => editor.commands.updateAttributes("image", { alt: e.target.value })} className={`${inputCls} py-2 font-normal`} />
        </label>
      )}
      {error && <p className="border-t border-[#1C2226]/10 p-3 text-sm font-medium text-[#B42318]">{error}</p>}
    </div>
  );
}
